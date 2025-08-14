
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
