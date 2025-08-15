
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PawPrint, Trophy, HelpCircle, LogIn, UserPlus, Clock, Loader2 } from 'lucide-react';
import { Logo } from '@/components/logo';
import { animalGroups, getResults, getHomepageImages, getExtractions } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useEffect, useState, useRef } from 'react';
import { Result, Extraction } from '@/lib/types';
import Image from 'next/image';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import Autoplay from "embla-carousel-autoplay"


export default function HomePage() {
    const [formattedDate, setFormattedDate] = useState('');
    const [results, setResults] = useState<Result[]>([]);
    const [extractions, setExtractions] = useState<Extraction[]>([]);
    const [carouselImages, setCarouselImages] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const plugin = useRef(Autoplay({ delay: 4000, stopOnInteraction: true }));


    useEffect(() => {
        const date = new Date();
        setFormattedDate(new Intl.DateTimeFormat('pt-BR').format(date));
        
        async function fetchData() {
            setIsLoading(true);
            try {
                const [fetchedResults, fetchedImages, fetchedExtractions] = await Promise.all([
                    getResults(),
                    getHomepageImages(),
                    getExtractions()
                ]);
                setResults(fetchedResults);
                setCarouselImages(fetchedImages);
                setExtractions(fetchedExtractions);
            } catch (error) {
                console.error("Error fetching homepage data:", error);
            } finally {
                setIsLoading(false);
            }
        }
        
        fetchData();
    }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 flex items-center justify-between h-20 px-4 md:px-8 bg-background/80 backdrop-blur-sm border-b">
        <Logo />
        <div className="flex items-center gap-2">
          <Button asChild variant="outline">
            <Link href="/login">
              <LogIn />
              <span>Entrar</span>
            </Link>
          </Button>
          <Button asChild>
            <Link href="/signup">
              <UserPlus />
              <span>Cadastrar</span>
            </Link>
          </Button>
        </div>
      </header>

      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-gradient-to-br from-card to-background">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-4xl font-bold tracking-tighter text-primary sm:text-5xl xl:text-6xl/none">
                    Bet Loteria: A Sorte está Lançada
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Sua plataforma online para o tradicional Jogo do Bicho. Faça suas apostas, confira os resultados e mergulhe na tradição com uma experiência moderna e segura.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg" className="font-bold">
                    <Link href="/dashboard">Comece a Apostar</Link>
                  </Button>
                  <Button asChild size="lg" variant="secondary">
                     <Link href="#how-it-works">Saiba Mais</Link>
                  </Button>
                </div>
              </div>
              {isLoading ? <Loader2 className="w-16 h-16 animate-spin" /> : carouselImages && carouselImages.length > 0 && (
               <Carousel
                opts={{
                    align: "start",
                    loop: true,
                }}
                plugins={[plugin.current]}
                onMouseEnter={() => plugin.current.stop()}
                onMouseLeave={() => plugin.current.reset()}
                className="w-full max-w-full mx-auto"
                >
                <CarouselContent>
                    {carouselImages.map((url, index) => (
                    <CarouselItem key={index}>
                        <div className="p-1">
                        <Card className="overflow-hidden">
                            <CardContent className="flex aspect-video items-center justify-center p-0">
                                <Image
                                    src={url}
                                    width="600"
                                    height="400"
                                    alt={`Imagem do carrossel ${index + 1}`}
                                    className="object-cover w-full"
                                />
                            </CardContent>
                        </Card>
                        </div>
                    </CarouselItem>
                    ))}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
                </Carousel>
              )}
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32">
           <div className="container px-4 md:px-6">
                 <div className="flex items-center justify-between mb-4">
                    <h2 className="text-3xl font-bold font-headline text-primary">
                        Resultados do Dia
                    </h2>
                    <span className='text-muted-foreground'>{formattedDate}</span>
                </div>
                {isLoading ? (
                     <div className="flex justify-center items-center py-16">
                         <Loader2 className="h-10 w-10 animate-spin text-primary" />
                     </div>
                ) : extractions.length > 0 ? (
                    <Tabs defaultValue={extractions[0].id} className="w-full">
                        <TabsList className="grid w-full grid-cols-3">
                            {extractions.map((extraction) => (
                                <TabsTrigger key={extraction.id} value={extraction.id}>{extraction.name}</TabsTrigger>
                            ))}
                        </TabsList>
                        {extractions.map((extraction) => (
                            <TabsContent key={extraction.id} value={extraction.id}>
                                <div className="grid gap-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                                    {extraction.contests.map((contest) => {
                                        const result = results.find(r => r.contestId === contest.id);
                                        return (
                                            <Card key={contest.id} className="flex flex-col">
                                                <CardHeader className="flex-row items-center justify-between p-2">
                                                    <CardTitle className="text-xs font-bold flex items-center gap-1">
                                                        <Clock className="h-3 w-3"/>
                                                        {contest.name} - {contest.time}
                                                    </CardTitle>
                                                </CardHeader>
                                                <CardContent className="flex-1 p-0">
                                                {result ? (
                                                    <Table>
                                                        <TableHeader>
                                                            <TableRow>
                                                                <TableHead className="w-[25px] p-1 text-xxs h-6">Prêmio</TableHead>
                                                                <TableHead className="p-1 text-xxs h-6">Número</TableHead>
                                                                <TableHead className="text-right p-1 text-xxs h-6">Grupo</TableHead>
                                                            </TableRow>
                                                        </TableHeader>
                                                        <TableBody>
                                                            {result.prizes.map((prize) => (
                                                                <TableRow key={prize.prize}>
                                                                    <TableCell className="p-1 text-xxs font-medium">{prize.prize}º</TableCell>
                                                                    <TableCell className="p-1 text-xxs font-mono">{prize.number}</TableCell>
                                                                    <TableCell className="text-right p-1 text-xxs">
                                                                    <div className="flex items-center gap-1 justify-end">
                                                                            <span>{String(prize.group).padStart(2, '0')}</span>
                                                                            <PawPrint className="h-3 w-3 text-primary"/>
                                                                        </div>
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))}
                                                        </TableBody>
                                                    </Table>
                                                ) : (
                                                    <div className="flex items-center justify-center h-full text-sm text-muted-foreground p-4">
                                                        Aguardando resultado...
                                                    </div>
                                                )}
                                                </CardContent>
                                            </Card>
                                        )
                                    })}
                                </div>
                            </TabsContent>
                        ))}
                    </Tabs>
                ) : (
                    <div className="text-center text-muted-foreground py-16">
                        Nenhuma loteria encontrada.
                    </div>
                )}
           </div>
        </section>

        <section id="how-it-works" className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">Como Funciona</div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl text-primary">Uma Tradição de Sorte e Intuição</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  O Jogo do Bicho é uma loteria popular brasileira baseada em 25 animais, cada um associado a quatro dezenas.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-center gap-6 py-12 lg:grid-cols-3 lg:gap-12">
              <div className="grid gap-1 text-center">
                <div className="flex justify-center items-center mb-4">
                    <PawPrint className="h-12 w-12 text-primary"/>
                </div>
                <h3 className="text-xl font-bold">Escolha seu Animal</h3>
                <p className="text-muted-foreground">
                  Selecione um dos 25 animais. Cada animal representa um grupo de 4 números. Sua intuição pode valer prêmios!
                </p>
              </div>
              <div className="grid gap-1 text-center">
                 <div className="flex justify-center items-center mb-4">
                    <HelpCircle className="h-12 w-12 text-primary"/>
                </div>
                <h3 className="text-xl font-bold">Defina sua Aposta</h3>
                <p className="text-muted-foreground">
                  Aposte em modalidades como milhar, centena, dezena ou no grupo do animal. Múltiplas chances de ganhar.
                </p>
              </div>
               <div className="grid gap-1 text-center">
                 <div className="flex justify-center items-center mb-4">
                    <Trophy className="h-12 w-12 text-primary"/>
                </div>
                <h3 className="text-xl font-bold">Acompanhe os Sorteios</h3>
                <p className="text-muted-foreground">
                    Confira os resultados dos sorteios diários diretamente em nossa plataforma. A sorte pode estar ao seu lado!
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="animal-groups" className="w-full py-12 md:py-24 lg:py-32 bg-card">
          <div className="container px-4 md:px-6">
            <h2 className="text-3xl font-bold tracking-tighter text-center text-primary mb-8">
              Conheça os Grupos de Animais
            </h2>
            <Card>
                <CardContent className="p-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead className="w-[80px]">Grupo</TableHead>
                        <TableHead>Animal</TableHead>
                        <TableHead className="text-right">Números</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {animalGroups.map((group) => (
                        <TableRow key={group.group}>
                            <TableCell className="font-medium">
                            {String(group.group).padStart(2, '0')}
                            </TableCell>
                            <TableCell className="flex items-center gap-2">
                            <PawPrint className="h-4 w-4 text-primary" />
                            <span className="font-semibold">{group.animal}</span>
                            </TableCell>
                            <TableCell className="text-right">
                            <div className="flex gap-1 justify-end">
                                {group.numbers.map((num) => (
                                <Badge variant="secondary" key={num} className="font-mono text-xs">{num}</Badge>
                                ))}
                            </div>
                            </TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                </Table>
                </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">&copy; 2024 Bet Loteria. Todos os direitos reservados.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link href="#" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Termos de Serviço
          </Link>
          <Link href="#" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Política de Privacidade
          </Link>
        </nav>
      </footer>
    </div>
  );
}
