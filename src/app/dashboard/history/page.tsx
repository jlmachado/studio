
'use client';

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowDownCircle, ArrowUpCircle, DollarSign, Calendar, Info, Loader2, Search, Trophy, XCircle, Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { User, Transaction, Bet } from "@/lib/types";
import { cn } from "@/lib/utils";
import { getTransactionsByUserId, getBetsByPouleId } from "@/lib/data";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


function PouleChecker() {
    const [pouleId, setPouleId] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<{ bets: (Bet & { prize?: number })[], totalPrize: number } | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleSearch = async () => {
        if (!pouleId) return;
        setIsLoading(true);
        setError(null);
        setResult(null);
        try {
            const data = await getBetsByPouleId(pouleId);
            setResult(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };
    
    const getStatusBadge = (status: Bet['status']) => {
        switch(status) {
            case 'won': return <Badge className="bg-green-500 text-white">Premiada</Badge>
            case 'lost': return <Badge variant="destructive">Não Premiada</Badge>
            case 'cancelled': return <Badge variant="secondary">Cancelada</Badge>
            default: return <Badge variant="outline">Pendente</Badge>
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Verificar Prêmio da Poule</CardTitle>
                <CardDescription>Insira o número da poule para verificar se há prêmios.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex gap-2">
                    <Input 
                        placeholder="Digite o número da poule" 
                        value={pouleId}
                        onChange={(e) => setPouleId(e.target.value)}
                    />
                    <Button onClick={handleSearch} disabled={isLoading || !pouleId}>
                        {isLoading ? <Loader2 className="animate-spin" /> : <Search />}
                        Buscar
                    </Button>
                </div>
                {error && <Alert variant="destructive"><XCircle className="h-4 w-4"/> <AlertTitle>Erro</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
                {result && (
                    <Card className="bg-muted/50">
                        <CardHeader>
                             {result.totalPrize > 0 ? (
                                <Alert variant="default" className="bg-green-500/10 border-green-500 text-green-700">
                                    <Trophy className="h-4 w-4 text-green-500" />
                                    <AlertTitle className="font-bold text-green-600">Poule Premiada!</AlertTitle>
                                    <AlertDescription className="font-bold text-lg">
                                        Prêmio Total: {result.totalPrize.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                    </AlertDescription>
                                </Alert>
                             ) : (
                                <Alert>
                                    <XCircle className="h-4 w-4" />
                                    <AlertTitle>Não Premiada</AlertTitle>
                                    <AlertDescription>
                                        Nenhuma aposta nesta poule foi premiada.
                                    </AlertDescription>
                                </Alert>
                             )}
                        </CardHeader>
                        <CardContent>
                            <h4 className="font-semibold mb-2">Detalhes das Apostas</h4>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Aposta</TableHead>
                                        <TableHead>Concurso</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Prêmio</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {result.bets.map(bet => (
                                        <TableRow key={bet.id}>
                                            <TableCell>
                                                <div className="font-semibold">{bet.betType}</div>
                                                <div className="text-muted-foreground">{bet.numbers}</div>
                                            </TableCell>
                                            <TableCell>{bet.lotteryName} - {bet.contestName}</TableCell>
                                            <TableCell>{getStatusBadge(bet.status)}</TableCell>
                                            <TableCell className="text-right font-mono font-bold text-primary">
                                                {(bet.prize || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}
            </CardContent>
        </Card>
    )
}


export default function HistoryPage() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) {
      const parsedUser: User = JSON.parse(storedUser);
      setUser(parsedUser);
    }
  }, []);
  
  const pageTitle = "Financeiro";
  const pageDescription = "Consulte prêmios e visualize todas as suas transações, como depósitos, saques, apostas e prêmios.";


  return (
    <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-bold font-headline text-primary">{pageTitle}</h1>
            <p className="text-muted-foreground">{pageDescription}</p>
        </div>

        {user?.role === 'cambista' && (
            <PouleChecker />
        )}

    </div>
  );
}
