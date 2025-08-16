
'use client';

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Search, Trophy, XCircle, User as UserIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { User, Bet } from "@/lib/types";
import { getBetsByPouleId } from "@/lib/data";
import { getUsers } from "@/lib/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function PouleChecker() {
    const [pouleId, setPouleId] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<{ bets: (Bet & { prize?: number })[], totalPrize: number, user?: User } | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleSearch = async () => {
        if (!pouleId) return;
        setIsLoading(true);
        setError(null);
        setResult(null);
        try {
            const data = await getBetsByPouleId(pouleId);
            let pouleUser;
            if (data.bets.length > 0) {
                const users = await getUsers([data.bets[0].userId]);
                if (users.length > 0) {
                    pouleUser = users[0];
                }
            }
            setResult({ ...data, user: pouleUser });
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
            case 'discharged': return <Badge variant="secondary" className="bg-orange-500 text-white">Descarga</Badge>
            default: return <Badge variant="outline">Pendente</Badge>
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Verificar Prêmio da Poule</CardTitle>
                <CardDescription>Insira o número da poule para verificar as apostas, o cliente e os prêmios.</CardDescription>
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
                        <CardHeader className="space-y-4">
                            {result.user && (
                                 <div className="flex items-center gap-2 text-sm p-2 rounded-md bg-background">
                                    <UserIcon className="h-5 w-5 text-primary" />
                                    <div className="flex flex-col">
                                        <span className="font-semibold">{result.user.name}</span>
                                        <span className="text-xs text-muted-foreground">{result.user.email}</span>
                                    </div>
                                </div>
                            )}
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
