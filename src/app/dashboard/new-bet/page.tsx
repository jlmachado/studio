'use client';

import { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { contests, betTypes } from '@/lib/data';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

function NewBetForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  
  const contestId = searchParams.get('contest');
  const selectedContest = contests.find(c => c.id === contestId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Bet Placed Successfully!",
      description: "Your bet has been registered. Good luck!",
      variant: "default",
    });
    router.push('/dashboard');
  };

  return (
    <div className="flex flex-col gap-8">
        <div className="flex items-center gap-4">
            <Button asChild variant="outline" size="icon">
                <Link href="/dashboard"><ArrowLeft/></Link>
            </Button>
            <h1 className="text-3xl font-bold font-headline text-primary">Place a New Bet</h1>
        </div>

      <Card className="max-w-2xl mx-auto w-full">
        <CardHeader>
          <CardTitle>Bet Configuration</CardTitle>
          <CardDescription>
            {selectedContest 
              ? `You are betting on the ${selectedContest.name} contest at ${selectedContest.time}.`
              : "Select your bet details below."
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="bet-type">Bet Type</Label>
              <Select required>
                <SelectTrigger id="bet-type">
                  <SelectValue placeholder="Select a bet type" />
                </SelectTrigger>
                <SelectContent>
                  {betTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="numbers">Numbers / Groups</Label>
              <Input id="numbers" placeholder="e.g., 1234 or 05, 12" required />
              <p className="text-xs text-muted-foreground">Enter numbers according to the bet type.</p>
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="amount">Amount (R$)</Label>
                <Input id="amount" type="number" placeholder="1.00" step="0.01" min="0.01" required />
            </div>

            <Button type="submit" className="w-full font-bold text-lg">Confirm Bet</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function NewBetPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <NewBetForm />
        </Suspense>
    )
}
