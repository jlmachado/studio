
import { Timestamp } from "firebase/firestore";

export type Contest = {
  id: string;
  time: string;
  name: string;
};

export type Extraction = {
  id: string;
  name: string;
  contests: Contest[];
};

export type AnimalGroup = {
  group: number;
  animal: string;
  numbers: string[];
};

export type BetType = 
  | 'milhar'
  | 'milhar_e_centena'
  | 'centena'
  | 'dezena'
  | 'grupo'
  | 'terno_de_grupo'
  | 'duque_de_grupo'
  | 'passe_vai_vem'
  | 'duque_de_dezena'
  | 'terno_de_dezena';

export type User = {
  id: string;
  name: string;
  email: string;
  password?: string; // Optional for security on client-side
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
  extractionId: string;
  contestId: string;
  prizes: Prize[];
};

export type Bet = {
    id: string; // Unique bet identifier
    pouleId: string; // Groups multiple bets together
    userId: string;
    extractionId: string;
    extractionName: string;
    contestId: string;
    contestName: string;
    contestTime: string;
    betType: string;
    prizeRange: string;
    numbers: string;
    amount: number;
    createdAt: Date | Timestamp;
    status: 'active' | 'cancelled' | 'discharged' | 'won' | 'lost';
}

export type Transaction = {
    id: string;
    userId: string;
    type: 'deposit' | 'withdrawal' | 'bet_placed' | 'prize_won' | 'discharge_payment';
    description: string;
    amount: number;
    createdAt: Date | Timestamp;
    relatedId?: string; // e.g., betId, payoutId
};
