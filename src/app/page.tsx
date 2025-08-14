
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PawPrint, Trophy, HelpCircle, LogIn, UserPlus } from 'lucide-react';
import { Logo } from '@/components/logo';
import { animalGroups } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function HomePage() {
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
                    Animal Fortune: A Sorte está Lançada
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
              <img
                src="https://placehold.co/600x400.png"
                width="600"
                height="400"
                alt="Hero"
                data-ai-hint="luck animals"
                className="mx-auto aspect-[3/2] overflow-hidden rounded-xl object-cover sm:w-full"
              />
            </div>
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
                        <TableHead className="w-[100px]">Grupo</TableHead>
                        <TableHead>Animal</TableHead>
                        <TableHead className="text-right">Números</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {animalGroups.map((group) => (
                        <TableRow key={group.group}>
                            <TableCell className="font-medium text-lg">
                            {String(group.group).padStart(2, '0')}
                            </TableCell>
                            <TableCell className="flex items-center gap-3">
                            <PawPrint className="h-5 w-5 text-primary" />
                            <span className="font-semibold text-lg">{group.animal}</span>
                            </TableCell>
                            <TableCell className="text-right">
                            <div className="flex gap-2 justify-end">
                                {group.numbers.map((num) => (
                                <Badge variant="secondary" key={num} className="text-md font-mono">{num}</Badge>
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
        <p className="text-xs text-muted-foreground">&copy; 2024 Animal Fortune. Todos os direitos reservados.</p>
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
