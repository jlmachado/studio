
'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getLotteries, deleteLottery } from '@/lib/data';
import { ListTodo, PlusCircle, Edit, Trash2, Clock, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Lottery } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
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

export default function LotteriesPage() {
    const [lotteries, setLotteries] = useState<Lottery[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { toast } = useToast();

    const fetchAndSetLotteries = async () => {
        setIsLoading(true);
        const data = await getLotteries();
        setLotteries(data);
        setIsLoading(false);
    }

    useEffect(() => {
        fetchAndSetLotteries();
    }, []);

    const handleDelete = async (id: string, name: string) => {
        try {
            await deleteLottery(id);
            toast({
                title: "Loteria Excluída",
                description: `A loteria "${name}" foi removida do sistema.`
            });
            await fetchAndSetLotteries(); // Refresh the list
        } catch (error) {
            console.error(error);
            toast({
                title: "Erro ao Excluir",
                description: (error as Error).message,
                variant: "destructive"
            });
        }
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
                {lotteries.map((lottery) => (
                    <TableRow key={lottery.id}>
                    <TableCell className="font-semibold">{lottery.name}</TableCell>
                    <TableCell>
                        <div className="flex flex-wrap gap-1">
                            {lottery.contests.map(c => (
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
                                <Link href={`/admin/create-lottery?id=${lottery.id}`}>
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
                                        Tem certeza que deseja excluir a loteria "{lottery.name}"? Esta ação não pode ser desfeita e removerá permanentemente a loteria e seus concursos.
                                    </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDelete(lottery.id, lottery.name)}>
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
    </div>
  );
}
