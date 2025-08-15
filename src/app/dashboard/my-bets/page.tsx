
'use client';

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Ticket, Calendar, Clock, CircleDollarSign, Tag, Hash, Ban, CheckCircle, AlertTriangle, MoreVertical, Printer, Share2, Loader2, Trash2, Award, XCircle, Percent } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { User, Bet } from "@/lib/types";
import { getBetsByUserId, cancelBet } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { updateUserBalance } from "@/lib/auth";

type BetWithPrize = Bet & { prize?: number };

export default function MyBetsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [bets, setBets] = useState<BetWithPrize[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchBets = async (userId: string) => {
      setIsLoading(true);
      try {
          const userBets = await getBetsByUserId(userId);
          setBets(userBets);
      } catch (error) {
           console.error("Failed to load bets:", error);
           toast({ title: "Erro ao Carregar Apostas", description: "Não foi possível buscar seu histórico.", variant: "destructive" });
      } finally {
          setIsLoading(false);
      }
  };

  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) {
      const parsedUser: User = JSON.parse(storedUser);
      setUser(parsedUser);
      fetchBets(parsedUser.id);
    } else {
        setIsLoading(false);
    }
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
           return <Badge variant={"secondary"} className="flex items-center gap-1 w-fit bg-orange-500 text-white"><AlertTriangle className="h-3 w-3"/><span>Processando</span></Badge>
        case 'active':
        default:
          return <Badge variant={"default"} className="flex items-center gap-1 w-fit"><CheckCircle className="h-3 w-3"/><span>Ativa</span></Badge>
      }
    }
    
    const generateBetText = (bet: Bet) => {
        const createdAt = bet.createdAt instanceof Date ? bet.createdAt : bet.createdAt.toDate();
        return `
*BET-LOTERIA - Comprovante de Aposta*
---------------------------------
*Poule:* ${bet.pouleId}
*Data:* ${new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(createdAt)}
*Loteria:* ${bet.lotteryName}
*Concurso:* ${bet.contestName} (${bet.contestTime})
---------------------------------
*Tipo de Aposta:* ${bet.betType}
*Prêmio(s):* ${bet.prizeRange}º
*Número(s):* ${bet.numbers}
*Valor Apostado:* ${bet.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
---------------------------------
Boa Sorte!
        `.trim().replace(/ /g, ' ').replace(/\n/g, '%0A');
    }

    const handlePrint = (bet: Bet) => {
        const betText = generateBetText(bet).replace(/%0A/g, '\n').replace(/\*/g, '');
        const printWindow = window.open('', '_blank');
        printWindow?.document.write(`<pre>${betText}</pre>`);
        printWindow?.document.close();
        printWindow?.focus();
        printWindow?.print();
        printWindow?.close();
    }
    
    const handleShare = (bet: Bet) => {
        const betText = generateBetText(bet);
        const whatsappUrl = `https://wa.me/?text=${betText}`;
        window.open(whatsappUrl, '_blank');
    }

    const handleCancelBet = async (betToCancel: Bet) => {
        if (!user) return;
        try {
            const { role, commission = 0 } = user;
            await cancelBet(betToCancel.id, betToCancel.userId, betToCancel.amount, role, commission);

            const updatedUser = await updateUserBalance(user.id);
            if (updatedUser) {
                setUser(updatedUser);
                sessionStorage.setItem('user', JSON.stringify(updatedUser));
            }

            toast({
                title: "Aposta Cancelada!",
                description: `A aposta ${betToCancel.pouleId} foi cancelada.`,
                variant: "default",
            });
            fetchBets(user.id);

        } catch (error: any) {
            toast({
                title: "Erro ao Cancelar",
                description: error.message || "Não foi possível cancelar a aposta.",
                variant: "destructive"
            });
        }
    };
    
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold font-headline text-primary">
        Minhas Apostas
      </h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Ticket />
            <span>Histórico de Apostas</span>
          </CardTitle>
          <CardDescription>
            Veja aqui todas as suas apostas realizadas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
             <div className="flex justify-center items-center py-8">
                 <Loader2 className="h-8 w-8 animate-spin text-primary" />
             </div>
          ) : bets.length > 0 ? (
            <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Poule</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Concurso</TableHead>
                  <TableHead>Aposta</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  {(user?.role === 'admin' || user?.role === 'cambista') && (
                        <TableHead className="text-right">Comissão</TableHead>
                   )}
                  <TableHead className="text-right">Prêmio</TableHead>
                   {(user?.role === 'admin' || user?.role === 'cambista') && (
                        <TableHead className="text-center">Ações</TableHead>
                   )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {bets.map((bet) => {
                    const isCancelled = bet.status === 'cancelled';
                    const createdAt = bet.createdAt instanceof Date ? bet.createdAt : bet.createdAt.toDate();
                    const canBeCancelled = (user?.role === 'admin' || user?.role === 'cambista') && bet.status === 'active';
                    
                    return (
                        <TableRow key={bet.id} className={cn(isCancelled && "text-muted-foreground/50", bet.status === 'discharged' && "text-muted-foreground", bet.status === 'won' && 'bg-primary/10')}>
                            <TableCell className="font-mono text-xs">
                                <Badge variant={isCancelled ? "secondary" : "outline"}>{bet.pouleId}</Badge>
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4"/>
                                    <span>{new Intl.DateTimeFormat('pt-BR').format(createdAt)}</span>
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col">
                                    <span className="font-semibold">{bet.lotteryName} - {bet.contestName}</span>
                                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                                        <Clock className="h-3 w-3"/>
                                        {bet.contestTime}
                                    </span>
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col">
                                    <span className="font-semibold">{bet.betType}</span>
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Hash className="h-3 w-3"/> 
                                        <span>{bet.numbers}</span>
                                        <Tag className="h-3 w-3"/>
                                        <span>{bet.prizeRange}º Prêmio</span>
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell>
                                {getStatusBadge(bet.status)}
                            </TableCell>
                            <TableCell className={cn("text-right font-bold", bet.status === 'active' && "text-primary")}>
                                <div className="flex items-center justify-end gap-1">
                                    <CircleDollarSign className="h-4 w-4" />
                                    <span>{bet.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                </div>
                            </TableCell>
                            {(user?.role === 'admin' || user?.role === 'cambista') && (
                                <TableCell className="text-right font-mono text-blue-400">
                                    <div className="flex items-center justify-end gap-1">
                                        <Percent className="h-3 w-3" />
                                        <span>{(bet.commissionAmount ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                    </div>
                                </TableCell>
                            )}
                            <TableCell className="text-right font-bold text-primary font-mono">
                                {bet.prize && bet.prize > 0 ? bet.prize.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '-'}
                            </TableCell>
                            {(user?.role === 'admin' || user?.role === 'cambista') && (
                                <TableCell className="text-center">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon">
                                                <MoreVertical className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuItem onSelect={() => handlePrint(bet)}>
                                                <Printer className="mr-2 h-4 w-4"/>
                                                <span>Imprimir</span>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onSelect={() => handleShare(bet)}>
                                                <Share2 className="mr-2 h-4 w-4"/>
                                                <span>Compartilhar</span>
                                            </DropdownMenuItem>
                                            {canBeCancelled && (
                                              <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <DropdownMenuItem 
                                                      onSelect={(e) => e.preventDefault()} 
                                                      className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                                                    >
                                                        <Trash2 className="mr-2 h-4 w-4"/>
                                                        <span>Cancelar Aposta</span>
                                                    </DropdownMenuItem>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Confirmar Cancelamento</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            Tem certeza que deseja cancelar esta aposta? Esta ação não pode ser desfeita.
                                                            {user.role === 'user' && ` O valor de ${bet.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} será estornado ao seu saldo.`}
                                                            {user.role === 'cambista' && ` A sua comissão referente a esta aposta será deduzida do seu saldo.`}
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
                                            )}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            )}
                        </TableRow>
                    )
                })}
              </TableBody>
            </Table>
            </>
          ) : (
            <p className="mt-4 text-center text-muted-foreground">
              Nenhuma aposta encontrada.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
