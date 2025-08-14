
'use client';

import { Suspense, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { betTypes, extractions, saveBet } from '@/lib/data';
import { ArrowLeft, Wallet, Calendar, Clock, XIcon } from 'lucide-react';
import Link from 'next/link';
import { User, Bet, Contest } from '@/lib/types';
import { updateUserBalance } from '@/lib/auth';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';

const prizeRanges = [
    { value: '1', label: '1º' },
    { value: '1-2', label: '1º ao 2º' },
    { value: '1-3', label: '1º ao 3º' },
    { value: '1-4', label: '1º ao 4º' },
    { value: '1-5', label: '1º ao 5º' },
];

// Helper function to check if a contest time has passed for today
const hasTimePassed = (time: string): boolean => {
    const now = new Date();
    const [hours, minutes] = time.split(':').map(Number);
    const contestDate = new Date();
    contestDate.setHours(hours, minutes, 0, 0);
    return now > contestDate;
};


function NewBetForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);

  const [selectedContests, setSelectedContests] = useState<Map<string, {extractionName: string, contest: Contest}>>(new Map());
  const [betType, setBetType] = useState('');
  const [prizeRange, setPrizeRange] = useState('');
  
  // State for chip input
  const [numbers, setNumbers] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');

  const [amount, setAmount] = useState('');
  
  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
        router.push('/login');
    }
  }, [router]);

  const handleContestSelection = (checked: boolean, extractionId: string, extractionName: string, contest: Contest) => {
    const newSelection = new Map(selectedContests);
    const contestKey = `${extractionId}-${contest.id}`;

    if (checked) {
        newSelection.set(contestKey, { extractionName, contest });
    } else {
        newSelection.delete(contestKey);
    }
    setSelectedContests(newSelection);
  };
  
    const validateSingleBetNumber = useCallback((betType: string, numberValue: string): boolean => {
        const trimmedValue = numberValue.trim();
        if (trimmedValue === '') return false;

        const singleNumberRegex = /^\d+$/;
        
        switch (betType) {
            case 'milhar':
            case 'milhar_e_centena':
                return singleNumberRegex.test(trimmedValue) && trimmedValue.length === 4;
            case 'centena':
                return singleNumberRegex.test(trimmedValue) && trimmedValue.length === 3;
            case 'dezena':
                 return singleNumberRegex.test(trimmedValue) && trimmedValue.length === 2;
            case 'grupo':
                return singleNumberRegex.test(trimmedValue) && trimmedValue.length > 0 && trimmedValue.length <= 2 && parseInt(trimmedValue) >= 1 && parseInt(trimmedValue) <= 25;
            case 'terno_de_grupo':
                 const ternoGroups = trimmedValue.split(/[\s,]+/).filter(Boolean);
                 return ternoGroups.length === 3 && ternoGroups.every(g => singleNumberRegex.test(g) && g.length > 0 && g.length <= 2 && parseInt(g) >= 1 && parseInt(g) <= 25);
            case 'duque_de_grupo':
            case 'passe_seco':
            case 'passe_vai_vem':
                const duqueGroups = trimmedValue.split(/[\s,]+/).filter(Boolean);
                return duqueGroups.length === 2 && duqueGroups.every(g => singleNumberRegex.test(g) && g.length > 0 && g.length <= 2 && parseInt(g) >= 1 && parseInt(g) <= 25);
            case 'duque_de_dezena':
                const duqueDezenas = trimmedValue.split(/[\s,]+/).filter(Boolean);
                return duqueDezenas.length === 2 && duqueDezenas.every(g => singleNumberRegex.test(g) && g.length === 2);
            case 'terno_de_dezena':
                const ternoDezenas = trimmedValue.split(/[\s,]+/).filter(Boolean);
                return ternoDezenas.length === 3 && ternoDezenas.every(g => singleNumberRegex.test(g) && g.length === 2);
            default:
                return false; // Unknown bet type
        }
    }, []);
    
     const handleNumberInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setInputValue(value);

        const selectedBetTypeInfo = betTypes.find(bt => bt.value === betType);
        if (!selectedBetTypeInfo) return;

        if (validateSingleBetNumber(betType, value)) {
            if (!numbers.includes(value.trim())) {
                setNumbers([...numbers, value.trim()]);
            }
            setInputValue('');
        }
    }, [betType, numbers, validateSingleBetNumber]);


    const handleNumberInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && inputValue.trim() !== '') {
            e.preventDefault();
            const selectedBetTypeInfo = betTypes.find(bt => bt.value === betType);
            if (!selectedBetTypeInfo) {
                toast({
                    title: "Tipo de Aposta Não Selecionado",
                    description: "Por favor, selecione um tipo de aposta primeiro.",
                    variant: "destructive"
                });
                return;
            }
            
            const sanitizedValue = inputValue.trim().replace(/[\s,]+/g, ' ');

            if (validateSingleBetNumber(betType, sanitizedValue)) {
                if (!numbers.includes(sanitizedValue)) {
                    setNumbers([...numbers, sanitizedValue]);
                }
                setInputValue('');
            } else {
                 toast({
                    title: "Formato de Aposta Inválido",
                    description: `A aposta "${inputValue}" não é válida para o tipo "${selectedBetTypeInfo.label}".`,
                    variant: "destructive"
                });
            }
        }
        if (e.key === 'Backspace' && inputValue === '' && numbers.length > 0) {
            e.preventDefault();
            setNumbers(numbers.slice(0, -1));
        }
    };
    
    const removeNumber = (indexToRemove: number) => {
        setNumbers(numbers.filter((_, index) => index !== indexToRemove));
    };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
        toast({ title: "Erro", description: "Usuário não encontrado.", variant: "destructive" });
        return;
    }
    
    if (selectedContests.size === 0) {
        toast({ title: "Nenhum Concurso", description: "Por favor, selecione pelo menos um concurso.", variant: "destructive" });
        return;
    }

    const betAmountPerLine = parseFloat(amount);
    if (isNaN(betAmountPerLine) || betAmountPerLine <= 0) {
        toast({ title: "Valor Inválido", description: "Por favor, insira um valor de aposta válido por linha.", variant: "destructive" });
        return;
    }
    
    if (numbers.length === 0) {
        toast({ title: "Números Inválidos", description: "Por favor, adicione pelo menos um número ou grupo.", variant: "destructive" });
        return;
    }

    const selectedBetTypeInfo = betTypes.find(bt => bt.value === betType);
    if (!selectedBetTypeInfo || !prizeRange) {
        toast({ title: "Campos Incompletos", description: "Por favor, preencha todos os detalhes da aposta.", variant: "destructive" });
        return;
    }
    
    for (const line of numbers) {
        if (!validateSingleBetNumber(betType, line)) {
            toast({
                title: "Formato de Aposta Inválido",
                description: `A aposta "${line}" não é válida para o tipo "${selectedBetTypeInfo.label}". Por favor, remova-a.`,
                variant: "destructive"
            });
            return;
        }
    }

    const prizeRangeCount = prizeRange.includes('-') ? parseInt(prizeRange.split('-')[1]) : 1;
    const amountPerBet = betAmountPerLine / prizeRangeCount;

    const totalBetAmount = amountPerBet * numbers.length * selectedContests.size;
    const currentBalance = user.balance ?? 0;

    if (currentBalance < totalBetAmount) {
        toast({ title: "Saldo Insuficiente", description: `Seu saldo de R$ ${(currentBalance).toFixed(2)} não é suficiente para a aposta total de R$ ${totalBetAmount.toFixed(2)}.`, variant: "destructive" });
        return;
    }
    
    try {
        const betsToSave: Omit<Bet, 'id' | 'createdAt' | 'pouleId' | 'status'>[] = [];

        numbers.forEach(numberLine => {
            selectedContests.forEach(({ extractionName, contest }) => {
                const newBetData: Omit<Bet, 'id' | 'createdAt' | 'pouleId' | 'status'> = {
                    userId: user.id,
                    extractionId: contest.id.split('-')[1], // a bit hacky, assumes format
                    extractionName: extractionName,
                    contestId: contest.id,
                    contestName: contest.name,
                    contestTime: contest.time,
                    betType: selectedBetTypeInfo.label,
                    prizeRange,
                    numbers: numberLine.trim().replace(/\s+/g, ','),
                    amount: amountPerBet,
                };
                betsToSave.push(newBetData);
            });
        });
        
        const { pouleId } = saveBet(betsToSave);
        
        const newBalance = currentBalance - totalBetAmount;
        const updatedUser = updateUserBalance(user.id, newBalance);
        if (updatedUser) {
          sessionStorage.setItem('user', JSON.stringify(updatedUser));
          setUser(updatedUser);
        }


        toast({
          title: "Aposta Realizada com Sucesso!",
          description: `${betsToSave.length} jogo(s) criado(s). Poule: ${pouleId}. Boa sorte!`,
          variant: "default",
        });
        
        router.push('/dashboard/my-bets');

    } catch(error) {
        console.error(error);
        toast({ title: "Erro ao Salvar Aposta", description: "Ocorreu um erro. Tente novamente.", variant: "destructive" });
    }
  };
  
  const numberLinesCount = numbers.length;
  const prizeRangeCount = prizeRange.includes('-') ? parseInt(prizeRange.split('-')[1]) : 1;
  const amountPerBet = (parseFloat(amount) || 0) / prizeRangeCount;
  const totalAmount = amountPerBet * (numberLinesCount || 0) * selectedContests.size;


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
            Selecione os concursos, preencha os detalhes e o valor da sua aposta.
          </CardDescription>
        </CardHeader>
        <CardContent>
            {user && (
                 <Alert className="mb-6 bg-card/50">
                    <Wallet className="h-4 w-4" />
                    <AlertTitle>Seu Saldo Atual</AlertTitle>
                    <AlertDescription className="font-bold text-xl text-primary">
                        {(user.balance ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </AlertDescription>
                </Alert>
            )}
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="space-y-2">
                <Label>Concursos</Label>
                <Card className="p-4">
                   <Accordion type="multiple" className="w-full">
                        {extractions.map(extraction => (
                            <AccordionItem value={extraction.id} key={extraction.id}>
                                <AccordionTrigger className="font-semibold text-base">{extraction.name}</AccordionTrigger>
                                <AccordionContent>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-2">
                                    {extraction.contests.map(contest => {
                                        const contestKey = `${extraction.id}-${contest.id}`;
                                        const isDisabled = hasTimePassed(contest.time);
                                        return (
                                            <div key={contestKey} className={cn("flex items-center space-x-2", isDisabled && "text-muted-foreground cursor-not-allowed")}>
                                                <Checkbox 
                                                    id={contestKey}
                                                    onCheckedChange={(checked) => handleContestSelection(Boolean(checked), extraction.id, extraction.name, contest)}
                                                    disabled={isDisabled}
                                                />
                                                <label
                                                    htmlFor={contestKey}
                                                    className={cn("text-sm font-medium leading-none", isDisabled ? "cursor-not-allowed" : "cursor-pointer")}
                                                >
                                                    {contest.name} ({contest.time})
                                                </label>
                                            </div>
                                        )
                                    })}
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </Card>
                <p className="text-xs text-muted-foreground">Selecione um ou mais concursos. Horários que já passaram estão desabilitados.</p>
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
                <div className="flex flex-col gap-2">
                     <div className="flex flex-wrap gap-2 p-2 border rounded-md min-h-[40px] bg-background items-center">
                        {numbers.map((num, index) => (
                            <div key={index} className="flex items-center gap-1 bg-primary/20 text-primary-foreground font-mono text-sm rounded-md pl-2 pr-1 py-0.5">
                                <span>{num}</span>
                                <button type="button" onClick={() => removeNumber(index)} className="rounded-full hover:bg-primary/50">
                                    <XIcon className="h-3 w-3" />
                                </button>
                            </div>
                        ))}
                        <Input 
                            id="numbers"
                            type="text"
                            placeholder={betType ? "Digite a aposta..." : "Selecione um tipo de aposta"}
                            value={inputValue}
                            onChange={handleNumberInputChange}
                            onKeyDown={handleNumberInputKeyDown}
                            disabled={!betType}
                            className="flex-1 bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 p-0 h-auto"
                        />
                    </div>
                </div>
                 <p className="text-xs text-muted-foreground">O número será adicionado automaticamente. Para apostas com múltiplos números (ex: terno), separe por espaço.</p>
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="amount">Valor da Aposta (R$)</Label>
                <input id="amount" type="number" placeholder="1,00" step="0.01" min="0.01" value={amount} onChange={e => setAmount(e.target.value)} required 
                 className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                />
                 {prizeRangeCount > 1 && <p className="text-xs text-muted-foreground">O valor será dividido entre os {prizeRangeCount} prêmios selecionados (R$ {amountPerBet.toFixed(2)} por prêmio).</p>}
            </div>

            {selectedContests.size > 0 && amount && (
                <Alert className='border-primary/50 text-primary'>
                    <Wallet className="h-4 w-4 text-primary" />
                    <AlertTitle className="text-primary">Resumo da Aposta</AlertTitle>
                    <AlertDescription className="font-bold text-lg">
                       {numberLinesCount > 0 ? `${numberLinesCount} jogo(s) x ` : ''}
                       {selectedContests.size} concurso(s) x R$ {amountPerBet.toFixed(2)} = Total R$ {totalAmount.toFixed(2)}
                    </AlertDescription>
                </Alert>
            )}

            <Button type="submit" className="w-full font-bold text-lg" disabled={!user || selectedContests.size === 0 || !betType || !prizeRange || numbers.length === 0 || !amount}>
                Confirmar Aposta{selectedContests.size > 1 || (numberLinesCount > 1) ? 's' : ''}
            </Button>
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

    