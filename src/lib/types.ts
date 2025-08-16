
import { Timestamp } from "firebase/firestore";

export type Contest = {
  id: string;
  time: string;
  name: string;
};

export type BetType = {
  value: string;
  label: string;
  multiplier: number;
}

export type Lottery = {
  id: string;
  name: string;
  contests: Contest[];
  betTypes: BetType[];
};

export type AnimalGroup = {
  group: number;
  animal: string;
  numbers: string[];
};

export type User = {
  id: string;
  name: string;
  email: string;
  password?: string; // Optional for security on client-side
  cashClosingPassword?: string; // Specific password for cash closing for 'cambista'
  role: 'admin' | 'user' | 'discharge' | 'cambista';
  balance: number;
  commission?: number; // Commission percentage for 'cambista'
}

export type Prize = {
  prize: number;
  number: string;
  group: number;
  animal: string;
};

export type Result = {
  id?: string; // Firestore document ID
  lotteryId: string;
  contestId: string;
  date: string; // YYYY-MM-DD
  prizes: Prize[];
};

export type Bet = {
    id: string; // Unique bet identifier
    pouleId: string; // Groups multiple bets together
    userId: string;
    lotteryId: string;
    lotteryName: string;
    contestId: string;
    contestName: string;
    contestTime: string;
    betType: string;
    prizeRange: string;
    numbers: string;
    amount: number;
    commissionAmount?: number; // Commission earned on this specific bet
    createdAt: Date | Timestamp;
    status: 'active' | 'cancelled' | 'discharged' | 'won' | 'lost';
}

export type Transaction = {
    id: string;
    userId: string;
    type: 'deposit' | 'withdrawal' | 'bet_placed' | 'prize_won' | 'bet_cancelled_refund';
    description: string;
    amount: number;
    createdAt: Date | Timestamp;
    relatedId?: string; // e.g., betId, payoutId
};
