
'use client';

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Ticket, Calendar, Clock, CircleDollarSign, Tag, Hash, Ban, AlertTriangle, User as UserIcon, Shield, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { User, Bet } from "@/lib/types";
import { getDischargedBets, cancelBet } from "@/lib/data";
import { getUsers, updateUserBalance } from "@/lib/auth";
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


export default function DischargedBetsPage() {
  const [bets, setBets] = useState<Bet[]>([]);
  const { toast } = useToast();
  const [userMap, setUserMap] = useState<Map<string, User>>(new Map());
  const [isLoading, setIsLoading] = useState(true);


  const refreshData = async () => {
      setIsLoading(true);
      const { bets: dischargedBets } = await getDischargedBets();
      setBets(dischargedBets);

      if (dischargedBets.length > 0) {
        const userIds = [...new Set(dischargedBets.map(bet => bet.userId))];
        const users = await getUsers(userIds);
        setUserMap(new Map(users.map(u => [u.id, u])));
      }
      setIsLoading(false);
  }

  useEffect(() => {
    refreshData();
  }, []);

  const handleCancelBet = async (bet: Bet) => {
     try {
            const betUser = userMap.get(bet.userId);
            if (!betUser) {
                throw new Error("Usuário da aposta não encontrado.");
            }

            await cancelBet(bet.id, bet.userId, bet.amount);

            // Optimistically update the user map to reflect new balance
            const newUser = await updateUserBalance(bet.userId, betUser.balance + bet.amount);
            if(newUser) {
                const newMap = new Map(userMap);
                newMap.set(bet.userId, newUser as User);
                setUserMap(newMap);
            }

            toast({
                title: "Aposta Cancelada!",
                description: `A aposta ${bet.id} foi cancelada e o valor estornado ao usuário.`,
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

  return (
    <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold font-headline text-primary flex items-center gap-2">
                <Shield className="h-8 w-8"/>
                Apostas na Descarga
            </h1>
      </div>


      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle />
            <span>Apostas de Alto Risco</span>
          </CardTitle>
          <CardDescription>
            Estas são as apostas cujo prêmio potencial excede o limite da banca e foram movidas para a descarga. Ao cancelar, o valor é estornado para o usuário.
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
                  <TableHead>Data</TableHead>
                  <TableHead>Concurso</TableHead>
                  <TableHead>Aposta</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead className="text-center">Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bets.map((bet) => {
                    const betUser = userMap.get(bet.userId);
                    const isCancelled = bet.status === 'cancelled';
                    const createdAt = (bet.createdAt as any).toDate();

                    return (
                        <TableRow key={bet.id} className={cn(isCancelled && "text-muted-foreground/50", !isCancelled && "bg-orange-500/10")}>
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
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4"/>
                                    <span>{new Intl.DateTimeFormat('pt-BR').format(createdAt)}</span>
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col">
                                    <span className="font-semibold">{bet.lotteryName} - {bet.contestName}</span>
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
                               <Badge variant={isCancelled ? "destructive" : "secondary"} className={cn("flex items-center gap-1 w-fit", !isCancelled && "bg-orange-500 hover:bg-orange-600 text-white")}>
                                    {isCancelled ? <Ban className="h-3 w-3"/> : <AlertTriangle className="h-3 w-3"/>}
                                    <span>{isCancelled ? 'Cancelada' : 'Descarregada'}</span>
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right font-bold">
                                <div className="flex items-center justify-end gap-1">
                                    <CircleDollarSign className="h-4 w-4" />
                                    <span>{bet.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                </div>
                            </TableCell>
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
    </div>
  );
}
