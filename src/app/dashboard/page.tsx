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
import { contests, animalGroups } from '@/lib/data';
import { Clock, PawPrint } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      <section>
        <h1 className="text-3xl font-bold font-headline text-primary mb-4">
          Próximos Concursos
        </h1>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {contests.map((contest) => (
            <Card
              key={contest.id}
              className="flex flex-col justify-between transition-all duration-300 hover:shadow-lg hover:border-primary"
            >
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <Clock className="text-primary" />
                  {contest.name}
                </CardTitle>
                <CardDescription>Sorteio às {contest.time}</CardDescription>
              </CardHeader>
              <CardFooter>
                <Link
                  href={`/dashboard/new-bet?contest=${contest.id}`}
                  className="w-full"
                >
                  <Button className="w-full font-bold">Apostar</Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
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
                  <TableHead className="w-[100px]">Grupo</TableHead>
                  <TableHead>Animal</TableHead>
                  <TableHead className="text-right">Números</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {animalGroups.map((group) => (
                  <TableRow key={group.group}>
                    <TableCell className="font-medium text-lg">
                      {String(group.group).padStart(2, '0')}
                    </TableCell>
                    <TableCell className="flex items-center gap-3">
                      <PawPrint className="h-5 w-5 text-primary" />
                      <span className="font-semibold text-lg">{group.animal}</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        {group.numbers.map((num) => (
                           <Badge variant="secondary" key={num} className="text-md font-mono">{num}</Badge>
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
