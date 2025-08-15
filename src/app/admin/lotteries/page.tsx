
'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getExtractions } from '@/lib/data';
import { ListTodo, PlusCircle, Edit, Trash2, Clock, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Extraction } from '@/lib/types';

export default function LotteriesPage() {
    const [extractions, setExtractions] = useState<Extraction[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            setIsLoading(true);
            const data = await getExtractions();
            setExtractions(data);
            setIsLoading(false);
        }
        fetchData();
    }, []);

    const handleDelete = (id: string) => {
        // In a real app, you would call an API to delete the lottery.
        alert(`Loteria com ID ${id} seria deletada.`);
    }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold font-headline text-primary flex items-center gap-2">
            <ListTodo />
            Gerenciar Loterias
        </h1>
        <Button asChild>
          <Link href="/admin/create-lottery">
            <PlusCircle className="mr-2 h-4 w-4" />
            Criar Nova Loteria
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Loterias Existentes</CardTitle>
          <CardDescription>
            Visualize, edite ou remova as loterias cadastradas no sistema.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
             <div className="flex justify-center items-center py-8">
                 <Loader2 className="h-8 w-8 animate-spin text-primary" />
             </div>
          ) : (
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Nome da Loteria</TableHead>
                    <TableHead>Concursos</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {extractions.map((extraction) => (
                    <TableRow key={extraction.id}>
                    <TableCell className="font-semibold">{extraction.name}</TableCell>
                    <TableCell>
                        <div className="flex flex-wrap gap-1">
                            {extraction.contests.map(c => (
                                <div key={c.id} className="flex items-center gap-1 text-xs bg-muted text-muted-foreground p-1 rounded-md">
                                    <Clock className="h-3 w-3" />
                                    <span>{c.name} ({c.time})</span>
                                </div>
                            ))}
                        </div>
                    </TableCell>
                    <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                        <Button asChild variant="outline" size="sm">
                            <Link href={`/admin/create-lottery?id=${extraction.id}`}>
                            <Edit className="mr-2 h-3 w-3" />
                            Editar
                            </Link>
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(extraction.id)}>
                            <Trash2 className="mr-2 h-3 w-3" />
                            Excluir
                        </Button>
                        </div>
                    </TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
