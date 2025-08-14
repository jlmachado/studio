
'use client';

import { Suspense, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { extractions, betTypes } from '@/lib/data';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const prizeRanges = [
    { value: '1', label: '1º' },
    { value: '1-2', label: '1º ao 2º' },
    { value: '1-3', label: '1º ao 3º' },
    { value: '1-4', label: '1º ao 4º' },
    { value: '1-5', label: '1º ao 5º' },
];

function NewBetForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [selectedExtraction, setSelectedExtraction] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const handleExtractionChange = (value: string) => {
    setSelectedExtraction(value);
    setSelectedTime(null); // Reset time when extraction changes
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExtraction || !selectedTime) {
        toast({
            title: "Seleção Incompleta",
            description: "Por favor, selecione a extração e o horário.",
            variant: "destructive"
        });
        return;
    }
    toast({
      title: "Aposta Realizada com Sucesso!",
      description: "Sua aposta foi registrada. Boa sorte!",
      variant: "default",
    });
    router.push('/dashboard');
  };
  
  const currentExtraction = extractions.find(e => e.id === selectedExtraction);
  const selectedContest = currentExtraction?.contests.find(c => c.id === selectedTime);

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
            {selectedContest && currentExtraction
              ? `Você está apostando no concurso ${currentExtraction.name} - ${selectedContest.name} às ${selectedContest.time}.`
              : "Selecione os detalhes da sua aposta abaixo."
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="extraction">Extração</Label>
                <Select onValueChange={handleExtractionChange} required>
                  <SelectTrigger id="extraction">
                    <SelectValue placeholder="Selecione a extração" />
                  </SelectTrigger>
                  <SelectContent>
                    {extractions.map(ext => (
                      <SelectItem key={ext.id} value={ext.id}>{ext.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="contest-time">Horário</Label>
                <Select onValueChange={setSelectedTime} value={selectedTime || ''} disabled={!selectedExtraction} required>
                  <SelectTrigger id="contest-time">
                    <SelectValue placeholder="Selecione o horário" />
                  </SelectTrigger>
                  <SelectContent>
                    {currentExtraction?.contests.map(contest => (
                      <SelectItem key={contest.id} value={contest.id}>{`${contest.name} (${contest.time})`}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                <Label htmlFor="bet-type">Tipo de Aposta</Label>
                <Select required>
                    <SelectTrigger id="bet-type">
                    <SelectValue placeholder="Selecione um tipo" />
                    </SelectTrigger>
                    <SelectContent>
                    {betTypes.map(type => (
                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                    ))}
                    </SelectContent>
                </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="prize-range">Prêmio</Label>
                    <Select required>
                        <SelectTrigger id="prize-range">
                        <SelectValue placeholder="Selecione o prêmio" />
                        </SelectTrigger>
                        <SelectContent>
                        {prizeRanges.map(range => (
                            <SelectItem key={range.value} value={range.value}>{range.label}</SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                </div>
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
