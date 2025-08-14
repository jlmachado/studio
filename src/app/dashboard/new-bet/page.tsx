
'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { extractions, betTypes, saveBet } from '@/lib/data';
import { ArrowLeft, Wallet } from 'lucide-react';
import Link from 'next/link';
import { User, Bet } from '@/lib/types';
import { updateUserBalance } from '@/lib/auth';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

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
  const [user, setUser] = useState<User | null>(null);

  const [selectedExtraction, setSelectedExtraction] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [betType, setBetType] = useState('');
  const [prizeRange, setPrizeRange] = useState('');
  const [numbers, setNumbers] = useState('');
  const [amount, setAmount] = useState('');
  
  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
        // Redirect to login if no user is found
        router.push('/login');
    }
  }, [router]);


  const handleExtractionChange = (value: string) => {
    setSelectedExtraction(value);
    setSelectedTime(''); // Reset time when extraction changes
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
        toast({ title: "Erro", description: "Usuário não encontrado.", variant: "destructive" });
        return;
    }

    const betAmount = parseFloat(amount);
    if (isNaN(betAmount) || betAmount <= 0) {
        toast({ title: "Valor Inválido", description: "Por favor, insira um valor de aposta válido.", variant: "destructive" });
        return;
    }

    if (user.balance < betAmount) {
        toast({ title: "Saldo Insuficiente", description: "Você não tem saldo suficiente para esta aposta.", variant: "destructive" });
        return;
    }
    
    const currentExtraction = extractions.find(e => e.id === selectedExtraction);
    const selectedContest = currentExtraction?.contests.find(c => c.id === selectedTime);
    const selectedBetType = betTypes.find(bt => bt.value === betType);
    
    if (!currentExtraction || !selectedContest || !selectedBetType || !prizeRange || !numbers) {
        toast({ title: "Campos Incompletos", description: "Por favor, preencha todos os campos da aposta.", variant: "destructive" });
        return;
    }

    try {
        const newBetData: Omit<Bet, 'id' | 'createdAt'> = {
            userId: user.id,
            extractionId: currentExtraction.id,
            extractionName: currentExtraction.name,
            contestId: selectedContest.id,
            contestName: selectedContest.name,
            contestTime: selectedContest.time,
            betType: selectedBetType.label,
            prizeRange,
            numbers,
            amount: betAmount,
        };

        const savedBet = saveBet(newBetData);
        
        const newBalance = user.balance - betAmount;
        const updatedUser = updateUserBalance(user.id, newBalance);
        sessionStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);

        toast({
          title: "Aposta Realizada com Sucesso!",
          description: `Poule: ${savedBet.id}. Boa sorte!`,
          variant: "default",
        });
        
        // Reset form
        setSelectedExtraction('');
        setSelectedTime('');
        setBetType('');
        setPrizeRange('');
        setNumbers('');
        setAmount('');

        router.push('/dashboard/my-bets');

    } catch(error) {
        console.error(error);
        toast({ title: "Erro ao Salvar Aposta", description: "Ocorreu um erro. Tente novamente.", variant: "destructive" });
    }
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
            {user && (
                 <Alert className="mb-6 bg-card/50">
                    <Wallet className="h-4 w-4" />
                    <AlertTitle>Seu Saldo Atual</AlertTitle>
                    <AlertDescription className="font-bold text-xl text-primary">
                        {user.balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </AlertDescription>
                </Alert>
            )}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="extraction">Extração</Label>
                <Select onValueChange={handleExtractionChange} value={selectedExtraction} required>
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
                <Select onValueChange={setSelectedTime} value={selectedTime} disabled={!selectedExtraction} required>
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
                <Select onValueChange={setBetType} value={betType} required>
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
                    <Select onValueChange={setPrizeRange} value={prizeRange} required>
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
              <Input id="numbers" placeholder="ex: 1234 ou 05, 12" value={numbers} onChange={e => setNumbers(e.target.value)} required />
              <p className="text-xs text-muted-foreground">Insira os números de acordo com o tipo de aposta.</p>
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="amount">Valor (R$)</Label>
                <Input id="amount" type="number" placeholder="1,00" step="0.01" min="0.01" value={amount} onChange={e => setAmount(e.target.value)} required />
            </div>

            <Button type="submit" className="w-full font-bold text-lg" disabled={!user}>Confirmar Aposta</Button>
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
