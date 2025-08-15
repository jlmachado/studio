

'use client';

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowDownCircle, ArrowUpCircle, DollarSign, Calendar, Info, Loader2, Search, Trophy, XCircle, Award, LineChart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { User, Transaction, Bet } from "@/lib/types";
import { cn } from "@/lib/utils";
import { getBetsByPouleId, getFinancialReport } from "@/lib/data";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";


function FinancialReport() {
    const [user, setUser] = useState<User | null>(null);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [report, setReport] = useState<{
        totalBets: number;
        totalPrizes: number;
        totalCommission: number;
        balance: number;
    } | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const storedUser = sessionStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const handleGenerateReport = async () => {
        if (!user || !startDate || !endDate) {
            setError("Por favor, selecione a data inicial e final.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setReport(null);
        try {
            const data = await getFinancialReport(user.id, new Date(startDate), new Date(endDate));
            setReport(data);
        } catch (err: any) {
             console.error("Error generating report: ", err);
            if (err.code === 'failed-precondition' || err.message.includes("query requires an index")) {
                 setError("A consulta para este relatório financeiro precisa de um índice no banco de dados que ainda não foi criado. Isto é esperado na primeira execução. O link para criar o índice está no console de logs do navegador. Copie e cole o link em uma nova aba para criar o índice. Após alguns minutos, a função será liberada.");
            } else {
                setError(err.message);
            }
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <Card>
             <CardHeader>
                <CardTitle>Relatório Financeiro por Período</CardTitle>
                <CardDescription>Selecione um período para ver o balanço das suas apostas.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 items-end">
                    <div className="space-y-2">
                        <Label htmlFor="startDate">Data Inicial</Label>
                        <Input id="startDate" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="endDate">Data Final</Label>
                        <Input id="endDate" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
                    </div>
                    <Button onClick={handleGenerateReport} disabled={isLoading}>
                         {isLoading ? <Loader2 className="animate-spin" /> : <Search />}
                        Gerar Relatório
                    </Button>
                </div>
                 {error && <Alert variant="destructive"><XCircle className="h-4 w-4"/> <AlertTitle>Erro</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
                 {report && (
                    <Card className="bg-muted/50">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2"><LineChart/> Balanço do Período</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="p-4 bg-background/50 rounded-lg">
                                <p className="text-sm text-muted-foreground">Total Apostado</p>
                                <p className="text-xl font-bold">{report.totalBets.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                            </div>
                             <div className="p-4 bg-background/50 rounded-lg">
                                <p className="text-sm text-muted-foreground">Total em Prêmios</p>
                                <p className="text-xl font-bold text-destructive">{report.totalPrizes.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                            </div>
                             <div className="p-4 bg-background/50 rounded-lg">
                                <p className="text-sm text-muted-foreground">Sua Comissão</p>
                                <p className="text-xl font-bold text-blue-400">{report.totalCommission.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                            </div>
                             <div className="p-4 bg-background/50 rounded-lg">
                                <p className="text-sm text-muted-foreground">Balanço (Lucro da Banca)</p>
                                <p className={cn("text-xl font-bold", report.balance >= 0 ? "text-primary" : "text-destructive")}>
                                    {report.balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                 )}
            </CardContent>
        </Card>
    );
}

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
            <>
                <PouleChecker />
                <FinancialReport />
            </>
        )}

    </div>
  );
}
