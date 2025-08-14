
'use client';

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowDownCircle, ArrowUpCircle, DollarSign, Calendar, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { User } from "@/lib/types";
import { cn } from "@/lib/utils";

// Mock data for transactions. In a real app, this would come from an API.
const mockTransactions = [
  { id: 'txn1', userId: 'descarga-user', type: 'discharge_payment', description: 'Pagamento Prêmio - Poule POULE-RISKY-1', amount: -2500.00, createdAt: new Date('2024-07-28T10:00:00Z') },
  { id: 'txn2', userId: '1', type: 'deposit', description: 'Depósito via PIX', amount: 500.00, createdAt: new Date('2024-07-27T15:30:00Z') },
  { id: 'txn3', userId: '2', type: 'withdrawal', description: 'Saque para conta bancária', amount: -50.00, createdAt: new Date('2024-07-27T11:00:00Z') },
  { id: 'txn4', userId: '2', type: 'deposit', description: 'Depósito via PIX', amount: 100.00, createdAt: new Date('2024-07-26T09:00:00Z') },
  { id: 'txn5', userId: 'descarga-user', type: 'discharge_payment', description: 'Pagamento Prêmio - Poule POULE-RISKY-2', amount: -1500.00, createdAt: new Date('2024-07-25T18:00:00Z') },
  { id: 'txn6', userId: '1', type: 'withdrawal', description: 'Saque para conta bancária', amount: -200.00, createdAt: new Date('2024-07-25T12:00:00Z') },
];

type Transaction = typeof mockTransactions[0];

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
        case 'discharge_payment':
             return {
                icon: DollarSign,
                color: 'text-orange-500',
                label: 'Pagamento de Prêmio'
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

  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) {
      const parsedUser: User = JSON.parse(storedUser);
      setUser(parsedUser);
      // Filter transactions for the logged-in user
      setTransactions(
          mockTransactions
            .filter(t => t.userId === parsedUser.id)
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      );
    }
  }, []);
  
  const pageTitle = user?.role === 'discharge' ? "Histórico de Pagamentos de Prêmios" : "Histórico de Transações";
  const pageDescription = user?.role === 'discharge' 
    ? "Visualize todos os pagamentos de prêmios de apostas descarregadas que você precisa pagar à banca."
    : "Veja aqui todos os seus depósitos e saques.";


  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold font-headline text-primary">
        {pageTitle}
      </h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>{pageTitle}</span>
          </CardTitle>
          <CardDescription>
            {pageDescription}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {transactions.length > 0 ? (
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
                    return (
                        <TableRow key={txn.id}>
                           <TableCell>
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4"/>
                                    <span>{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(txn.createdAt)}</span>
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
