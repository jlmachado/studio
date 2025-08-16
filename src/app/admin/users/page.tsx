
'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { User } from '@/lib/types';
import { getUsers, deleteUser } from '@/lib/auth';
import { Users, Trash2, Edit, Shield, User as UserIcon, Wallet, Percent, UserPlus, UserCheck, Loader2 } from 'lucide-react';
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
        // When no filter is applied, still hide the discharge user from the main list for safety.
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
  
  const cardTitle = filterRole ? `Usuários: ${filterRole === 'user' ? 'Clientes' : 'Cambistas'}` : 'Todos os Usuários';
  const cardDescription = filterRole ? `Visualizando apenas ${filterRole === 'user' ? 'clientes (usuários e admins)' : 'cambistas'}` : "Visualize e gerencie os usuários cadastrados no sistema.";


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
