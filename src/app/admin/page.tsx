
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Shield, Users, Wallet, Landmark, ArrowDownCircle, ArrowUpCircle, History, Calendar, Clock, CircleDollarSign, Tag, Hash, User as UserIcon, Ban, CheckCircle, PlusCircle, Pencil, ListTodo, AlertTriangle, FileOutput, Edit, SendToBack } from "lucide-react";
import { users, updateUserBalance } from "@/lib/auth";
import { getAllBets, cancelBet as cancelBetInData, extractions, getDischargeThreshold, setDischargeThreshold, getDischargedBets } from "@/lib/data";
import { Bet, User } from "@/lib/types";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";


const StatCard = ({ title, value, icon: Icon, description, href }: { title: string, value: string, icon: React.ElementType, description?: string, href?: string }) => {
    const cardContent = (
        <Card className="h-full transition-all hover:bg-card/90 hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                {description && <p className="text-xs text-muted-foreground">{description}</p>}
            </CardContent>
        </Card>
    );

    if (href) {
        return <Link href={href} className="focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-lg">{cardContent}</Link>;
    }

    return cardContent;
};

function DischargeModal() {
    const { toast } = useToast();
    const [isOpen, setIsOpen] = useState(false);
    const [threshold, setThreshold] = useState<number | string>('');

    useEffect(() => {
        if (isOpen) {
            const currentThreshold = getDischargeThreshold();
            setThreshold(currentThreshold);
        }
    }, [isOpen]);

    const handleSave = () => {
        const numericThreshold = Number(threshold);
        if (isNaN(numericThreshold) || numericThreshold <= 0) {
            toast({
                title: "Valor Inválido",
                description: "Por favor, insira um valor numérico positivo.",
                variant: "destructive"
            });
            return;
        }
        setDischargeThreshold(numericThreshold);
        toast({
            title: "Limite de Descarga Atualizado",
            description: `O novo limite para prêmios é de ${numericThreshold.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}.`,
        });
        setIsOpen(false);
    };

    return (
         <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline">
                    <FileOutput className="mr-2 h-4 w-4" />
                    Descarga
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Configurar Descarga de Apostas</DialogTitle>
                    <DialogDescription>
                        Defina o valor máximo do prêmio que a banca cobrirá. Apostas com prêmios potenciais acima deste valor serão descarregadas.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="threshold" className="text-right">
                            Valor (R$)
                        </Label>
                        <Input
                            id="threshold"
                            type="number"
                            value={threshold}
                            onChange={(e) => setThreshold(e.target.value)}
                            className="col-span-3"
                            placeholder="Ex: 1000"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button type="button" onClick={handleSave}>Salvar Alterações</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}


export default function AdminPage() {
    const { toast } = useToast();
    const [allBets, setAllBets] = useState<Bet[]>([]);
    const [allUsers, setAllUsers] = useState<User[]>(users);
    
    const refreshData = () => {
         setAllBets(getAllBets());
         setAllUsers([...users.filter(u => u.role !== 'discharge')]);
    }

    useEffect(() => {
        refreshData();
    }, []);

    const handleCancelBet = (betId: string) => {
        try {
            const updatedBet = cancelBetInData(betId);
            if (updatedBet) {
                toast({
                    title: "Aposta Cancelada!",
                    description: `A aposta ${betId} foi cancelada com sucesso.`,
                    variant: "default",
                });
                refreshData(); 
            } else {
                 toast({
                    title: "Erro",
                    description: "Não foi possível cancelar a aposta.",
                    variant: "destructive",
                });
            }
        } catch (error: any) {
             toast({
                title: "Erro",
                description: error.message || "Ocorreu um erro ao cancelar a aposta.",
                variant: "destructive",
            });
        }
    };

    const totalUserBalance = allUsers.reduce((acc, user) => acc + user.balance, 0);
    const totalUsers = allUsers.length;
    const totalCambistas = allUsers.filter(u => u.role === 'admin').length; 
    const totalDischargedAmount = getDischargedBets().reduce((acc, bet) => acc + bet.amount, 0);

    // Mock data for other stats
    const bankBalance = 50000; 
    const totalDeposits = 15000;
    const totalWithdrawals = 5000;


  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-bold font-headline text-primary">
                Painel Administrativo
            </h1>
            <div className="flex items-center gap-2 text-muted-foreground">
                <Shield className="h-5 w-5"/>
                <span>Visão Geral do Sistema</span>
            </div>
        </div>
        <DischargeModal />
      </div>

       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard 
                title="Saldo da Banca"
                value={bankBalance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                icon={Landmark}
                description="Caixa atual do sistema"
            />
             <StatCard 
                title="Saldo Total de Usuários"
                value={totalUserBalance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                icon={Wallet}
                 description="Soma do saldo em todas as contas"
            />
             <StatCard 
                title="Total em Descarga"
                value={totalDischargedAmount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                icon={SendToBack}
                description="Soma das apostas descarregadas"
                href="/descarga"
            />
            <StatCard 
                title="Usuários Ativos"
                value={String(totalUsers)}
                icon={Users}
                 description="Total de contas registradas"
            />
            
       </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users />
            <span>Gerenciamento de Usuários</span>
          </CardTitle>
          <CardDescription>
            Visualize e edite os usuários cadastrados no sistema.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Função</TableHead>
                <TableHead className="text-right">Saldo</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-semibold">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Badge variant={user.role === 'admin' ? "default" : "secondary"}>
                      {user.role === 'admin' ? 'Admin' : 'Usuário'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {user.balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm">
                      <Edit className="mr-2 h-4 w-4" />
                      Editar
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
       <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ListTodo />
            <span>Loterias e Concursos</span>
          </CardTitle>
          <CardDescription>
            Gerencie as loterias disponíveis no sistema.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="flex justify-end mb-4">
                 <Button asChild>
                    <Link href="/admin/create-lottery">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Criar Nova Loteria
                    </Link>
                </Button>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome da Loteria</TableHead>
                  <TableHead>Quantidade de Concursos</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {extractions.map((lottery) => (
                  <TableRow key={lottery.id}>
                    <TableCell className="font-semibold">{lottery.name}</TableCell>
                    <TableCell>{lottery.contests.length} concursos</TableCell>
                    <TableCell className="text-right">
                       <Button asChild variant="outline" size="sm">
                            <Link href={`/admin/create-lottery?id=${lottery.id}`}>
                                <Pencil className="mr-2 h-4 w-4"/>
                                Editar
                            </Link>
                        </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
        </CardContent>
      </Card>


      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History />
            <span>Histórico Geral de Apostas</span>
          </CardTitle>
          <CardDescription>
            Visualize e gerencie todas as apostas realizadas no sistema.
          </CardDescription>
        </CardHeader>
        <CardContent>
           {allBets.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuário</TableHead>
                  <TableHead>Poule</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Concurso</TableHead>
                  <TableHead>Aposta</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead className="text-center">Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allBets.map((bet) => {
                    const betUser = users.find(u => u.id === bet.userId);
                    const isCancelled = bet.status === 'cancelled';
                    const isDischarged = bet.status === 'discharged';
                    const isActionable = bet.status === 'active' || bet.status === 'discharged';

                    const getStatusBadge = () => {
                        if (isCancelled) {
                            return <Badge variant={"destructive"} className="flex items-center gap-1 w-fit"><Ban className="h-3 w-3"/><span>Cancelada</span></Badge>
                        }
                        if (isDischarged) {
                           return <Badge variant={"secondary"} className="flex items-center gap-1 w-fit bg-orange-500 text-white"><AlertTriangle className="h-3 w-3"/><span>Descarregada</span></Badge>
                        }
                        return <Badge variant={"default"} className="flex items-center gap-1 w-fit"><CheckCircle className="h-3 w-3"/><span>Ativa</span></Badge>
                    }

                    return (
                        <TableRow key={bet.id} className={cn(isCancelled && "text-muted-foreground/50 bg-destructive/10", isDischarged && "bg-orange-500/10")}>
                            <TableCell>
                                <div className="flex flex-col">
                                    <span className="font-semibold">{betUser?.name || 'Usuário Deletado'}</span>
                                    <span className="text-xs">{betUser?.email}</span>
                                </div>
                            </TableCell>
                            <TableCell className="font-mono text-xs">
                                <Badge variant={isCancelled ? "secondary" : "outline"}>{bet.pouleId}</Badge>
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4"/>
                                    <span>{new Intl.DateTimeFormat('pt-BR').format(bet.createdAt)}</span>
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col">
                                    <span className="font-semibold">{bet.extractionName} - {bet.contestName}</span>
                                    <span className="text-sm flex items-center gap-1">
                                        <Clock className="h-3 w-3"/>
                                        {bet.contestTime}
                                    </span>
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col">
                                    <span className="font-semibold">{bet.betType}</span>
                                    <div className="flex items-center gap-2">
                                        <Hash className="h-3 w-3"/> 
                                        <span>{bet.numbers}</span>
                                        <Tag className="h-3 w-3"/>
                                        <span>{bet.prizeRange}º Prêmio</span>
                                    </div>
                                </div>
                            </TableCell>
                             <TableCell>
                                {getStatusBadge()}
                             </TableCell>
                            <TableCell className={cn("text-right font-bold", bet.status === 'active' && "text-primary")}>
                                <div className="flex items-center justify-end gap-1">
                                    <CircleDollarSign className="h-4 w-4" />
                                    <span>{bet.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                </div>
                            </TableCell>
                             <TableCell className="text-center">
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                     <Button variant="destructive" size="sm" disabled={!isActionable}>Cancelar</Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Confirmar Cancelamento</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Tem certeza que deseja cancelar esta aposta? Esta ação não pode ser desfeita. {bet.status !== 'discharged' && `O valor de R$ ${bet.amount.toFixed(2)} será estornado para o saldo do usuário ${betUser?.name}.`}
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Voltar</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleCancelBet(bet.id)}>
                                        Confirmar
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                            </TableCell>
                        </TableRow>
                    )
                })}
              </TableBody>
            </Table>
          ) : (
            <p className="mt-4 text-center text-muted-foreground">
              Nenhuma aposta encontrada no sistema.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );

    
