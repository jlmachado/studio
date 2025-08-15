
'use client';

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowDownCircle, ArrowUpCircle, DollarSign, Calendar, Info, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { User, Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";
import { getTransactionsByUserId } from "@/lib/data";

const getTransactionMetadata = (transaction: Transaction) => {
    switch (transaction.type) {
        case 'deposit':
            return {
                icon: ArrowDownCircle,
                color: 'text-green-500',
                label: 'Depósito'
            };
        case 'withdrawal':
            return {
                icon: ArrowUpCircle,
                color: 'text-red-500',
                label: 'Saque'
            };
        case 'bet_placed':
             return {
                icon: DollarSign,
                color: 'text-orange-500',
                label: 'Aposta Realizada'
            };
        case 'prize_won':
             return {
                icon: DollarSign,
                color: 'text-green-500',
                label: 'Prêmio Recebido'
            };
        case 'bet_cancelled_refund':
             return {
                icon: DollarSign,
                color: 'text-blue-500',
                label: 'Estorno de Aposta'
            };
        default:
             return {
                icon: Info,
                color: 'text-muted-foreground',
                label: 'Outros'
            };
    }
}


export default function HistoryPage() {
  const [user, setUser] = useState<User | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) {
      const parsedUser: User = JSON.parse(storedUser);
      setUser(parsedUser);
      setIsLoading(true);
      getTransactionsByUserId(parsedUser.id).then(data => {
        setTransactions(data);
        setIsLoading(false);
      });
    } else {
        setIsLoading(false);
    }
  }, []);
  
  const pageTitle = "Financeiro";
  const pageDescription = "Visualize todas as suas transações, como depósitos, saques, apostas e prêmios.";


  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold font-headline text-primary">
        {pageTitle}
      </h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>Histórico de Transações</span>
          </CardTitle>
          <CardDescription>
            {pageDescription}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
             <div className="flex justify-center items-center py-8">
                 <Loader2 className="h-8 w-8 animate-spin text-primary" />
             </div>
          ) : transactions.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((txn) => {
                    const metadata = getTransactionMetadata(txn);
                    const Icon = metadata.icon;
                    const createdAt = txn.createdAt as Date;
                    return (
                        <TableRow key={txn.id}>
                           <TableCell>
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4"/>
                                    <span>{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(createdAt)}</span>
                                </div>
                            </TableCell>
                            <TableCell>
                                <Badge variant="outline" className={cn("flex items-center gap-1.5 w-fit", metadata.color)}>
                                    <Icon className="h-3 w-3"/>
                                    <span>{metadata.label}</span>
                                </Badge>
                            </TableCell>
                            <TableCell>
                               {txn.description}
                            </TableCell>
                            <TableCell className={cn("text-right font-bold font-mono", metadata.color)}>
                                {txn.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                            </TableCell>
                        </TableRow>
                    )
                })}
              </TableBody>
            </Table>
          ) : (
            <p className="mt-4 text-center text-muted-foreground">
              Nenhuma transação encontrada.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
