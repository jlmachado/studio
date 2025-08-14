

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
import { extractions, animalGroups, results } from '@/lib/data';
import { Clock, PawPrint, Trophy, PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function DashboardPage() {
    const today = new Date();
    const formattedDate = new Intl.DateTimeFormat('pt-BR').format(today);

  return (
    <div className="flex flex-col gap-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
             <Card className="h-full flex flex-col">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <PlusCircle />
                        <span>Nova Aposta</span>
                    </CardTitle>
                    <CardDescription>
                        Pronto para tentar a sorte? Clique abaixo para fazer uma nova aposta.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow flex items-center justify-center">
                     <Button asChild size="lg">
                        <Link href="/dashboard/new-bet">Fazer Nova Aposta</Link>
                    </Button>
                </CardContent>
             </Card>
          </div>
          <div className="lg:col-span-2">
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                         <PawPrint />
                        <span>Grupos de Animais</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {animalGroups.map((group) => (
                            <div key={group.group} className="flex flex-col items-center p-2 rounded-md bg-muted/50">
                                <span className="font-bold text-lg">{String(group.group).padStart(2, '0')}</span>
                                <span className="text-sm">{group.animal}</span>
                                <span className="text-xs text-muted-foreground">{group.numbers.join(', ')}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
          </div>
      </div>

      <section>
         <div className="flex items-center justify-between mb-4">
            <h2 className="text-3xl font-bold font-headline text-primary">
                Resultados do Dia
            </h2>
            <span className='text-muted-foreground'>{formattedDate}</span>
        </div>
        <Tabs defaultValue={extractions[0].id} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
                {extractions.map((extraction) => (
                    <TabsTrigger key={extraction.id} value={extraction.id}>{extraction.name}</TabsTrigger>
                ))}
            </TabsList>
            {extractions.map((extraction) => (
                <TabsContent key={extraction.id} value={extraction.id}>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {extraction.contests.map((contest) => {
                            const result = results.find(r => r.contestId === contest.id);
                            return (
                                <Card key={contest.id} className="flex flex-col">
                                    <CardHeader className="flex-row items-center justify-between p-3">
                                        <CardTitle className="text-sm font-bold flex items-center gap-2">
                                            <Clock className="h-4 w-4"/>
                                            {contest.name} - {contest.time}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="flex-1 p-0">
                                    {result ? (
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead className="w-[30px] p-1.5 text-xs h-8">Prêmio</TableHead>
                                                    <TableHead className="p-1.5 text-xs h-8">Número</TableHead>
                                                    <TableHead className="text-right p-1.5 text-xs h-8">Grupo</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {result.prizes.map((prize) => (
                                                    <TableRow key={prize.prize}>
                                                        <TableCell className="p-1.5 text-xs font-medium">{prize.prize}º</TableCell>
                                                        <TableCell className="p-1.5 text-xs font-mono">{prize.number}</TableCell>
                                                        <TableCell className="text-right p-1.5 text-xs">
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
                                </Card>
                            )
                        })}
                    </div>
                </TabsContent>
            ))}
        </Tabs>
      </section>
    </div>
  );
}
