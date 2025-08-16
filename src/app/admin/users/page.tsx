

'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { User, Bet } from '@/lib/types';
import { getUsers, deleteUser } from '@/lib/auth';
import { getBetsByCambistaAndDateRange, getFinancialReportForAdmin } from '@/lib/data';
import { Users, Trash2, Edit, Shield, User as UserIcon, Wallet, Percent, UserPlus, UserCheck, Loader2, History, Search, XCircle, Mail, Calendar, LineChart } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';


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
        <Card>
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
                        <Label htmlFor="cambista-email-report">Email do Cambista</Label>
                        <div className="relative">
                            <Input id="cambista-email-report" type="email" placeholder="cambista@email.com" value={cambistaEmail} onChange={(e) => setCambistaEmail(e.target.value)} className="pl-8"/>
                             <Mail className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="start-date-report">Data Inicial</Label>
                        <Input id="start-date-report" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="end-date-report">Data Final</Label>
                        <Input id="end-date-report" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                    </div>
                </div>
                 <Button onClick={handleGenerateReport} disabled={isLoading} className="w-full md:w-auto">
                    {isLoading ? <Loader2 className="animate-spin mr-2" /> : <Search className="mr-2"/>}
                    Gerar Relatório de Apostas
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

const AdminCashClosingCard = () => {
    const { toast } = useToast();
    const [cambistaEmail, setCambistaEmail] = useState('');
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
        setReport(null);
        try {
            const data = await getFinancialReportForAdmin(cambistaEmail, startDate, endDate);
            setReport(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <Card>
             <CardHeader>
                <CardTitle>Fechamento de Caixa</CardTitle>
                <CardDescription>Selecione um cambista e um período para gerar o balanço financeiro.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end">
                    <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="cambista-email-closing">Email do Cambista</Label>
                        <div className="relative">
                           <Input id="cambista-email-closing" type="email" placeholder="cambista@email.com" value={cambistaEmail} onChange={e => setCambistaEmail(e.target.value)} className="pl-8"/>
                           <Mail className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        </div>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="start-date-closing">Data Inicial</Label>
                        <Input id="start-date-closing" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="end-date-closing">Data Final</Label>
                        <Input id="end-date-closing" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
                    </div>
                </div>
                 <Button onClick={handleGenerateReport} disabled={isLoading} className="w-full md:w-auto">
                    {isLoading ? <Loader2 className="animate-spin mr-2" /> : <Search className="mr-2"/>}
                    Gerar Balanço
                </Button>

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

function UsersTable() {
  const searchParams = useSearchParams();
  const filterRole = searchParams.get('role');

  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchAndSetUsers = async () => {
      setIsLoading(true);
      let allUsers = await getUsers();
      
      if (filterRole === 'user') {
          // 'user' role should include 'admin' as well, as they are clients.
          allUsers = allUsers.filter(user => user.role === 'user' || user.role === 'admin');
      } else if (filterRole) {
          allUsers = allUsers.filter(user => user.role === filterRole);
      } else {
         allUsers = allUsers.filter(user => user.role !== 'discharge');
      }

      setUsers(allUsers);
      setIsLoading(false);
  }

  useEffect(() => {
    fetchAndSetUsers();
  }, [filterRole]);

  const handleDelete = async (userId: string, userName: string) => {
    try {
        await deleteUser(userId);
        toast({
            title: "Usuário Excluído",
            description: `O usuário ${userName} foi removido com sucesso.`
        });
        fetchAndSetUsers(); // Refresh list
    } catch(error) {
        console.error(error);
        toast({
            title: "Erro ao Excluir",
            description: (error as Error).message,
            variant: "destructive"
        })
    }
  }

  const getRoleBadge = (role: User['role']) => {
    switch (role) {
      case 'admin':
        return <Badge variant="destructive" className="flex items-center gap-1 w-fit"><Shield className="h-3 w-3" /> <span>Admin</span></Badge>;
      case 'cambista':
        return <Badge className="flex items-center gap-1 w-fit bg-blue-600 text-white"><UserCheck className="h-3 w-3" /> <span>Cambista</span></Badge>;
      case 'discharge':
        return <Badge variant="secondary" className="flex items-center gap-1 w-fit bg-orange-500 text-white"><span>Descarga</span></Badge>;
      case 'user':
      default:
        return <Badge variant="outline" className="flex items-center gap-1 w-fit"><UserIcon className="h-3 w-3" /> <span>Usuário</span></Badge>;
    }
  };
  
  const cardTitle = filterRole ? `Usuários: ${filterRole === 'cambista' ? 'Cambistas' : 'Clientes'}` : 'Todos os Usuários';
  const cardDescription = filterRole ? `Visualizando apenas ${filterRole === 'cambista' ? 'cambistas' : 'clientes (usuários e admins)'}` : "Visualize e gerencie os usuários cadastrados no sistema.";


  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold font-headline text-primary flex items-center gap-2">
          <Users />
          Gerenciar Usuários
        </h1>
        <Button asChild>
            <Link href="/admin/create-user">
                <UserPlus className="mr-2 h-4 w-4"/>
                Criar Usuário
            </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{cardTitle}</CardTitle>
          <CardDescription>
            {cardDescription}
            {filterRole && (
              <Button variant="link" asChild className="p-0 ml-2 h-auto">
                <Link href="/admin/users">Limpar filtro</Link>
              </Button>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
             <div className="flex justify-center items-center py-8">
                 <Loader2 className="h-8 w-8 animate-spin text-primary" />
             </div>
          ): (
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Função</TableHead>
                    <TableHead>Saldo</TableHead>
                    <TableHead>Comissão</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {users.map((user) => (
                    <TableRow key={user.id}>
                    <TableCell className="font-semibold">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{getRoleBadge(user.role)}</TableCell>
                    <TableCell>
                        <div className={cn("flex items-center gap-1 font-mono", user.balance > 0 ? "text-primary" : "text-muted-foreground")}>
                            <Wallet className="h-3 w-3"/>
                            <span>{user.balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                        </div>
                    </TableCell>
                    <TableCell>
                        {user.role === 'cambista' ? (
                        <div className="flex items-center gap-1 font-mono text-blue-400">
                            <Percent className="h-3 w-3"/>
                            <span>{user.commission?.toFixed(2)}%</span>
                        </div>
                        ) : (
                            <span className='text-muted-foreground'>N/A</span>
                        )}
                    </TableCell>
                    <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                        <Button asChild variant="outline" size="sm">
                            <Link href={`/admin/create-user?id=${user.id}`}>
                            <Edit className="mr-2 h-3 w-3" />
                            Editar
                            </Link>
                        </Button>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                 <Button variant="destructive" size="sm">
                                    <Trash2 className="mr-2 h-3 w-3" />
                                    Excluir
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Tem certeza que deseja excluir o usuário "{user.name}"? Esta ação não pode ser desfeita e removerá permanentemente o usuário. O saldo NÃO será estornado.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(user.id, user.name)}>
                                    Confirmar Exclusão
                                </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                        </div>
                    </TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
      
      <div className="mt-8 flex flex-col gap-8">
        <CambistaReportCard />
        <AdminCashClosingCard />
      </div>
    </div>
  );
}


export default function UsersPage() {
  return (
    <Suspense fallback={<div>Carregando usuários...</div>}>
      <UsersTable />
    </Suspense>
  )
}
