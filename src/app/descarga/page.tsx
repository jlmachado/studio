
'use client';

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Ticket, Calendar, Clock, CircleDollarSign, Tag, Hash, Ban, AlertTriangle, User as UserIcon, Shield, Loader2, Award, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { User, Bet } from "@/lib/types";
import { getDischargedBets, cancelBet, closeCashRegister, getDischargeUser } from "@/lib/data";
import { getUsers, updateUser, verifyPassword } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";


function DischargeConfigCard({ user, onUpdate }: { user: User, onUpdate: () => void }) {
    const { toast } = useToast();
    const [isSaving, setIsSaving] = useState(false);
    const [name, setName] = useState(user.name);
    const [email, setEmail] = useState(user.email);
    const [password, setPassword] = useState('');

    useEffect(() => {
        setName(user.name);
        setEmail(user.email);
    }, [user]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const dataToUpdate: Partial<User> = { name, email };
            if (password) {
                // In a real app, this should be a hashed password
                await updateUser(user.id, { ...dataToUpdate, password: password });
            } else {
                 await updateUser(user.id, dataToUpdate);
            }
            toast({ title: "Usuário Descarga Atualizado!", description: "Os dados foram salvos." });
            setPassword('');
            onUpdate(); // Refresh parent component data
        } catch (error: any) {
            toast({ title: "Erro ao Salvar", description: error.message, variant: "destructive" });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Configuração de Descarga</CardTitle>
                <CardDescription>Gerencie os dados do usuário de descarga do sistema.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="discharge-name">Nome</Label>
                    <Input id="discharge-name" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="discharge-email">Email</Label>
                    <Input id="discharge-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="discharge-password">Nova Senha</Label>
                    <Input id="discharge-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Deixe em branco para não alterar" />
                </div>
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="animate-spin" /> : null}
                    Salvar Alterações
                </Button>
            </CardContent>
        </Card>
    );
}

function DischargeClosingCard({ user, onUpdate }: { user: User, onUpdate: () => void }) {
    const { toast } = useToast();
    const [isClosing, setIsClosing] = useState(false);
    
    const handleCloseCash = async () => {
        setIsClosing(true);
        try {
            await closeCashRegister(user.id);
            toast({ title: "Caixa da Descarga Fechado", description: "O saldo do usuário de descarga foi zerado." });
            onUpdate();
        } catch (error: any) {
            toast({ title: "Erro ao Fechar Caixa", description: error.message, variant: "destructive" });
        } finally {
            setIsClosing(false);
        }
    };
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>Fechamento de Caixa da Descarga</CardTitle>
                <CardDescription>
                    Esta ação zerará o saldo do usuário de descarga. Use isso para acertar as contas da banca. O saldo atual é de{' '}
                    <strong className="text-primary font-mono">{user.balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive" className="w-full">
                            Fechar Caixa e Zerar Saldo
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Confirmar Fechamento de Caixa?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Tem certeza que deseja fechar o caixa da descarga? O saldo de {user.balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} será zerado. Esta ação é irreversível.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={handleCloseCash} disabled={isClosing}>
                                {isClosing ? <Loader2 className="animate-spin" /> : 'Confirmar Fechamento'}
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </CardContent>
        </Card>
    );
}


export default function DischargedBetsPage() {
  const [bets, setBets] = useState<Bet[]>([]);
  const { toast } = useToast();
  const [userMap, setUserMap] = useState<Map<string, User>>(new Map());
  const [dischargeUser, setDischargeUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loggedInUser, setLoggedInUser] = useState<User | null>(null);

  const refreshData = async () => {
      setIsLoading(true);
      try {
        const [dischargedData, fetchedDischargeUser] = await Promise.all([
          getDischargedBets(),
          getDischargeUser()
        ]);
        
        setDischargeUser(fetchedDischargeUser);
        setBets(dischargedData.bets);

        const betsUsersIds = [...new Set(dischargedData.bets.map(bet => bet.userId))];
        if (betsUsersIds.length > 0) {
            const users = await getUsers(betsUsersIds);
            setUserMap(new Map(users.map(u => [u.id, u])));
        }

      } catch (error: any) {
        toast({ title: "Erro ao carregar dados", description: error.message, variant: "destructive" });
      } finally {
        setIsLoading(false);
      }
  }

  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) {
        setLoggedInUser(JSON.parse(storedUser));
    }
    refreshData();
  }, [toast]);
  
  const getStatusBadge = (status: Bet['status']) => {
      switch (status) {
        case 'won':
          return <Badge className="bg-green-500 text-white flex items-center gap-1 w-fit"><Award className="h-3 w-3"/><span>Premiada</span></Badge>
        case 'lost':
           return <Badge variant={"destructive"} className="flex items-center gap-1 w-fit"><XCircle className="h-3 w-3"/><span>Não Premiada</span></Badge>
        case 'cancelled':
          return <Badge variant={"destructive"} className="flex items-center gap-1 w-fit"><Ban className="h-3 w-3"/><span>Cancelada</span></Badge>
        case 'discharged':
           return <Badge variant={"secondary"} className="flex items-center gap-1 w-fit bg-orange-500 text-white"><AlertTriangle className="h-3 w-3"/><span>Ativa</span></Badge>
        case 'active':
        default:
          return <Badge variant={"default"}><span>Ativa</span></Badge>
      }
    }


  const handleCancelBet = async (bet: Bet) => {
     try {
            const betUser = userMap.get(bet.userId);
            if (!betUser) {
                throw new Error("Usuário da aposta não encontrado.");
            }

            await cancelBet(bet.id, bet.userId, bet.amount);
            
            toast({
                title: "Aposta Cancelada!",
                description: `A aposta ${bet.pouleId} foi cancelada e o valor estornado ao usuário.`,
                variant: "default",
            });
            refreshData(); 
        } catch (error: any) {
             toast({
                title: "Erro",
                description: error.message || "Ocorreu um erro ao cancelar a aposta.",
                variant: "destructive",
            });
        }
  }
  
  const AdminView = () => (
    <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold font-headline text-primary flex items-center gap-2">
                <Shield className="h-8 w-8"/>
                Painel de Descarga
            </h1>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-8">
                 {dischargeUser ? (
                    <>
                        <DischargeConfigCard user={dischargeUser} onUpdate={refreshData} />
                        <DischargeClosingCard user={dischargeUser} onUpdate={refreshData} />
                    </>
                 ) : (
                    !isLoading && <p>Usuário de descarga não encontrado.</p>
                 )}
            </div>

            <div className="lg:col-span-2">
                 <DischargedBetsList canCancel={true} />
            </div>
      </div>
    </div>
  );

  const DischargeUserView = () => (
     <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold font-headline text-primary flex items-center gap-2">
                <AlertTriangle className="h-8 w-8"/>
                Apostas de Alto Risco
            </h1>
      </div>
      <DischargedBetsList canCancel={false} />
    </div>
  );

  const DischargedBetsList = ({ canCancel }: { canCancel: boolean }) => (
    <Card>
        <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <AlertTriangle />
            <span>Apostas de Alto Risco</span>
        </CardTitle>
        <CardDescription>
            Estas são as apostas cujo prêmio potencial excede o limite da banca.
            {canCancel && " Ao cancelar, o valor é estornado para o usuário."}
        </CardDescription>
        </CardHeader>
        <CardContent>
        {isLoading ? (
            <div className="flex justify-center items-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        ) : bets.length > 0 ? (
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Usuário</TableHead>
                <TableHead>Poule</TableHead>
                <TableHead>Aposta</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                {canCancel && <TableHead className="text-center">Ação</TableHead>}
                </TableRow>
            </TableHeader>
            <TableBody>
                {bets.map((bet) => {
                    const betUser = userMap.get(bet.userId);
                    const isCancelled = bet.status === 'cancelled';
                    
                    return (
                        <TableRow key={bet.id} className={cn(isCancelled && "text-muted-foreground/50", bet.status === 'discharged' && "bg-orange-500/10")}>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    <UserIcon className="h-4 w-4"/>
                                    <div className="flex flex-col">
                                        <span className="font-semibold">{betUser?.name || 'N/A'}</span>
                                        <span className="text-xs text-muted-foreground">{betUser?.email}</span>
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell className="font-mono text-xs">
                                <Badge variant={"outline"}>{bet.pouleId}</Badge>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col">
                                    <span className="font-semibold">{bet.betType}</span>
                                    <div className="flex items-center gap-2 text-xs">
                                        <Hash className="h-3 w-3"/> 
                                        <span>{bet.numbers}</span>
                                    </div>
                                </div>
                            </TableCell>
                             <TableCell>
                                {getStatusBadge(bet.status)}
                            </TableCell>
                             <TableCell className="text-right font-bold">
                                <div className="flex items-center justify-end gap-1 font-mono">
                                    <span>{bet.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                </div>
                            </TableCell>
                            {canCancel && (
                                <TableCell className="text-center">
                                    <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="destructive" size="sm" disabled={isCancelled}>Cancelar</Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                        <AlertDialogTitle>Confirmar Cancelamento</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Tem certeza que deseja cancelar esta aposta? O valor de {bet.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} será estornado ao saldo do usuário.
                                        </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                        <AlertDialogCancel>Voltar</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleCancelBet(bet)}>
                                            Confirmar Cancelamento
                                        </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                    </AlertDialog>
                                </TableCell>
                            )}
                        </TableRow>
                    )
                })}
            </TableBody>
            </Table>
        ) : (
            <p className="mt-4 text-center text-muted-foreground">
            Nenhuma aposta na descarga.
            </p>
        )}
        </CardContent>
    </Card>
  );

  if (isLoading) {
      return (
        <div className="flex justify-center items-center h-full">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      )
  }

  return loggedInUser?.role === 'admin' ? <AdminView /> : <DischargeUserView />;
}

    