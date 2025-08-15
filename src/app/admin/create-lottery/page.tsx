
'use client';

import { Suspense, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, PlusCircle, Trash2, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { getLotteryById, createLottery, updateLottery, getAvailableBetTypes } from '@/lib/data';
import { Lottery, BetType, Contest as ContestType } from '@/lib/types';
import { generateId } from '@/lib/utils';

function CreateLotteryForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const lotteryId = searchParams.get('id');

  const { toast } = useToast();
  const [lottery, setLottery] = useState<Partial<Lottery>>({
    name: '',
    contests: [{ name: '', time: '' }],
    betTypes: []
  });
  const [allBetTypes, setAllBetTypes] = useState<BetType[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    async function fetchData() {
        setIsLoading(true);
        const fetchedBetTypes = await getAvailableBetTypes();
        setAllBetTypes(fetchedBetTypes);

        if (lotteryId) {
            setIsEditing(true);
            const existingLottery = await getLotteryById(lotteryId);
            if (existingLottery) {
                setLottery(existingLottery);
            }
        } else {
            // Default for new lottery
            setLottery({
                name: '',
                contests: [{ id: generateId(), name: '', time: '' }],
                betTypes: fetchedBetTypes.map(bt => ({...bt})) // Default with all bet types
            })
        }
        setIsLoading(false);
    }
    fetchData();
  }, [lotteryId]);

  const handleAddContest = () => {
    setLottery(prev => ({
        ...prev,
        contests: [...(prev.contests || []), { id: generateId(), name: '', time: '' }]
    }));
  };

  const handleRemoveContest = (index: number) => {
    setLottery(prev => ({
        ...prev,
        contests: prev.contests?.filter((_, i) => i !== index)
    }));
  };

  const handleContestChange = (index: number, field: 'name' | 'time', value: string) => {
    const newContests = [...(lottery.contests || [])];
    (newContests[index] as any)[field] = value;
    setLottery(prev => ({ ...prev, contests: newContests as ContestType[] }));
  };
  
  const handleBetTypeChange = (index: number, field: 'multiplier', value: string) => {
     const newBetTypes = [...(lottery.betTypes || [])];
     (newBetTypes[index] as any)[field] = Number(value);
     setLottery(prev => ({ ...prev, betTypes: newBetTypes as BetType[] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
        if (isEditing && lottery.id) {
            await updateLottery(lottery.id, lottery as Lottery);
             toast({
                title: 'Loteria Atualizada!',
                description: `A loteria "${lottery.name}" foi atualizada.`,
            });
        } else {
            await createLottery(lottery as Omit<Lottery, 'id'>);
            toast({
                title: 'Loteria Criada!',
                description: `A loteria "${lottery.name}" foi criada com sucesso.`,
            });
        }
        router.push('/admin/lotteries');
    } catch(err) {
        console.error(err);
        toast({ title: 'Erro ao Salvar', description: (err as Error).message, variant: 'destructive'});
        setIsSaving(false);
    }
  };
  
  const pageTitle = isEditing ? `Editar Loteria: ${lottery.name}` : "Criar Nova Loteria";

  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="h-8 w-8 animate-spin"/> Carregando loteria...</div>;
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <Button asChild variant="outline" size="icon">
          <Link href="/admin/lotteries"><ArrowLeft /></Link>
        </Button>
        <h1 className="text-3xl font-bold font-headline text-primary">{pageTitle}</h1>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Configurações da Loteria</CardTitle>
            <CardDescription>
              Defina os detalhes da loteria, incluindo nome, concursos e tipos de apostas.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-2">
              <Label htmlFor="lotteryName">Nome da Loteria</Label>
              <Input
                id="lotteryName"
                placeholder="Ex: Loteria do Rio"
                value={lottery.name}
                onChange={(e) => setLottery(prev => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Concursos e Horários</h3>
              {lottery.contests?.map((contest, index) => (
                <div key={contest.id || index} className="flex items-end gap-4 p-4 border rounded-md">
                  <div className="flex-1 space-y-2">
                    <Label htmlFor={`contestName-${index}`}>Nome do Concurso</Label>
                    <Input
                      id={`contestName-${index}`}
                      placeholder="Ex: PTM"
                      value={contest.name}
                      onChange={(e) => handleContestChange(index, 'name', e.target.value)}
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <Label htmlFor={`contestTime-${index}`}>Horário do Sorteio</Label>
                    <Input
                      id={`contestTime-${index}`}
                      type="time"
                      value={contest.time}
                      onChange={(e) => handleContestChange(index, 'time', e.target.value)}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    onClick={() => handleRemoveContest(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={handleAddContest}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Adicionar Concurso
              </Button>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Tipos de Apostas e Prêmios</h3>
              {lottery.betTypes?.map((betType, index) => (
                <div key={betType.value} className="flex items-end gap-4 p-4 border rounded-md bg-muted/30">
                  <div className="flex-1 space-y-2">
                    <Label htmlFor={`betTypeName-${index}`}>Nome da Aposta</Label>
                    <Input
                      id={`betTypeName-${index}`}
                      value={betType.label}
                      disabled
                      readOnly
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <Label htmlFor={`betTypeMultiplier-${index}`}>Multiplicador do Prêmio (x)</Label>
                    <Input
                      id={`betTypeMultiplier-${index}`}
                      type="number"
                      placeholder="Ex: 5000"
                       value={betType.multiplier}
                      onChange={(e) => handleBetTypeChange(index, 'multiplier', e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>

             <Button type="submit" className="w-full font-bold text-lg" disabled={isSaving}>
                {isSaving ? <Loader2 className="animate-spin mr-2"/> : null}
                Salvar Loteria
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}

export default function CreateLotteryPage() {
    return (
        <Suspense fallback={<div>Carregando...</div>}>
            <CreateLotteryForm />
        </Suspense>
    )
}
