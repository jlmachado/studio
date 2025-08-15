
'use client';

import { Suspense, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, PlusCircle, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { getExtractions, betTypes as allBetTypes } from '@/lib/data';
import { Extraction } from '@/lib/types';

function CreateLotteryForm() {
  const searchParams = useSearchParams();
  const lotteryId = searchParams.get('id');

  const { toast } = useToast();
  const [extractions, setExtractions] = useState<Extraction[]>([]);
  const [lotteryName, setLotteryName] = useState('');
  const [contests, setContests] = useState([{ name: '', time: '' }]);
  const [betTypes, setBetTypes] = useState([{ name: '', multiplier: '' }]);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    async function fetchData() {
        setIsLoading(true);
        const fetchedExtractions = await getExtractions();
        setExtractions(fetchedExtractions);

        if (lotteryId) {
            const existingLottery = fetchedExtractions.find(ext => ext.id === lotteryId);
            const existingBetTypes = allBetTypes.map(bt => ({
                name: bt.label,
                multiplier: bt.label.match(/\(([^)]+)\)/)?.[1].replace('.','') || ''
            }));

            if (existingLottery) {
                setIsEditing(true);
                setLotteryName(existingLottery.name);
                setContests(existingLottery.contests.map(c => ({ name: c.name, time: c.time })));
                setBetTypes(existingBetTypes);
            }
        } else {
            // Default for new lottery
            setBetTypes([{ name: '', multiplier: '' }]);
        }
        setIsLoading(false);
    }
    fetchData();
  }, [lotteryId]);

  const handleAddContest = () => {
    setContests([...contests, { name: '', time: '' }]);
  };

  const handleRemoveContest = (index: number) => {
    const newContests = contests.filter((_, i) => i !== index);
    setContests(newContests);
  };

  const handleContestChange = (index: number, field: 'name' | 'time', value: string) => {
    const newContests = [...contests];
    newContests[index][field] = value;
    setContests(newContests);
  };
  
  const handleAddBetType = () => {
    setBetTypes([...betTypes, { name: '', multiplier: '' }]);
  };

  const handleRemoveBetType = (index: number) => {
    const newBetTypes = betTypes.filter((_, i) => i !== index);
    setBetTypes(newBetTypes);
  };

  const handleBetTypeChange = (index: number, field: 'name' | 'multiplier', value: string) => {
    const newBetTypes = [...betTypes];
    newBetTypes[index][field] = value;
    setBetTypes(newBetTypes);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you would save this data to your backend.
    console.log({
      lotteryName,
      contests,
      betTypes,
    });
    toast({
      title: `Loteria ${isEditing ? 'Atualizada' : 'Criada'} com Sucesso!`,
      description: `A loteria "${lotteryName}" foi ${isEditing ? 'atualizada' : 'criada'}.`,
    });
  };
  
  const pageTitle = isEditing ? `Editar Loteria: ${lotteryName}` : "Criar Nova Loteria";

  if (isLoading) {
    return <div>Carregando loteria...</div>;
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <Button asChild variant="outline" size="icon">
          <Link href="/admin"><ArrowLeft /></Link>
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
                value={lotteryName}
                onChange={(e) => setLotteryName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Concursos e Horários</h3>
              {contests.map((contest, index) => (
                <div key={index} className="flex items-end gap-4 p-4 border rounded-md">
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
              {betTypes.map((betType, index) => (
                <div key={index} className="flex items-end gap-4 p-4 border rounded-md">
                  <div className="flex-1 space-y-2">
                    <Label htmlFor={`betTypeName-${index}`}>Nome da Aposta</Label>
                    <Input
                      id={`betTypeName-${index}`}
                      placeholder="Ex: Milhar (5.000)"
                      value={betType.name}
                      onChange={(e) => handleBetTypeChange(index, 'name', e.target.value)}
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
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    onClick={() => handleRemoveBetType(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={handleAddBetType}>
                 <PlusCircle className="mr-2 h-4 w-4" />
                Adicionar Tipo de Aposta
              </Button>
            </div>

             <Button type="submit" className="w-full font-bold text-lg">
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
