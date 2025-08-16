

'use client';

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowDownCircle, ArrowUpCircle, DollarSign, Calendar, Info, Loader2, Search, Trophy, XCircle, Award, LineChart, Lock, KeyRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { User, Transaction, Bet } from "@/lib/types";
import { cn } from "@/lib/utils";
import { getBetsByPouleId, getFinancialReport, closeCashRegister } from "@/lib/data";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import { verifyCashClosingPassword } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";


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
            const data = await getFinancialReport(user.id, startDate, endDate);
            setReport(data);
        } catch (err: any) {
             console.error("Error generating report: ", err);
            if (err.code === 'failed-precondition' || err.message.includes("query requires an index")) {
                 setError("A consulta para este relatório financeiro precisa de um índice no banco de dados que ainda não foi criado. Se o erro persistir, entre em contato com o suporte e forneça o link de erro do console de logs do navegador para que o índice seja criado manualmente.");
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
                 {report && user && (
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
                                <p className="text-xl font-bold text-green-500">{report.totalPrizes.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                            </div>
                             <div className="p-4 bg-background/50 rounded-lg">
                                <p className="text-sm text-muted-foreground">Total Comissão (Período)</p>
                                <p className="text-xl font-bold text-blue-400">{report.totalCommission.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                            </div>
                             <div className="p-4 bg-background/50 rounded-lg">
                                <p className="text-sm text-muted-foreground">Balanço (Apostas - Prêmios - Comissão)</p>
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

function CashClosing({ user, onCashClosed }: { user: User, onCashClosed: (newUser: User) => void }) {
    const { toast } = useToast();
    const [password, setPassword] = useState('');
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleAuth = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const isValid = await verifyCashClosingPassword(user.id, password);
            if (isValid) {
                setIsAuthenticated(true);
                toast({ title: "Acesso Autorizado", description: "Pode agora fechar o caixa." });
            } else {
                setError("Senha de fechamento de caixa incorreta.");
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }
    
    const handleCloseCash = async () => {
        setIsLoading(true);
        try {
            const updatedUser = await closeCashRegister(user.id);
            onCashClosed(updatedUser);
            toast({ title: "Caixa Fechado com Sucesso", description: "Seu saldo de comissão foi zerado." });
            // Reset state
            setIsAuthenticated(false);
            setPassword('');
        } catch (err: any) {
            toast({ title: "Erro ao fechar o caixa", description: err.message, variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    }
    
    const balanceStatus = user.balance >= 0 ? "A Receber" : "A Pagar";
    const balanceColor = user.balance >= 0 ? "text-green-500" : "text-destructive";

    return (
        <Card>
            <CardHeader>
                <CardTitle>Fechamento de Caixa</CardTitle>
                <CardDescription>Zere seu saldo de comissão para fechar o caixa atual.</CardDescription>
            </CardHeader>
            <CardContent>
                {!isAuthenticated ? (
                    <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">Para sua segurança, insira sua senha de fechamento de caixa para continuar.</p>
                        <div className="flex gap-2 items-end">
                            <div className="flex-1 space-y-1">
                                <Label htmlFor="cash-closing-password">Senha de Fechamento de Caixa</Label>
                                <Input 
                                    id="cash-closing-password"
                                    type="password"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="********"
                                />
                            </div>
                            <Button onClick={handleAuth} disabled={isLoading || !password}>
                                {isLoading ? <Loader2 className="animate-spin" /> : <KeyRound />}
                                Acessar
                            </Button>
                        </div>
                        {error && <p className="text-sm text-destructive">{error}</p>}
                    </div>
                ) : (
                     <div className="space-y-4">
                        <Alert className="border-primary/50">
                            <AlertTitle>Balanço Atual da Comissão</AlertTitle>
                             <AlertDescription>
                                <p className="text-sm">Seu saldo atual é de:</p>
                                <p className={cn("text-3xl font-bold", balanceColor)}>
                                    {user.balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                </p>
                                <p className="text-xs text-muted-foreground">Status: {balanceStatus}</p>
                            </AlertDescription>
                        </Alert>
                        <p className="text-sm text-muted-foreground">
                            Ao clicar no botão abaixo, seu saldo de comissão será zerado. Esta ação é irreversível. Certifique-se de que acertou as contas com a administração.
                        </p>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" className="w-full" disabled={isLoading}>
                                    {isLoading ? <Loader2 className="animate-spin" /> : null}
                                    Fechar Caixa e Zerar Saldo
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Confirmar Fechamento de Caixa?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Tem certeza que deseja fechar seu caixa? Seu saldo de {user.balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} será zerado. Esta ação não pode ser desfeita.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleCloseCash}>Confirmar</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                     </div>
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

  const handleUserUpdate = (updatedUser: User) => {
    setUser(updatedUser);
    sessionStorage.setItem('user', JSON.stringify(updatedUser));
  }
  
  const pageTitle = "Financeiro";
  const pageDescription = "Consulte prêmios e visualize o relatório financeiro de suas apostas.";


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
                {user && <CashClosing user={user} onCashClosed={handleUserUpdate} />}
            </>
        )}
        
        {user?.role === 'user' && (
             <PouleChecker />
        )}

    </div>
  );
}
