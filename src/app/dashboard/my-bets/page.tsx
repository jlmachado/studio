
'use client';

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Ticket, Calendar, Clock, CircleDollarSign, Tag, Hash, Ban, CheckCircle, AlertTriangle, MoreVertical, Printer, Share2, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { User, Bet } from "@/lib/types";
import { getBetsByUserId } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";

export default function MyBetsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [bets, setBets] = useState<Bet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [lastVisibleBet, setLastVisibleBet] = useState<any>(null);
  const [hasMore, setHasMore] = useState(true);
  const { toast } = useToast();

  const loadBets = useCallback(async (currentUser: User, lastBet?: any) => {
    if (!hasMore && lastBet) return;
    if (lastBet) setIsLoadingMore(true); else setIsLoading(true);
    
    try {
        const { bets: newBets, lastVisible } = await getBetsByUserId(currentUser.id, lastBet);
        setBets(prev => lastBet ? [...prev, ...newBets] : newBets);
        setLastVisibleBet(lastVisible);
        if (!lastVisible || newBets.length === 0) {
            setHasMore(false);
        }
    } catch (error) {
        console.error("Failed to load bets:", error);
        toast({ title: "Erro ao Carregar Apostas", description: "Não foi possível buscar seu histórico.", variant: "destructive" });
    } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
    }
  }, [hasMore, toast]);

  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) {
      const parsedUser: User = JSON.parse(storedUser);
      setUser(parsedUser);
      loadBets(parsedUser);
    } else {
        setIsLoading(false);
    }
  }, [loadBets]);
  
    const getStatusBadge = (status: Bet['status']) => {
      switch (status) {
        case 'cancelled':
          return <Badge variant={"destructive"} className="flex items-center gap-1 w-fit"><Ban className="h-3 w-3"/><span>Cancelada</span></Badge>
        case 'discharged':
           return <Badge variant={"secondary"} className="flex items-center gap-1 w-fit bg-orange-500 text-white"><AlertTriangle className="h-3 w-3"/><span>Processando</span></Badge>
        case 'active':
        default:
          return <Badge variant={"default"} className="flex items-center gap-1 w-fit"><CheckCircle className="h-3 w-3"/><span>Ativa</span></Badge>
      }
    }
    
    const generateBetText = (bet: Bet) => {
        const createdAt = bet.createdAt instanceof Date ? bet.createdAt : bet.createdAt.toDate();
        return `
*BET-LOTERIA - Comprovante de Aposta*
---------------------------------
*Poule:* ${bet.pouleId}
*Data:* ${new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(createdAt)}
*Loteria:* ${bet.extractionName}
*Concurso:* ${bet.contestName} (${bet.contestTime})
---------------------------------
*Tipo de Aposta:* ${bet.betType}
*Prêmio(s):* ${bet.prizeRange}º
*Número(s):* ${bet.numbers}
*Valor Apostado:* ${bet.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
---------------------------------
Boa Sorte!
        `.trim().replace(/ /g, ' ').replace(/\n/g, '%0A');
    }

    const handlePrint = (bet: Bet) => {
        const betText = generateBetText(bet).replace(/%0A/g, '\n').replace(/\*/g, '');
        const printWindow = window.open('', '_blank');
        printWindow?.document.write(`<pre>${betText}</pre>`);
        printWindow?.document.close();
        printWindow?.focus();
        printWindow?.print();
        printWindow?.close();
    }
    
    const handleShare = (bet: Bet) => {
        const betText = generateBetText(bet);
        const whatsappUrl = `https://wa.me/?text=${betText}`;
        window.open(whatsappUrl, '_blank');
    }
    
    const handleLoadMore = () => {
        if (user && hasMore && !isLoadingMore) {
            loadBets(user, lastVisibleBet);
        }
    }


  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold font-headline text-primary">
        Minhas Apostas
      </h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Ticket />
            <span>Histórico de Apostas</span>
          </CardTitle>
          <CardDescription>
            Veja aqui todas as suas apostas realizadas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
             <div className="flex justify-center items-center py-8">
                 <Loader2 className="h-8 w-8 animate-spin text-primary" />
             </div>
          ) : bets.length > 0 ? (
            <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Poule</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Concurso</TableHead>
                  <TableHead>Aposta</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                   {(user?.role === 'admin' || user?.role === 'cambista') && (
                        <TableHead className="text-center">Ações</TableHead>
                   )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {bets.map((bet) => {
                    const isCancelled = bet.status === 'cancelled';
                    const createdAt = bet.createdAt instanceof Date ? bet.createdAt : bet.createdAt.toDate();
                    return (
                        <TableRow key={bet.id} className={cn(isCancelled && "text-muted-foreground/50", bet.status === 'discharged' && "text-muted-foreground")}>
                            <TableCell className="font-mono text-xs">
                                <Badge variant={isCancelled ? "secondary" : "outline"}>{bet.pouleId}</Badge>
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4"/>
                                    <span>{new Intl.DateTimeFormat('pt-BR').format(createdAt)}</span>
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col">
                                    <span className="font-semibold">{bet.extractionName} - {bet.contestName}</span>
                                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                                        <Clock className="h-3 w-3"/>
                                        {bet.contestTime}
                                    </span>
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col">
                                    <span className="font-semibold">{bet.betType}</span>
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Hash className="h-3 w-3"/> 
                                        <span>{bet.numbers}</span>
                                        <Tag className="h-3 w-3"/>
                                        <span>{bet.prizeRange}º Prêmio</span>
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell>
                                {getStatusBadge(bet.status)}
                            </TableCell>
                            <TableCell className={cn("text-right font-bold", bet.status === 'active' && "text-primary")}>
                                <div className="flex items-center justify-end gap-1">
                                    <CircleDollarSign className="h-4 w-4" />
                                    <span>{bet.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                </div>
                            </TableCell>
                            {(user?.role === 'admin' || user?.role === 'cambista') && (
                                <TableCell className="text-center">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon">
                                                <MoreVertical className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuItem onSelect={() => handlePrint(bet)}>
                                                <Printer className="mr-2 h-4 w-4"/>
                                                <span>Imprimir</span>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onSelect={() => handleShare(bet)}>
                                                <Share2 className="mr-2 h-4 w-4"/>
                                                <span>Compartilhar</span>
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            )}
                        </TableRow>
                    )
                })}
              </TableBody>
            </Table>
            {hasMore && (
                <div className="mt-6 flex justify-center">
                    <Button onClick={handleLoadMore} disabled={isLoadingMore}>
                        {isLoadingMore ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Carregar Mais'}
                    </Button>
                </div>
            )}
            </>
          ) : (
            <p className="mt-4 text-center text-muted-foreground">
              Nenhuma aposta encontrada.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

    