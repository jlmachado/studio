

'use client';

import { Suspense, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getAvailableBetTypes, saveBet, getLotteries, getLogo } from '@/lib/data';
import { ArrowLeft, Wallet, Calendar, Clock, XIcon, Loader2, Share2, Printer } from 'lucide-react';
import Link from 'next/link';
import { User, Bet, Contest, Lottery, BetType } from '@/lib/types';
import { updateUserBalance } from '@/lib/auth';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { generateBetSlip } from '@/ai/flows/generate-bet-slip-flow';
import * as toImage from 'html-to-image';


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
  const [lotteries, setLotteries] = useState<Lottery[]>([]);
  const [betTypes, setBetTypes] = useState<BetType[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedContests, setSelectedContests] = useState<Map<string, { lotteryId: string, lotteryName: string, contest: Contest }>>(new Map());
  const [betType, setBetType] = useState('');
  const [prizeRange, setPrizeRange] = useState('');
  
  // State for chip input
  const [numbers, setNumbers] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');

  const [amount, setAmount] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  
  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
        toast({
            title: "Acesso Negado",
            description: "Você precisa estar logado para fazer uma aposta. Redirecionando...",
            variant: "destructive"
        });
        router.push('/login');
        return;
    }
    async function fetchData() {
        setIsLoading(true);
        const [fetchedLotteries, fetchedBetTypes] = await Promise.all([
            getLotteries(),
            getAvailableBetTypes()
        ]);
        setLotteries(fetchedLotteries);
        setBetTypes(fetchedBetTypes);
        setIsLoading(false);
    }
    fetchData();
  }, [router, toast]);

  const handleContestSelection = (checked: boolean, lotteryId: string, lotteryName: string, contest: Contest) => {
    const newSelection = new Map(selectedContests);
    const contestKey = `${lotteryId}-${contest.id}`;

    if (checked) {
        newSelection.set(contestKey, { lotteryId, lotteryName, contest });
    } else {
        newSelection.delete(contestKey);
    }
    setSelectedContests(newSelection);
  };
  
    const validateSingleBetNumber = useCallback((betTypeValue: string, numberValue: string): boolean => {
        const trimmedValue = numberValue.trim();
        if (trimmedValue === '') return false;
        
        const singleNumberRegex = /^\d+$/;
        const betTypeInfo = betTypes.find(bt => bt.value === betTypeValue);
        if (!betTypeInfo) return false;

        const checkGroups = (count: number) => {
            const groups = trimmedValue.split(/[\s,]+/).filter(Boolean);
            return groups.length === count && groups.every(g => singleNumberRegex.test(g) && g.length > 0 && g.length <= 2 && parseInt(g) >= 1 && parseInt(g) <= 25);
        }
        
        const checkDezenas = (count: number) => {
            const dezenas = trimmedValue.split(/[\s,]+/).filter(Boolean);
            return dezenas.length === count && dezenas.every(d => singleNumberRegex.test(d) && d.length === 2);
        }

        switch (betTypeValue) {
            case 'milhar': return singleNumberRegex.test(trimmedValue) && trimmedValue.length === 4;
            case 'milhar_e_centena': return singleNumberRegex.test(trimmedValue) && trimmedValue.length === 4;
            case 'centena': return singleNumberRegex.test(trimmedValue) && trimmedValue.length === 3;
            case 'dezena': return singleNumberRegex.test(trimmedValue) && trimmedValue.length === 2;
            case 'grupo': return singleNumberRegex.test(trimmedValue) && trimmedValue.length > 0 && trimmedValue.length <= 2 && parseInt(trimmedValue) >= 1 && parseInt(trimmedValue) <= 25;
            case 'terno_de_grupo': return checkGroups(3);
            case 'duque_de_grupo': return checkGroups(2);
            case 'passe_seco': return checkGroups(2);
            case 'passe_vai_vem': return checkGroups(2);
            case 'duque_de_dezena': return checkDezenas(2);
            case 'terno_de_dezena': return checkDezenas(3);
            default: return false;
        }
    }, [betTypes]);

    const addNumberChip = useCallback((numberValue: string) => {
        const sanitizedValue = numberValue.trim().replace(/[\s,]+/g, ' ');
         if (validateSingleBetNumber(betType, sanitizedValue)) {
            if (!numbers.includes(sanitizedValue)) {
                setNumbers(prev => [...prev, sanitizedValue]);
            }
            setInputValue('');
        } else {
            const selectedBetTypeInfo = betTypes.find(bt => bt.value === betType);
            toast({
                title: "Formato de Aposta Inválido",
                description: `A aposta "${numberValue}" não é válida para o tipo "${selectedBetTypeInfo?.label}".`,
                variant: "destructive"
            });
        }
    }, [betType, numbers, validateSingleBetNumber, toast, betTypes]);
    
    
    const handleNumberInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setInputValue(value);

        const betTypeInfo = betTypes.find(bt => bt.value === betType);
        if (!betTypeInfo) return;

        // Auto-add for fixed length bets
        const fixedLengthBets = ['milhar', 'milhar_e_centena', 'centena', 'dezena'];
        
        if (fixedLengthBets.includes(betType) && validateSingleBetNumber(betType, value)) {
            addNumberChip(value);
        } else if (betType === 'grupo') {
            const numValue = parseInt(value);
            if (!isNaN(numValue) && numValue >= 1 && numValue <= 25) {
                if (value.length === 2 && numValue >= 10) {
                     if (validateSingleBetNumber(betType, value)){
                          addNumberChip(value);
                     }
                }
            }
        }
    };


    const handleNumberInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if ((e.key === 'Enter' || e.key === ' ') && inputValue.trim() !== '') {
            e.preventDefault();
            addNumberChip(inputValue);
        }
        if (e.key === 'Backspace' && inputValue === '' && numbers.length > 0) {
            e.preventDefault();
            setNumbers(numbers.slice(0, -1));
        }
    };
    
    const removeNumber = (indexToRemove: number) => {
        setNumbers(numbers.filter((_, index) => index !== indexToRemove));
    };

    const handleShare = (imageDataUrl: string) => {
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent('Confira seu comprovante de aposta.')}`;
        window.open(whatsappUrl, '_blank');
        
        const imageWindow = window.open();
        imageWindow?.document.write(`
            <html>
                <head><title>Comprovante de Aposta</title></head>
                <body style="margin:0; display:flex; justify-content:center; align-items:center; background-color:#111;">
                    <img src="${imageDataUrl}" alt="Comprovante de Aposta" style="max-width:100%; height:auto;">
                </body>
            </html>
        `);
        toast({
            title: "Imagem Pronta!",
            description: "Sua imagem de comprovante foi aberta em uma nova aba. Compartilhe no WhatsApp.",
        });
    }

    const handlePrint = async () => {
        if (!user) return;
        const selectedBetTypeInfo = betTypes.find(bt => bt.value === betType);
        if (!selectedBetTypeInfo) return;
        setIsSubmitting(true);
        setIsGenerating(true);
        try {
            const { pouleId } = await saveBet(betsToSave());
            const logoUrl = await getLogo();
            const slipData = {
                pouleId,
                userName: user.name,
                createdAt: new Date().toISOString(),
                contests: Array.from(selectedContests.values()).map(c => `${c.lotteryName} - ${c.contest.name} (${c.contest.time})`),
                bets: numbers.map(num => ({
                    type: selectedBetTypeInfo!.label,
                    prizeRange,
                    number: num,
                    amount: parseFloat(amount)
                })),
                totalAmount,
                logoUrl: logoUrl ?? undefined,
            };
            const { slipHtml } = await generateBetSlip(slipData);

            const printWindow = window.open('', '_blank');
            if (printWindow) {
                printWindow.document.write(slipHtml);
                printWindow.document.close();
                printWindow.focus();
                printWindow.print();
                printWindow.close();
            } else {
                toast({ title: "Erro de Impressão", description: "Não foi possível abrir a janela de impressão. Verifique as permissões de pop-up do seu navegador.", variant: "destructive" });
            }

            const updatedUser = await updateUserBalance(user.id);
            if (updatedUser) {
                sessionStorage.setItem('user', JSON.stringify(updatedUser));
                setUser(updatedUser);
            }
             toast({
              title: "Aposta Realizada com Sucesso!",
              description: `${betsToSave().length} jogo(s) criado(s). Poule: ${pouleId}. Boa sorte!`,
              variant: "default",
            });

        } catch(error) {
            console.error(error);
            toast({ title: "Erro ao Salvar Aposta", description: (error as Error).message, variant: "destructive" });
        } finally {
            setIsSubmitting(false);
            setIsGenerating(false);
            setShowConfirmDialog(false);
        }
    };
    
    const betsToSave = (): Omit<Bet, 'id' | 'createdAt' | 'pouleId' | 'status' | 'commissionAmount'>[] => {
        if (!user) return [];
        const bets: Omit<Bet, 'id' | 'createdAt' | 'pouleId' | 'status' | 'commissionAmount'>[] = [];
        const selectedBetTypeInfo = betTypes.find(bt => bt.value === betType);
        if (!selectedBetTypeInfo) return [];

        const prizeRangeCount = prizeRange.includes('-') ? parseInt(prizeRange.split('-')[1]) : 1;
        const amountPerBet = (parseFloat(amount) || 0) / prizeRangeCount;

        numbers.forEach(numberLine => {
            selectedContests.forEach(({ lotteryId, lotteryName, contest }) => {
                const newBetData = {
                    userId: user.id,
                    lotteryId: lotteryId,
                    lotteryName: lotteryName,
                    contestId: contest.id,
                    contestName: contest.name,
                    contestTime: contest.time,
                    betType: selectedBetTypeInfo!.label,
                    prizeRange,
                    numbers: numberLine.trim().replace(/\s+/g, ','),
                    amount: amountPerBet,
                };
                bets.push(newBetData);
            });
        });
        return bets;
    }


  const handleFinalizeBet = async (action: 'share' | 'none') => {
    setIsSubmitting(true);
    setIsGenerating(action === 'share');

    if (!user) {
        toast({ title: "Erro", description: "Usuário não encontrado.", variant: "destructive" });
        setIsSubmitting(false);
        return;
    }
    
    try {
        const apostaSalva = betsToSave();
        const { pouleId } = await saveBet(apostaSalva);
        
        const updatedUser = await updateUserBalance(user.id);
        if (updatedUser) {
            sessionStorage.setItem('user', JSON.stringify(updatedUser));
            setUser(updatedUser);
        }

        toast({
          title: "Aposta Realizada com Sucesso!",
          description: `${apostaSalva.length} jogo(s) criado(s). Poule: ${pouleId}. Boa sorte!`,
          variant: "default",
        });

        if (action === 'none') {
            router.push('/dashboard/my-bets');
            return;
        }
        
        // Generate slip for print or share
        const logoUrl = await getLogo();
        const selectedBetTypeInfo = betTypes.find(bt => bt.value === betType);
        const slipData = {
            pouleId,
            userName: user.name,
            createdAt: new Date().toISOString(),
            contests: Array.from(selectedContests.values()).map(c => `${c.lotteryName} - ${c.contest.name} (${c.contest.time})`),
            bets: numbers.map(num => ({
                type: selectedBetTypeInfo!.label,
                prizeRange,
                number: num,
                amount: parseFloat(amount)
            })),
            totalAmount,
            logoUrl: logoUrl ?? undefined,
        };
        const { slipHtml } = await generateBetSlip(slipData);
        
        if (action === 'share') {
            const tempNode = document.createElement('div');
            tempNode.innerHTML = slipHtml;
            document.body.appendChild(tempNode);
            const slipElement = tempNode.querySelector('div');
            if (!slipElement) {
                throw new Error("Could not find slip element to render.");
            }
            const dataUrl = await toImage.toPng(slipElement, {
                quality: 1,
                backgroundColor: '#ffffff'
            });
            document.body.removeChild(tempNode);
            handleShare(dataUrl);
        }

        setShowConfirmDialog(false);


    } catch(error) {
        console.error(error);
        toast({ title: "Erro ao Salvar Aposta", description: (error as Error).message, variant: "destructive" });
    } finally {
        setIsSubmitting(false);
        setIsGenerating(false);
    }
  };


  const handleSubmit = async (e: React.FormEvent) => {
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
    
    if (user.role !== 'cambista') {
      const currentBalance = user.balance ?? 0;
      if (currentBalance < totalBetAmount) {
          toast({ title: "Saldo Insuficiente", description: `Seu saldo de R$ ${(currentBalance).toFixed(2)} não é suficiente para a aposta total de R$ ${totalBetAmount.toFixed(2)}.`, variant: "destructive" });
          return;
      }
    }
    // For cambista, balance is not checked here, but within the transaction.
    setShowConfirmDialog(true);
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
                    <AlertTitle>{user.role === 'cambista' ? "Saldo Comissão" : "Seu Saldo Atual"}</AlertTitle>
                    <AlertDescription className="font-bold text-xl text-primary">
                        {(user.balance ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </AlertDescription>
                </Alert>
            )}
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="space-y-2">
                <Label>Concursos</Label>
                <Card className="p-4">
                  {isLoading ? (
                     <div className="flex justify-center items-center py-4">
                         <Loader2 className="h-6 w-6 animate-spin text-primary" />
                     </div>
                  ) : (
                    <Accordion type="multiple" className="w-full">
                          {lotteries.map(lottery => (
                              <AccordionItem value={lottery.id} key={lottery.id}>
                                  <AccordionTrigger className="font-semibold text-base">{lottery.name}</AccordionTrigger>
                                  <AccordionContent>
                                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-2">
                                      {lottery.contests.map(contest => {
                                          const contestKey = `${lottery.id}-${contest.id}`;
                                          const isDisabled = hasTimePassed(contest.time);
                                          return (
                                              <div key={contestKey} className={cn("flex items-center space-x-2", isDisabled && "text-muted-foreground cursor-not-allowed")}>
                                                  <Checkbox 
                                                      id={contestKey}
                                                      onCheckedChange={(checked) => handleContestSelection(Boolean(checked), lottery.id, lottery.name, contest)}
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
                  )}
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
                        <SelectItem key={type.value} value={type.value}>{type.label} ({type.multiplier.toLocaleString('pt-BR')})</SelectItem>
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
                 <p className="text-xs text-muted-foreground">Pressione Enter ou Espaço para adicionar. Para apostas com múltiplos números (ex: terno), separe por espaço.</p>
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

            <Button type="submit" className="w-full font-bold text-lg" disabled={!user || selectedContests.size === 0 || !betType || !prizeRange || numbers.length === 0 || !amount || isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Confirmar Aposta{selectedContests.size > 1 || (numberLinesCount > 1) ? 's' : ''}
            </Button>
          </form>

            <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Aposta Pronta</AlertDialogTitle>
                        <AlertDialogDescription>
                            Sua aposta foi configurada. O que você gostaria de fazer agora?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:gap-2">
                         <Button
                            variant="default"
                            onClick={handlePrint}
                            disabled={isSubmitting || isGenerating}
                            className='w-full'
                        >
                             {(isSubmitting && isGenerating) ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Printer />}
                            Finalizar e Gerar Poule
                        </Button>
                         <Button
                            onClick={() => handleFinalizeBet('share')}
                            disabled={isSubmitting || isGenerating}
                            className='w-full bg-green-600 hover:bg-green-700'
                        >
                            {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Share2 />}
                            {isGenerating ? "Gerando Imagem..." : "Finalizar e Enviar via WhatsApp"}
                        </Button>
                         <AlertDialogCancel
                            onClick={() => handleFinalizeBet('none')}
                            disabled={isSubmitting || isGenerating}
                            className='w-full mt-0'
                        >
                            Apenas Finalizar (Sem Imprimir/Compartilhar)
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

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
 
