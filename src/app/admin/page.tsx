
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Shield, Users, Wallet, Landmark, ArrowDownCircle, ArrowUpCircle, History, Calendar, Clock, CircleDollarSign, Tag, Hash, User as UserIcon } from "lucide-react";
import { users } from "@/lib/auth"; // Mock users
import { getAllBets } from "@/lib/data"; // Mock bets
import { Bet } from "@/lib/types";
import { useEffect, useState } from "react";


const StatCard = ({ title, value, icon: Icon, description }: { title: string, value: string, icon: React.ElementType, description?: string }) => (
    <Card>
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


export default function AdminPage() {
    const [allBets, setAllBets] = useState<Bet[]>([]);

    useEffect(() => {
        setAllBets(getAllBets());
    }, []);

    const totalUserBalance = users.reduce((acc, user) => acc + user.balance, 0);
    const totalUsers = users.length;
    const totalCambistas = users.filter(u => u.role === 'admin').length; // Assuming admins are "cambistas"

    // Mock data for other stats
    const bankBalance = 50000; 
    const totalDeposits = 15000;
    const totalWithdrawals = 5000;


  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold font-headline text-primary">
            Painel Administrativo
        </h1>
        <div className="flex items-center gap-2 text-muted-foreground">
            <Shield className="h-5 w-5"/>
            <span>Visão Geral do Sistema</span>
        </div>
      </div>

       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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
                title="Total de Depósitos"
                value={totalDeposits.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                icon={ArrowDownCircle}
                 description="Entradas de capital"
            />
            <StatCard 
                title="Total de Retiradas"
                value={totalWithdrawals.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                icon={ArrowUpCircle}
                 description="Saídas de capital"
            />
            <StatCard 
                title="Usuários Ativos"
                value={String(totalUsers)}
                icon={Users}
                 description="Total de contas registradas"
            />
            <StatCard 
                title="Cambistas"
                value={String(totalCambistas)}
                icon={UserIcon}
                 description="Total de administradores"
            />
       </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History />
            <span>Histórico Geral de Apostas</span>
          </CardTitle>
          <CardDescription>
            Visualize todas as apostas realizadas no sistema.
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
                  <TableHead className="text-right">Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allBets.map((bet) => {
                    const betUser = users.find(u => u.id === bet.userId);
                    return (
                        <TableRow key={bet.id}>
                            <TableCell>
                                <div className="flex flex-col">
                                    <span className="font-semibold">{betUser?.name || 'Usuário Deletado'}</span>
                                    <span className="text-xs text-muted-foreground">{betUser?.email}</span>
                                </div>
                            </TableCell>
                            <TableCell className="font-mono text-xs">
                                <Badge variant="outline">{bet.pouleId}</Badge>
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
                            <TableCell className="text-right font-bold text-primary">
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
              Nenhuma aposta encontrada no sistema.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
