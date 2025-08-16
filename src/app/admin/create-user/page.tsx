
'use client';

import { Suspense, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, UserPlus, Percent, Loader2, Wallet, KeyRound } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { signup, getUserById, updateUser } from '@/lib/auth';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User } from '@/lib/types';


function CreateUserForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userId = searchParams.get('id');

  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cashClosingPassword, setCashClosingPassword] = useState('');
  const [role, setRole] = useState<User['role']>('user');
  const [commission, setCommission] = useState<number | string>('');
  const [balance, setBalance] = useState<number | string>('');

  useEffect(() => {
    async function fetchUser() {
      if (userId) {
        setIsEditing(true);
        setIsLoading(true);
        try {
          const user = await getUserById(userId);
          if (user) {
            setName(user.name);
            setEmail(user.email);
            setRole(user.role);
            setBalance(user.balance);
            if (user.role === 'cambista') {
              setCommission(user.commission || '');
            }
          }
        } catch (error) {
            console.error("Failed to fetch user", error);
            toast({
                title: "Erro ao buscar usuário",
                variant: "destructive"
            });
        } finally {
            setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    }
    fetchUser();
  }, [userId, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (isEditing) {
        // Update user
        const dataToUpdate: Partial<User> = {
            name,
            email,
            role,
            balance: Number(balance),
            ...(password && { password }),
            ...(role === 'cambista' && { 
                commission: Number(commission),
                ...(cashClosingPassword && { cashClosingPassword }),
            }),
        };
        await updateUser(userId!, dataToUpdate);
        toast({
          title: "Usuário Atualizado!",
          description: `O usuário ${name} foi atualizado com sucesso.`
        });

      } else {
        // Create user
        if (!password) {
            toast({ title: "Senha é obrigatória", description: "Por favor, defina uma senha para o novo usuário.", variant: "destructive"});
            setIsSaving(false);
            return;
        }
        if (role === 'cambista' && !cashClosingPassword) {
            toast({ title: "Senha de Caixa é obrigatória", description: "Por favor, defina uma senha de fechamento de caixa para o cambista.", variant: "destructive"});
            setIsSaving(false);
            return;
        }
        await signup(name, email, password, role, Number(commission), cashClosingPassword);
        toast({
          title: "Usuário Criado!",
          description: `O usuário ${name} foi criado com sucesso.`
        });
      }
      router.push('/admin/users');
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message || "Ocorreu um erro ao salvar o usuário.",
        variant: "destructive"
      });
      setIsSaving(false);
    }
  };
  
  const pageTitle = isEditing ? "Editar Usuário" : "Criar Novo Usuário";
  const buttonText = isEditing ? "Salvar Alterações" : "Criar Usuário";

  if (isLoading) {
    return <div>Carregando usuário...</div>;
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <Button asChild variant="outline" size="icon">
          <Link href="/admin/users"><ArrowLeft /></Link>
        </Button>
        <h1 className="text-3xl font-bold font-headline text-primary flex items-center gap-2">
            <UserPlus />
            {pageTitle}
        </h1>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle>Informações do Usuário</CardTitle>
            <CardDescription>
              Preencha os detalhes abaixo para criar ou editar um usuário.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome Completo</Label>
                  <Input
                    id="name"
                    placeholder="Ex: João da Silva"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Ex: joao@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
            </div>
            
             <div className="space-y-2">
                <Label htmlFor="password">Senha de Acesso</Label>
                <Input
                    id="password"
                    type="password"
                    placeholder={isEditing ? 'Deixe em branco para não alterar' : '********'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required={!isEditing}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="role">Função</Label>
                    <Select onValueChange={(value: User['role']) => setRole(value)} value={role} required>
                        <SelectTrigger id="role">
                            <SelectValue placeholder="Selecione uma função" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="user">Usuário</SelectItem>
                            <SelectItem value="cambista">Cambista</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="discharge">Descarga</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                 {isEditing && (
                    <div className="space-y-2">
                        <Label htmlFor="balance">Saldo (R$)</Label>
                         <div className="relative">
                            <Input
                                id="balance"
                                type="number"
                                placeholder="Ex: 100.50"
                                value={balance}
                                onChange={(e) => setBalance(e.target.value)}
                                className="pl-8"
                                required
                            />
                            <Wallet className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        </div>
                    </div>
                )}
            </div>
            
            {role === 'cambista' && (
                 <Card className="p-4 bg-muted/30 space-y-4">
                    <h3 className="font-semibold text-foreground">Configurações de Cambista</h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="commission">Comissão (%)</Label>
                            <div className="relative">
                                <Input
                                    id="commission"
                                    type="number"
                                    placeholder="Ex: 10"
                                    value={commission}
                                    onChange={(e) => setCommission(e.target.value)}
                                    className="pl-8"
                                    required
                                />
                                <Percent className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="cashClosingPassword">Senha para Fechamento de Caixa</Label>
                             <div className="relative">
                                <Input
                                    id="cashClosingPassword"
                                    type="password"
                                    placeholder={isEditing ? 'Deixe em branco para não alterar' : '********'}
                                    value={cashClosingPassword}
                                    onChange={(e) => setCashClosingPassword(e.target.value)}
                                    className="pl-8"
                                    required={!isEditing}
                                />
                                 <KeyRound className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            </div>
                        </div>
                    </div>
                 </Card>
            )}

             <Button type="submit" className="w-full font-bold text-lg" disabled={isSaving}>
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4"/>}
                {buttonText}
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}

export default function CreateUserPage() {
    return (
        <Suspense fallback={<div>Carregando...</div>}>
            <CreateUserForm />
        </Suspense>
    )
}
