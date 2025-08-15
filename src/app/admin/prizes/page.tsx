
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { User, Bet, BetType } from '@/lib/types';
import { getUsers } from '@/lib/auth';
import { getWonBets, getAvailableBetTypes } from '@/lib/data';
import { Award, User as UserIcon, Loader2, Calendar, Clock, Hash, Tag, CircleDollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function PrizesPage() {
  const [bets, setBets] = useState<Bet[]>([]);
  const [userMap, setUserMap] = useState<Map<string, User>>(new Map());
  const [betTypeMap, setBetTypeMap] = useState<Map<string, number>>(new Map());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
        setIsLoading(true);
        try {
            const [wonBets, betTypes, allUsers] = await Promise.all([
                getWonBets(),
                getAvailableBetTypes(),
                getUsers()
            ]);

            setBets(wonBets);
            
            const usersMap = new Map(allUsers.map(u => [u.id, u]));
            setUserMap(usersMap);
            
            const typesMap = new Map(betTypes.map(bt => [bt.label, bt.multiplier]));
            setBetTypeMap(typesMap);

        } catch (error) {
            console.error("Failed to fetch prize data:", error);
        } finally {
            setIsLoading(false);
        }
    }
    fetchData();
  }, []);

  const calculatePrize = (bet: Bet): number => {
    const multiplier = betTypeMap.get(bet.betType) || 0;
    return bet.amount * multiplier;
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold font-headline text-primary flex items-center gap-2">
          <Award />
          Prêmios Pagos
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Histórico de Prêmios</CardTitle>
          <CardDescription>
            Visualize todas as apostas premiadas do sistema.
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
                    <TableHead>Data</TableHead>
                    <TableHead>Concurso</TableHead>
                    <TableHead>Aposta</TableHead>
                    <TableHead className="text-right">Valor Apostado</TableHead>
                    <TableHead className="text-right">Prêmio Pago</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {bets.map((bet) => {
                    const betUser = userMap.get(bet.userId);
                    const createdAt = bet.createdAt as Date;
                    const prizeAmount = calculatePrize(bet);

                    return (
                        <TableRow key={bet.id} className="bg-primary/10">
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    <UserIcon className="h-4 w-4"/>
                                    <div className="flex flex-col">
                                        <span className="font-semibold">{betUser?.name || 'N/A'}</span>
                                        <span className="text-xs text-muted-foreground">{betUser?.email}</span>
                                    </div>
                                </div>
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
                            <TableCell className="text-right font-mono">
                                {bet.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                            </TableCell>
                             <TableCell className="text-right font-bold text-primary font-mono text-lg">
                                {prizeAmount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                            </TableCell>
                        </TableRow>
                    )
                })}
                </TableBody>
            </Table>
          ) : (
             <p className="mt-4 text-center text-muted-foreground">
              Nenhuma aposta premiada encontrada no sistema.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

    