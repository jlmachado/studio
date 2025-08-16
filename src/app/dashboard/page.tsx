
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { getLotteries, animalGroups, getResults } from '@/lib/data';
import { Clock, PawPrint, Trophy, PlusCircle, Loader2, Printer, Share2 } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useEffect, useState } from 'react';
import { Result, Lottery, User, Contest } from '@/lib/types';
import { Input } from '@/components/ui/input';

export default function DashboardPage() {
    const [user, setUser] = useState<User | null>(null);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [results, setResults] = useState<Result[]>([]);
    const [lotteries, setLotteries] = useState<Lottery[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const storedUser = sessionStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        
        async function fetchData() {
            setIsLoading(true);
            const [fetchedResults, fetchedLotteries] = await Promise.all([
                getResults(selectedDate),
                getLotteries()
            ]);
            setResults(fetchedResults);
            setLotteries(fetchedLotteries);
            setIsLoading(false);
        }
        fetchData();
    }, [selectedDate]);

    const generateResultText = (result: Result, lottery: Lottery, contest: Contest) => {
        let text = `*Resultado - ${lottery.name}*\n`;
        text += `*Concurso:* ${contest.name} (${contest.time})\n`;
        text += `*Data:* ${new Intl.DateTimeFormat('pt-BR').format(new Date(result.date))}\n`;
        text += '---------------------------------\n';
        result.prizes.forEach(p => {
            text += `*${p.prize}º Prêmio:* ${p.number} (${p.group} - ${p.animal})\n`;
        });
        text += '---------------------------------\n';
        text += 'Boa Sorte!';
        return text;
    };

    const handleShareResult = (result: Result, lottery: Lottery, contest: Contest) => {
        const text = generateResultText(result, lottery, contest);
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
        window.open(whatsappUrl, '_blank');
    };
    
    const handlePrintResult = (result: Result, lottery: Lottery, contest: Contest) => {
        const text = generateResultText(result, lottery, contest).replace(/\*/g, '');
        const printWindow = window.open('', '_blank');
        printWindow?.document.write(`
            <html>
                <head>
                    <title>Resultado ${lottery.name} - ${contest.name}</title>
                    <style>
                        body { font-family: 'Courier New', monospace; font-size: 12px; }
                        pre { white-space: pre-wrap; word-wrap: break-word; }
                    </style>
                </head>
                <body>
                    <pre>${text}</pre>
                </body>
            </html>
        `);
        printWindow?.document.close();
        printWindow?.focus();
        printWindow?.print();
        printWindow?.close();
    };

  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <PlusCircle />
                <span>Nova Aposta</span>
            </CardTitle>
            <CardDescription>
                Pronto para tentar a sorte? Clique abaixo para fazer uma nova aposta.
            </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center pt-4">
             <Button asChild size="lg">
                <Link href="/dashboard/new-bet">Fazer Nova Aposta</Link>
            </Button>
        </CardContent>
     </Card>
      <section>
         <div className="flex flex-col sm:flex-row items-center justify-between mb-4 gap-4">
            <h2 className="text-3xl font-bold font-headline text-primary">
                Resultados
            </h2>
            <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full sm:w-auto"
            />
        </div>
        {isLoading ? (
             <div className="flex justify-center items-center py-16">
                 <Loader2 className="h-10 w-10 animate-spin text-primary" />
             </div>
        ) : lotteries.length > 0 ? (
            <Tabs defaultValue={lotteries[0]?.id} className="w-full">
                <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {lotteries.map((lottery) => (
                        <TabsTrigger key={lottery.id} value={lottery.id}>{lottery.name}</TabsTrigger>
                    ))}
                </TabsList>
                {lotteries.map((lottery) => (
                    <TabsContent key={lottery.id} value={lottery.id}>
                        <div className="grid gap-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                            {lottery.contests.map((contest) => {
                                const result = results.find(r => r.contestId === contest.id && r.lotteryId === lottery.id);
                                return (
                                    <Card key={contest.id} className="flex flex-col">
                                        <CardHeader className="flex-row items-center justify-between p-2">
                                            <CardTitle className="text-xs font-bold flex items-center gap-1">
                                                <Clock className="h-3 w-3"/>
                                                {contest.name} - {contest.time}
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="flex-1 p-0">
                                        {result ? (
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead className="w-[25px] p-1 text-xxs h-6">Prêmio</TableHead>
                                                        <TableHead className="p-1 text-xxs h-6">Número</TableHead>
                                                        <TableHead className="text-right p-1 text-xxs h-6">Grupo</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {result.prizes.map((prize) => (
                                                        <TableRow key={prize.prize}>
                                                            <TableCell className="p-1 text-xxs font-medium">{prize.prize}º</TableCell>
                                                            <TableCell className="p-1 text-xxs font-mono">{prize.number}</TableCell>
                                                            <TableCell className="text-right p-1 text-xxs">
                                                            <div className="flex items-center gap-1 justify-end">
                                                                    <span>{String(prize.group).padStart(2, '0')}</span>
                                                                    <PawPrint className="h-3 w-3 text-primary"/>
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-sm text-muted-foreground p-4">
                                                Aguardando resultado...
                                            </div>
                                        )}
                                        </CardContent>
                                        {result && user?.role === 'cambista' && (
                                            <CardFooter className="p-1 mt-auto">
                                                <div className="flex w-full gap-1">
                                                    <Button variant="outline" size="sm" className="flex-1" onClick={() => handlePrintResult(result, lottery, contest)}>
                                                        <Printer className="h-3 w-3 mr-1"/>
                                                        Imprimir
                                                    </Button>
                                                    <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => handleShareResult(result, lottery, contest)}>
                                                        <Share2 className="h-3 w-3 mr-1"/>
                                                        Enviar
                                                    </Button>
                                                </div>
                                            </CardFooter>
                                        )}
                                    </Card>
                                )
                            })}
                        </div>
                    </TabsContent>
                ))}
            </Tabs>
        ) : (
             <div className="text-center text-muted-foreground py-16">
                Nenhuma loteria encontrada.
             </div>
        )}
      </section>
      {user?.role !== 'cambista' && (
        <Card>
            <CardHeader className='p-4'>
                <CardTitle className="flex items-center gap-2 text-xl">
                     <PawPrint />
                    <span>Grupos de Animais</span>
                </CardTitle>
            </CardHeader>
            <CardContent className='p-4 pt-0'>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-8 gap-2">
                    {animalGroups.map((group) => (
                        <div key={group.group} className="flex flex-col items-center p-1.5 rounded-md bg-muted/50">
                            <span className="font-bold text-base">{String(group.group).padStart(2, '0')}</span>
                            <span className="text-xs">{group.animal}</span>
                            <span className="text-xxs text-muted-foreground">{group.numbers.join(', ')}</span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
