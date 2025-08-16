

'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Shield, Users, Wallet, Landmark, SendToBack, ListTodo, History, Trophy, Loader2, UserCheck, Award, Ticket, Percent, Download, Clipboard, Search, XCircle, Mail, Calendar } from "lucide-react";
import { getUsers, getUserStats } from "@/lib/auth";
import { getAllBets, getPrizesStats, getBetsStats, getCommissionStats, getDischargeUser, getBetsByCambistaAndDateRange } from "@/lib/data";
import { Bet, User } from "@/lib/types";
import { useEffect, useState } from "react";
import Link from "next/link";
import { DischargeModal } from "./components/DischargeModal";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";


const StatCard = ({ title, value, icon: Icon, description, href, isLoading }: { title: string, value?: string, icon: React.ElementType, description?: string, href?: string, isLoading?: boolean }) => {
    const content = (
         <Card className="h-full transition-all hover:bg-card/90 hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <>
                        <Skeleton className="h-8 w-3/4 mb-1" />
                        <Skeleton className="h-3 w-1/2" />
                    </>
                ) : (
                    <>
                        <div className="text-2xl font-bold">{value}</div>
                        {description && <p className="text-xs text-muted-foreground">{description}</p>}
                    </>
                )}
                
            </CardContent>
        </Card>
    );

    if (href) {
        return <Link href={href} className="focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-lg">{content}</Link>;
    }

    return content;
};

const CambistaReportCard = () => {
    const { toast } = useToast();
    const [cambistaEmail, setCambistaEmail] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [reportData, setReportData] = useState<Bet[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleGenerateReport = async () => {
        if (!cambistaEmail || !startDate || !endDate) {
            toast({
                title: "Campos Incompletos",
                description: "Por favor, preencha o e-mail do cambista e as datas.",
                variant: "destructive"
            });
            return;
        }
        setIsLoading(true);
        setError(null);
        setReportData(null);
        try {
            const bets = await getBetsByCambistaAndDateRange(cambistaEmail, startDate, endDate);
            setReportData(bets);
            if(bets.length === 0) {
                toast({
                    title: "Nenhum resultado",
                    description: "Nenhuma aposta encontrada para este cambista no período selecionado."
                });
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <History />
                    <span>Relatório de Apostas por Cambista</span>
                </CardTitle>
                <CardDescription>
                    Digite o e-mail de um cambista e selecione um período para ver todas as apostas realizadas.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                    <div className="space-y-2 lg:col-span-2">
                        <Label htmlFor="cambista-email">Email do Cambista</Label>
                        <div className="relative">
                            <Input id="cambista-email" type="email" placeholder="cambista@email.com" value={cambistaEmail} onChange={(e) => setCambistaEmail(e.target.value)} className="pl-8"/>
                             <Mail className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="start-date">Data Inicial</Label>
                        <Input id="start-date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="end-date">Data Final</Label>
                        <Input id="end-date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                    </div>
                </div>
                 <Button onClick={handleGenerateReport} disabled={isLoading} className="w-full md:w-auto">
                    {isLoading ? <Loader2 className="animate-spin mr-2" /> : <Search className="mr-2"/>}
                    Gerar Relatório
                </Button>

                {error && (
                     <Alert variant="destructive">
                        <XCircle className="h-4 w-4"/>
                        <AlertTitle>Erro</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}
                {reportData && reportData.length > 0 && (
                     <div className="border rounded-md max-h-[400px] overflow-auto">
                         <Table>
                            <TableHeader className="sticky top-0 bg-muted">
                                <TableRow>
                                    <TableHead>Data</TableHead>
                                    <TableHead>Concurso</TableHead>
                                    <TableHead>Aposta</TableHead>
                                    <TableHead className="text-right">Valor</TableHead>
                                </TableRow>
                            </TableHeader>
                             <TableBody>
                                {reportData.map((bet) => (
                                    <TableRow key={bet.id}>
                                         <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Calendar className="h-4 w-4"/>
                                                <span>{new Intl.DateTimeFormat('pt-BR', {dateStyle: 'short', timeStyle: 'short'}).format(bet.createdAt as Date)}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>{bet.lotteryName} - {bet.contestName}</TableCell>
                                        <TableCell>
                                            <div className="font-semibold">{bet.betType}</div>
                                            <div className="text-muted-foreground text-xs">{bet.numbers}</div>
                                        </TableCell>
                                        <TableCell className="text-right font-mono font-bold text-primary">
                                            {bet.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                         </Table>
                     </div>
                )}
            </CardContent>
        </Card>
    );
}

export default function AdminPage() {
    const [isLoading, setIsLoading] = useState({
        stats: true,
        bets: true,
        users: true,
    });
    const { toast } = useToast();
    const [latestBets, setLatestBets] = useState<Bet[]>([]);
    const [userMap, setUserMap] = useState<Map<string, User>>(new Map());
    const [dischargeThreshold, setDischargeThreshold] = useState(0);
    const [totalDischargedAmount, setTotalDischargedAmount] = useState(0);

    // Stats state
    const [totalUserBalance, setTotalUserBalance] = useState(0);
    const [totalClients, setTotalClients] = useState(0);
    const [totalCambistas, setTotalCambistas] = useState(0);
    const [totalPrizesPaid, setTotalPrizesPaid] = useState(0);
    const [totalBetsValue, setTotalBetsValue] = useState(0);
    const [totalBetsCount, setTotalBetsCount] = useState(0);
    const [totalCommissionPaid, setTotalCommissionPaid] = useState(0);
    const [appUrl, setAppUrl] = useState('');
    
    useEffect(() => {
        if (typeof window !== 'undefined') {
            setAppUrl(window.location.origin);
        }
    }, []);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(appUrl).then(() => {
            toast({
                title: "URL Copiada!",
                description: "O link do aplicativo foi copiado para a área de transferência."
            });
        }, (err) => {
            toast({
                title: "Erro ao Copiar",
                description: "Não foi possível copiar o link.",
                variant: "destructive"
            });
        });
    };

    const refreshData = async () => {
        setIsLoading(prev => ({ ...prev, stats: true, bets: true, users: true }));
         try {
            // Fetch stats data using optimized queries
            const statsPromise = getUserStats();
            const dischargeUserPromise = getDischargeUser();
            const prizesPromise = getPrizesStats();
            const betsStatsPromise = getBetsStats();
            const commissionPromise = getCommissionStats();


            const [stats, dischargeUser, prizesData, betsStatsData, commissionData] = await Promise.all([
                statsPromise, 
                dischargeUserPromise, 
                prizesPromise,
                betsStatsPromise,
                commissionPromise
            ]);
            
            setTotalClients(stats.totalClients);
            setTotalCambistas(stats.totalCambistas);
            setTotalUserBalance(stats.totalUserBalance);
            setDischargeThreshold(dischargeUser?.balance ?? 0);
            setTotalDischargedAmount(dischargeUser?.balance ?? 0);
            setTotalPrizesPaid(prizesData.totalPrizesPaid);
            setTotalBetsValue(betsStatsData.totalBetsValue);
            setTotalBetsCount(betsStatsData.totalBetsCount);
            setTotalCommissionPaid(commissionData.totalCommissionPaid);
            
            setIsLoading(prev => ({ ...prev, stats: false }));

            // Fetch latest bets
            const bets = await getAllBets();
            setLatestBets(bets);

             // Fetch user data for the latest bets
            const userIds = [...new Set(bets.map(bet => bet.userId))];
            if (userIds.length > 0) {
                const users = await getUsers(userIds);
                const userMapInstance = new Map(users.map(u => [u.id, u]));
                setUserMap(userMapInstance);
            }
             setIsLoading(prev => ({ ...prev, users: false, bets: false }));


         } catch (error) {
            console.error("Failed to refresh admin data:", error);
            // Optionally, show a toast to the user
             setIsLoading({ stats: false, bets: false, users: false });
         }
    }

    useEffect(() => {
        refreshData();
    }, []);

    const bankProfit = totalBetsValue - totalPrizesPaid - totalCommissionPaid;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-bold font-headline text-primary">
                Painel Administrativo
            </h1>
            <div className="flex items-center gap-2 text-muted-foreground">
                <Shield className="h-5 w-5"/>
                <span>Visão Geral do Sistema</span>
            </div>
        </div>
        <DischargeModal currentThreshold={dischargeThreshold} onThresholdUpdate={refreshData} />
      </div>

       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
            <StatCard 
                title="Lucro da Banca"
                value={bankProfit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                icon={Landmark}
                description="Lucro líquido do sistema"
                isLoading={isLoading.stats}
            />
             <StatCard 
                title="Total de Prêmios"
                value={totalPrizesPaid.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                icon={Award}
                description="Total de prêmios pagos"
                isLoading={isLoading.stats}
                href="/admin/prizes"
            />
             <StatCard 
                title="Total Apostado"
                value={totalBetsValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                icon={Ticket}
                description={`${totalBetsCount} apostas realizadas`}
                isLoading={isLoading.stats}
            />
            <StatCard 
                title="Comissões Pagas"
                value={totalCommissionPaid.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                icon={Percent}
                description="Total pago aos cambistas"
                isLoading={isLoading.stats}
                href="/admin/users?role=cambista"
            />
             <StatCard 
                title="Saldo Total de Clientes"
                value={totalUserBalance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                icon={Wallet}
                 description="Soma do saldo em todas as contas"
                 isLoading={isLoading.stats}
            />
             <StatCard 
                title="Total em Descarga"
                value={totalDischargedAmount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                icon={SendToBack}
                description="Saldo atual do usuário de descarga"
                href="/descarga"
                isLoading={isLoading.stats}
            />
             <StatCard 
                title="Total de Clientes"
                value={String(totalClients)}
                icon={Users}
                 description="Total de jogadores registrados"
                 href="/admin/users?role=user"
                 isLoading={isLoading.stats}
            />
             <StatCard 
                title="Total de Cambistas"
                value={String(totalCambistas)}
                icon={UserCheck}
                description="Total de operadores do sistema"
                href="/admin/users?role=cambista"
                isLoading={isLoading.stats}
            />
       </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
         <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ListTodo />
                <span>Loterias e Concursos</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground">
                   Gerencie as loterias disponíveis, seus concursos, horários e tipos de aposta.
                </p>
                <Link href="/admin/lotteries" className="mt-4 inline-block text-primary font-semibold hover:underline">
                    Ir para Loterias
                </Link>
            </CardContent>
          </Card>
           <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy />
                <span>Resultados e Premiação</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground">
                   Cadastre os resultados dos sorteios e processe os pagamentos dos ganhadores automaticamente.
                </p>
                 <Link href="/admin/results" className="mt-4 inline-block text-primary font-semibold hover:underline">
                    Ir para Resultados
                </Link>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download />
                <span>Aplicativo do Cambista</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                <p className="text-sm text-muted-foreground">
                   Envie este link para os cambistas instalarem o aplicativo em seus celulares ou máquinas POS.
                </p>
                <div className="flex gap-2">
                    <input
                        readOnly
                        value={appUrl}
                        className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm text-muted-foreground"
                    />
                    <Button variant="outline" size="icon" onClick={copyToClipboard}>
                        <Clipboard className="h-4 w-4" />
                    </Button>
                </div>
                 <div className="text-xs text-muted-foreground space-y-1">
                    <p><strong>Instruções:</strong></p>
                    <p>1. Abra o link no navegador do dispositivo.</p>
                    <p>2. Faça login com suas credenciais de cambista.</p>
                    <p>3. No menu, clique em "Instalar App".</p>
                </div>
            </CardContent>
          </Card>
      </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
            <CardHeader>
            <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <History />
                    <span>Últimas 5 Apostas</span>
                </div>
                <Link href="/admin/bets" className="text-sm text-primary font-semibold hover:underline">
                    Ver Todas
                </Link>
            </CardTitle>
            <CardDescription>
                Visualize as apostas mais recentes realizadas no sistema.
            </CardDescription>
            </CardHeader>
            <CardContent>
            {isLoading.bets ? (
                <div className="flex justify-center items-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : latestBets.length > 0 ? (
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Usuário</TableHead>
                    <TableHead>Concurso</TableHead>
                    <TableHead>Aposta</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {latestBets.map((bet) => {
                        const betUser = userMap.get(bet.userId);
                        return (
                            <TableRow key={bet.id}>
                                <TableCell>
                                    <div className="flex flex-col">
                                        <span className="font-semibold">{betUser?.name || 'Usuário Deletado'}</span>
                                        <span className="text-xs text-muted-foreground">{betUser?.email}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-col">
                                        <span className="font-semibold">{bet.lotteryName}</span>
                                        <span className="text-sm">{bet.contestName} ({bet.contestTime})</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-col">
                                        <span className="font-semibold">{bet.betType}</span>
                                        <span className="text-sm">{bet.numbers}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="text-right font-bold text-primary">
                                    {bet.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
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
        <CambistaReportCard />
       </div>
    </div>
  );
}
