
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
import { Clock, PawPrint, Trophy } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function DashboardPage() {
    const today = new Date();
    const formattedDate = new Intl.DateTimeFormat('pt-BR').format(today);

  return (
    <div className="flex flex-col gap-8">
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
                                    <CardHeader className="flex-row items-center justify-between pb-2">
                                        <CardTitle className="text-base font-bold flex items-center gap-2">
                                            <Clock className="h-4 w-4"/>
                                            {contest.name} - {contest.time}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="flex-1">
                                    {result ? (
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead className="w-[30px] p-2 text-xs">Prêmio</TableHead>
                                                    <TableHead className="p-2 text-xs">Número</TableHead>
                                                    <TableHead className="text-right p-2 text-xs">Grupo</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {result.prizes.map((prize) => (
                                                    <TableRow key={prize.prize}>
                                                        <TableCell className="p-2 text-xs font-medium">{prize.prize}º</TableCell>
                                                        <TableCell className="p-2 text-xs font-mono">{prize.number}</TableCell>
                                                        <TableCell className="text-right p-2 text-xs">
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
                                        <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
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

      <section>
        <h2 className="text-3xl font-bold font-headline text-primary mb-4">
          Grupos de Animais
        </h2>
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[60px] text-xs">Grupo</TableHead>
                  <TableHead className="text-xs">Animal</TableHead>
                  <TableHead className="text-right text-xs">Números</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {animalGroups.map((group) => (
                  <TableRow key={group.group}>
                    <TableCell className="font-medium text-xs py-2 px-3">
                      {String(group.group).padStart(2, '0')}
                    </TableCell>
                    <TableCell className="flex items-center gap-2 text-xs py-2 px-3">
                      <PawPrint className="h-4 w-4 text-primary" />
                      <span className="font-semibold">{group.animal}</span>
                    </TableCell>
                    <TableCell className="text-right text-xs py-2 px-3">
                      <div className="flex gap-1 justify-end">
                        {group.numbers.map((num) => (
                           <Badge variant="secondary" key={num} className="font-mono text-xs p-1">{num}</Badge>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
