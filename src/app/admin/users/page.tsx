
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { User } from '@/lib/types';
import { getUsers } from '@/lib/auth';
import { Users, Trash2, Edit, Shield, User as UserIcon, Wallet, Percent, UserPlus, UserCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    async function fetchUsers() {
      const allUsers = await getUsers();
      // Filter out the 'discharge' role to match the dashboard count
      setUsers(allUsers.filter(user => user.role !== 'discharge'));
    }
    fetchUsers();
  }, []);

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
          <CardTitle>Todos os Usuários</CardTitle>
          <CardDescription>
            Visualize e gerencie os usuários cadastrados no sistema.
          </CardDescription>
        </CardHeader>
        <CardContent>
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
                      <Button variant="destructive" size="sm">
                        <Trash2 className="mr-2 h-3 w-3" />
                        Excluir
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
