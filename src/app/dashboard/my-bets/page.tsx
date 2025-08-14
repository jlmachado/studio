
'use client';

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Ticket, Calendar, Clock, CircleDollarSign, Tag, Hash, Ban, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { User, Bet } from "@/lib/types";
import { getBetsByUserId } from "@/lib/data";
import { cn } from "@/lib/utils";

export default function MyBetsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [bets, setBets] = useState<Bet[]>([]);

  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) {
      const parsedUser: User = JSON.parse(storedUser);
      setUser(parsedUser);
      setBets(getBetsByUserId(parsedUser.id));
    }
  }, []);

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
          {bets.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Poule</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Concurso</TableHead>
                  <TableHead>Aposta</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bets.map((bet) => {
                    const isCancelled = bet.status === 'cancelled';
                    return (
                        <TableRow key={bet.id} className={cn(isCancelled && "text-muted-foreground/50")}>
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
                                <Badge variant={isCancelled ? "destructive" : "default"} className="flex items-center gap-1 w-fit">
                                    {isCancelled ? <Ban className="h-3 w-3"/> : <CheckCircle className="h-3 w-3"/>}
                                    <span>{isCancelled ? 'Cancelada' : 'Ativa'}</span>
                                </Badge>
                            </TableCell>
                            <TableCell className={cn("text-right font-bold", !isCancelled && "text-primary")}>
                                <div className="flex items-center justify-end gap-1">
                                    <CircleDollarSign className="h-4 w-4" />
                                    <span>{bet.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                </div>
                            </TableCell>
                        </TableRow>
                    )
                })}
              </TableBody>
            </Table>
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
