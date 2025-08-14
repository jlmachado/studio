
import type { Extraction, AnimalGroup, Result, Bet, Transaction } from './types';
import { db } from './firebase';
import { collection, doc, getDoc, setDoc, addDoc, query, where, getDocs, writeBatch, Timestamp, orderBy } from 'firebase/firestore';

// This would be stored in a database in a real application.
// Let's use a config document in Firestore.
const configDocRef = doc(db, 'config', 'main');


export const setDischargeThreshold = async (newThreshold: number) => {
    await setDoc(configDocRef, { dischargeThreshold: newThreshold }, { merge: true });
    return newThreshold;
}

export const getDischargeThreshold = async () => {
    const docSnap = await getDoc(configDocRef);
    if (docSnap.exists()) {
        return docSnap.data().dischargeThreshold || 1000;
    }
    return 1000; // Default value
}

// These are constants and can remain in the code
export const extractions: Extraction[] = [
  {
    id: 'rio',
    name: 'Rio',
    contests: [
      { id: 'ptm-rio-9', time: '09:20', name: 'PTM' },
      { id: 'ptm-rio-11', time: '11:20', name: 'PTM' },
      { id: 'pt-rio', time: '14:20', name: 'PT' },
      { id: 'ptv-rio', time: '16:20', name: 'PTV' },
      { id: 'ptn-rio', time: '18:20', name: 'PTN' },
      { id: 'cor-rio', time: '21:20', name: 'COR' },
    ],
  },
  {
    id: 'lk_goias',
    name: 'LK Goiás',
    contests: [
        { id: 'lk-9', time: '09:20', name: 'LK' },
        { id: 'lk-11', time: '11:20', name: 'LK' },
        { id: 'lk-14', time: '14:20', name: 'LK' },
        { id: 'lk-16', time: '16:20', name: 'LK' },
        { id: 'lk-18', time: '18:20', name: 'LK' },
        { id: 'lk-21', time: '21:20', name: 'LK' },
    ],
  },
  {
    id: 'nacional',
    name: 'Nacional',
    contests: [
        { id: 'nac-2', time: '02:00', name: 'Nacional' },
        { id: 'nac-8', time: '08:00', name: 'Nacional' },
        { id: 'nac-10', time: '10:00', name: 'Nacional' },
        { id: 'nac-12', time: '12:00', name: 'Nacional' },
        { id: 'nac-15', time: '15:00', name: 'Nacional' },
        { id: 'nac-17', time: '17:00', name: 'Nacional' },
        { id: 'nac-19', time: '19:00', name: 'Nacional' },
        { id: 'nac-22', time: '22:00', name: 'Nacional' },
    ],
  },
];

export const animalGroups: AnimalGroup[] = [
  { group: 1, animal: 'Avestruz', numbers: ['01', '02', '03', '04'] },
  { group: 2, animal: 'Águia', numbers: ['05', '06', '07', '08'] },
  { group: 3, animal: 'Burro', numbers: ['09', '10', '11', '12'] },
  { group: 4, animal: 'Borboleta', numbers: ['13', '14', '15', '16'] },
  { group: 5, animal: 'Cachorro', numbers: ['17', '18', '19', '20'] },
  { group: 6, animal: 'Cabra', numbers: ['21', '22', '23', '24'] },
  { group: 7, animal: 'Carneiro', numbers: ['25', '26', '27', '28'] },
  { group: 8, animal: 'Camelo', numbers: ['29', '30', '31', '32'] },
  { group: 9, animal: 'Cobra', numbers: ['33', '34', '35', '36'] },
  { group: 10, animal: 'Coelho', numbers: ['37', '38', '39', '40'] },
  { group: 11, animal: 'Cavalo', numbers: ['41', '42', '43', '44'] },
  { group: 12, animal: 'Elefante', numbers: ['45', '46', '47', '48'] },
  { group: 13, animal: 'Galo', numbers: ['49', '50', '51', '52'] },
  { group: 14, animal: 'Gato', numbers: ['53', '54', '55', '56'] },
  { group: 15, animal: 'Jacaré', numbers: ['57', '58', '59', '60'] },
  { group: 16, animal: 'Leão', numbers: ['61', '62', '63', '64'] },
  { group: 17, animal: 'Macaco', numbers: ['65', '66', '67', '68'] },
  { group: 18, animal: 'Porco', numbers: ['69', '70', '71', '72'] },
  { group: 19, animal: 'Pavão', numbers: ['73', '74', '75', '76'] },
  { group: 20, animal: 'Peru', numbers: ['77', '78', '79', '80'] },
  { group: 21, animal: 'Touro', numbers: ['81', '82', '83', '84'] },
  { group: 22, animal: 'Tigre', numbers: ['85', '86', '87', '88'] },
  { group: 23, animal: 'Urso', numbers: ['89', '90', '91', '92'] },
  { group: 24, animal: 'Veado', numbers: ['93', '94', '95', '96'] },
  { group: 25, animal: 'Vaca', numbers: ['97', '98', '99', '00'] },
];

export function findGroup(number: string): Omit<AnimalGroup, 'numbers'> {
    const lastTwoDigits = number.slice(-2);
    let groupNumber = Math.ceil(parseInt(lastTwoDigits) / 4);
    if (parseInt(lastTwoDigits) === 0) groupNumber = 25;
    
    const group = animalGroups.find(g => g.group === groupNumber);
    if (!group) {
        throw new Error(`Group not found for number ${number}`);
    }
    const { numbers, ...rest } = group;
    return rest;
}


export const betTypes = [
    { value: 'milhar', label: 'Milhar (5.000)', multiplier: 5000 },
    { value: 'milhar_e_centena', label: 'Milhar e Centena (3.000)', multiplier: 3000 },
    { value: 'centena', label: 'Centena (600)', multiplier: 600 },
    { value: 'dezena', label: 'Dezena (70)', multiplier: 70 },
    { value: 'grupo', label: 'Grupo (18)', multiplier: 18 },
    { value: 'terno_de_grupo', label: 'Terno de Grupo (2.000)', multiplier: 2000 },
    { value: 'duque_de_grupo', label: 'Duque de Grupo (150)', multiplier: 150 },
    { value: 'passe_seco', label: 'Passe Seco (70)', multiplier: 70 },
    { value: 'passe_vai_vem', label: 'Passe Vai e Vem (PV) (35)', multiplier: 35 },
    { value: 'duque_de_dezena', label: 'Duque de Dezena (200)', multiplier: 200 },
    { value: 'terno_de_dezena', label: 'Terno de Dezena (2.000)', multiplier: 2000 },
]


export async function addResult(newResult: Result) {
    const resultsRef = collection(db, "results");
    const q = query(resultsRef, where("contestId", "==", newResult.contestId));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
        // Replace existing result
        const docRef = querySnapshot.docs[0].ref;
        await setDoc(docRef, newResult);
    } else {
        // Add new result
        await addDoc(resultsRef, newResult);
    }
    // In a real app, you'd also process winning bets here.
}

export async function getResults(): Promise<Result[]> {
    const resultsRef = collection(db, "results");
    const querySnapshot = await getDocs(resultsRef);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Result));
}


export async function saveBet(betsToSave: Omit<Bet, 'id' | 'createdAt' | 'pouleId' | 'status'>[]): Promise<{ pouleId: string }> {
    const pouleId = `POULE-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    const createdAt = Timestamp.now();
    
    const currentDischargeThreshold = await getDischargeThreshold();
    const batch = writeBatch(db);
    const betsCollectionRef = collection(db, 'bets');

    betsToSave.forEach(bet => {
        const betTypeInfo = betTypes.find(bt => bt.label === bet.betType);
        const potentialPrize = betTypeInfo ? bet.amount * betTypeInfo.multiplier : 0;
        const status: Bet['status'] = potentialPrize > currentDischargeThreshold ? 'discharged' : 'active';
        
        const newBetDocRef = doc(betsCollectionRef);
        const newBet: Bet = {
            ...bet,
            id: newBetDocRef.id,
            pouleId: pouleId,
            createdAt: createdAt,
            status: status
        };

        batch.set(newBetDocRef, newBet);
    });

    await batch.commit();
    return { pouleId };
}

export async function cancelBet(betId: string): Promise<Bet | null> {
    const betRef = doc(db, "bets", betId);
    const betDoc = await getDoc(betRef);

    if (!betDoc.exists()) {
        throw new Error("Aposta não encontrada para cancelamento.");
    }
    
    const betToCancel = betDoc.data() as Bet;
    
    if (betToCancel.status === 'cancelled') {
        throw new Error("Esta aposta já foi cancelada.");
    }
    
    if (betToCancel.status !== 'discharged') {
        const userRef = doc(db, "users", betToCancel.userId);
        const userDoc = await getDoc(userRef);

        if (!userDoc.exists()) {
            throw new Error("Usuário da aposta não encontrado. Não foi possível estornar o valor.");
        }
        const user = userDoc.data();
        await updateDoc(userRef, { balance: user.balance + betToCancel.amount });
    }

    await updateDoc(betRef, { status: 'cancelled' });
    
    const updatedBetDoc = await getDoc(betRef);
    return updatedBetDoc.data() as Bet;
}


function betFromDoc(doc: any): Bet {
     const data = doc.data();
     return {
        ...data,
        id: doc.id,
        createdAt: (data.createdAt as Timestamp).toDate(),
     } as Bet
}

export async function getBetsByUserId(userId: string): Promise<Bet[]> {
    const betsRef = collection(db, "bets");
    const q = query(betsRef, where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    const bets = querySnapshot.docs.map(betFromDoc);
    return bets.sort((a, b) => (b.createdAt as Date).getTime() - (a.createdAt as Date).getTime());
}

export async function getAllBets(): Promise<Bet[]> {
    const querySnapshot = await getDocs(collection(db, "bets"));
    const bets = querySnapshot.docs.map(betFromDoc);
    return bets.sort((a, b) => (b.createdAt as Date).getTime() - (a.createdAt as Date).getTime());
}

export async function getDischargedBets(): Promise<Bet[]> {
    const betsRef = collection(db, "bets");
    const q = query(betsRef, where("status", "in", ["discharged", "cancelled"]));
    const querySnapshot = await getDocs(q);
    const bets = querySnapshot.docs.map(betFromDoc);
    return bets.sort((a, b) => (b.createdAt as Date).getTime() - (a.createdAt as Date).getTime());
}

function transactionFromDoc(doc: any): Transaction {
    const data = doc.data();
    return {
        ...data,
        id: doc.id,
        createdAt: (data.createdAt as Timestamp).toDate(),
    } as Transaction;
}

export async function getTransactionsByUserId(userId: string): Promise<Transaction[]> {
    const transactionsRef = collection(db, "transactions");
    const q = query(transactionsRef, where("userId", "==", userId), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(transactionFromDoc);
}
