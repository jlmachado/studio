
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getLotteries, addResult, findGroup } from '@/lib/data';
import { Trophy, PlusCircle, Trash2, Loader2 } from 'lucide-react';
import { Contest, Result, Lottery } from '@/lib/types';


export default function ResultsPage() {
  const { toast } = useToast();
  const [lotteries, setLotteries] = useState<Lottery[]>([]);
  const [selectedLottery, setSelectedLottery] = useState<string>('');
  const [selectedContest, setSelectedContest] = useState<string>('');
  const [availableContests, setAvailableContests] = useState<Contest[]>([]);
  const [prizes, setPrizes] = useState<string[]>(Array(5).fill(''));
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoadingLotteries, setIsLoadingLotteries] = useState(true);
  const [resultDate, setResultDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    async function fetchData() {
        setIsLoadingLotteries(true);
        const fetchedLotteries = await getLotteries();
        setLotteries(fetchedLotteries);
        setIsLoadingLotteries(false);
    }
    fetchData();
  }, []);

  const handleLotteryChange = (lotteryId: string) => {
    setSelectedLottery(lotteryId);
    const lottery = lotteries.find(e => e.id === lotteryId);
    setAvailableContests(lottery ? lottery.contests : []);
    setSelectedContest('');
    setPrizes(Array(5).fill(''));
  };
  
  const handlePrizeChange = (index: number, value: string) => {
    const newPrizes = [...prizes];
    // Allow only numbers and limit length
    newPrizes[index] = value.replace(/[^0-9]/g, '').slice(0, 4);
    setPrizes(newPrizes);
  };
  
  const addPrizeField = () => {
      setPrizes([...prizes, '']);
  }
  
  const removePrizeField = (index: number) => {
      if (prizes.length > 1) {
        setPrizes(prizes.filter((_, i) => i !== index));
      }
  }


  const handleProcessResults = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    // Validate inputs
     if (!selectedLottery || !selectedContest || prizes.some(p => p.length !== 4)) {
        toast({
            title: "Dados Incompletos",
            description: "Selecione uma loteria, um concurso e preencha todos os prêmios com 4 dígitos.",
            variant: "destructive"
        });
        setIsProcessing(false);
        return;
    }
    
    // In a real app, this would be a more robust server action.
    try {
        const newResult: Omit<Result, 'id'> = {
            lotteryId: selectedLottery,
            contestId: selectedContest,
            date: resultDate,
            prizes: prizes.map((num, index) => ({
                prize: index + 1,
                number: num,
                ...findGroup(num)
            }))
        };
        
        await addResult(newResult);

        // Simulate processing delay
        setTimeout(() => {
            toast({
                title: "Resultados Processados!",
                description: "Os prêmios foram calculados e os saldos dos ganhadores (se houver) atualizados."
            });
            setIsProcessing(false);
            // Reset form
            setSelectedLottery('');
            setSelectedContest('');
            setAvailableContests([]);
            setPrizes(Array(5).fill(''));
        }, 1500);

    } catch (error) {
        console.error(error);
        toast({
            title: "Erro ao processar",
            description: "Ocorreu um erro ao salvar os resultados.",
            variant: "destructive"
        });
        setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
       <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-bold font-headline text-primary flex items-center gap-2">
                <Trophy />
                Resultados e Premiação
            </h1>
            <p className="text-muted-foreground">
                Cadastre os resultados dos sorteios para processar os ganhadores automaticamente.
            </p>
        </div>

      <form onSubmit={handleProcessResults}>
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle>Cadastrar Novo Resultado</CardTitle>
            <CardDescription>
              Selecione a loteria, o concurso e insira os números sorteados para cada prêmio.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
             <div className="space-y-2">
              <Label htmlFor="resultDate">Data do Resultado</Label>
              <Input
                id="resultDate"
                type="date"
                value={resultDate}
                onChange={(e) => setResultDate(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <Label htmlFor="lottery">Loteria</Label>
                    <Select onValueChange={handleLotteryChange} value={selectedLottery} required disabled={isLoadingLotteries}>
                        <SelectTrigger id="lottery">
                            <SelectValue placeholder={isLoadingLotteries ? "Carregando..." : "Selecione a loteria"} />
                        </SelectTrigger>
                        <SelectContent>
                        {lotteries.map(ext => (
                            <SelectItem key={ext.id} value={ext.id}>{ext.name}</SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                 </div>
                 <div className="space-y-2">
                    <Label htmlFor="contest">Concurso</Label>
                    <Select onValueChange={setSelectedContest} value={selectedContest} disabled={!selectedLottery} required>
                        <SelectTrigger id="contest">
                            <SelectValue placeholder="Selecione o concurso" />
                        </SelectTrigger>
                        <SelectContent>
                        {availableContests.map(con => (
                            <SelectItem key={con.id} value={con.id}>{con.name} ({con.time})</SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                 </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Prêmios Sorteados</h3>
              <div className='grid grid-cols-1 gap-4'>
                {prizes.map((prize, index) => (
                    <div key={index} className="flex items-center gap-4">
                        <Label htmlFor={`prize-${index}`} className="w-20 text-right">
                           {index + 1}º Prêmio
                        </Label>
                        <Input
                        id={`prize-${index}`}
                        placeholder="0000"
                        maxLength={4}
                        value={prize}
                        onChange={(e) => handlePrizeChange(index, e.target.value)}
                        required
                        className="font-mono text-lg tracking-widest"
                        />
                        <Button type="button" variant="ghost" size="icon" onClick={() => removePrizeField(index)} disabled={prizes.length <= 5}>
                            <Trash2 className="h-4 w-4"/>
                        </Button>
                    </div>
                ))}
              </div>
               {/* <Button type="button" variant="outline" size="sm" onClick={addPrizeField} className='mt-2'>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Adicionar Prêmio
                </Button> */}
            </div>

             <Button type="submit" className="w-full font-bold text-lg" disabled={isProcessing}>
                {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trophy className="mr-2 h-4 w-4"/>}
                {isProcessing ? 'Processando...' : 'Processar Ganhadores'}
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
