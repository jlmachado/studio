'use client';

import { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { contests, betTypes } from '@/lib/data';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

function NewBetForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  
  const contestId = searchParams.get('contest');
  const selectedContest = contests.find(c => c.id === contestId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Aposta Realizada com Sucesso!",
      description: "Sua aposta foi registrada. Boa sorte!",
      variant: "default",
    });
    router.push('/dashboard');
  };

  return (
    <div className="flex flex-col gap-8">
        <div className="flex items-center gap-4">
            <Button asChild variant="outline" size="icon">
                <Link href="/dashboard"><ArrowLeft/></Link>
            </Button>
            <h1 className="text-3xl font-bold font-headline text-primary">Fazer Nova Aposta</h1>
        </div>

      <Card className="max-w-2xl mx-auto w-full">
        <CardHeader>
          <CardTitle>Configuração da Aposta</CardTitle>
          <CardDescription>
            {selectedContest 
              ? `Você está apostando no concurso ${selectedContest.name} às ${selectedContest.time}.`
              : "Selecione os detalhes da sua aposta abaixo."
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="bet-type">Tipo de Aposta</Label>
              <Select required>
                <SelectTrigger id="bet-type">
                  <SelectValue placeholder="Selecione um tipo de aposta" />
                </SelectTrigger>
                <SelectContent>
                  {betTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="numbers">Números / Grupos</Label>
              <Input id="numbers" placeholder="ex: 1234 ou 05, 12" required />
              <p className="text-xs text-muted-foreground">Insira os números de acordo com o tipo de aposta.</p>
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="amount">Valor (R$)</Label>
                <Input id="amount" type="number" placeholder="1,00" step="0.01" min="0.01" required />
            </div>

            <Button type="submit" className="w-full font-bold text-lg">Confirmar Aposta</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function NewBetPage() {
    return (
        <Suspense fallback={<div>Carregando...</div>}>
            <NewBetForm />
        </Suspense>
    )
}
