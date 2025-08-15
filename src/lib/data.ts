
import type { Extraction, AnimalGroup, Result, Bet, Transaction, User, Contest } from './types';
import { updateUserBalance } from './auth';

// By moving these to the global scope (or a more persistent store in a real app),
// they won't be reset on every hot-reload in development.
declare global {
  var mockBets: Bet[];
  var mockResults: Result[];
  var mockTransactions: Transaction[];
  var nextBetId: number;
  var nextTransactionId: number;
  var dischargeThreshold: number;
  var homepageCarouselImages: string[];
  var appLogoUrl: string;
}

global.mockBets = global.mockBets || [];
global.mockResults = global.mockResults || [];
global.mockTransactions = global.mockTransactions || [];
global.nextBetId = global.nextBetId || 1;
global.nextTransactionId = global.nextTransactionId || 1;
global.dischargeThreshold = global.dischargeThreshold || 1000;
global.homepageCarouselImages = global.homepageCarouselImages || [
    'https://storage.googleapis.com/monorepo-source-images/d8959957-4589-4c8d-a262-6323a633282b/a658444a-a035-432d-93d3-3c915f719b22.png'
];
global.appLogoUrl = global.appLogoUrl || 'https://storage.googleapis.com/monorepo-source-images/d8959957-4589-4c8d-a262-6323a633282b/a658444a-a035-432d-93d3-3c915f719b22.png';


export const getLogo = async (): Promise<string> => {
    return global.appLogoUrl;
}

export const setLogo = async (newUrl: string): Promise<void> => {
    global.appLogoUrl = newUrl;
}

export const setDischargeThreshold = async (newThreshold: number) => {
    global.dischargeThreshold = newThreshold;
    return newThreshold;
}

export const getDischargeThreshold = async () => {
    return global.dischargeThreshold;
}

export const getHomepageImages = async (): Promise<string[]> => {
    return global.homepageCarouselImages;
}

export const addHomepageImage = async (imageUrl: string): Promise<void> => {
    if (!global.homepageCarouselImages.includes(imageUrl)) {
        global.homepageCarouselImages.push(imageUrl);
    }
}

export const removeHomepageImage = async (imageUrl: string): Promise<void> => {
    global.homepageCarouselImages = global.homepageCarouselImages.filter(url => url !== imageUrl);
}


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
    if (lastTwoDigits === '00') {
        const group = animalGroups.find(g => g.group === 25);
        if (!group) throw new Error(`Group not found for number ${number}`);
        const { numbers, ...rest } = group;
        return rest;
    }
    const groupNumber = Math.ceil(parseInt(lastTwoDigits) / 4);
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
];

export async function addResult(newResult: Omit<Result, 'id'>) {
    // Check if a result for this contest already exists and replace it
    const existingIndex = global.mockResults.findIndex(r => r.contestId === newResult.contestId);
    if (existingIndex !== -1) {
        global.mockResults[existingIndex] = { ...newResult, id: global.mockResults[existingIndex].id };
    } else {
        global.mockResults.push({ ...newResult, id: `result-${Date.now()}` });
    }
    // In a real app, you'd also process winning bets here.
}

export async function getResults(): Promise<Result[]> {
    return [...global.mockResults];
}

export async function saveBet(betsToSave: Omit<Bet, 'id' | 'createdAt' | 'pouleId' | 'status'>[]): Promise<{ pouleId: string }> {
    const pouleId = `POULE-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    const createdAt = new Date();
    
    const currentDischargeThreshold = await getDischargeThreshold();

    betsToSave.forEach(bet => {
        const betTypeInfo = betTypes.find(bt => bt.label === bet.betType);
        const potentialPrize = betTypeInfo ? bet.amount * betTypeInfo.multiplier : 0;
        const status: Bet['status'] = potentialPrize > currentDischargeThreshold ? 'discharged' : 'active';
        
        const newBet: Bet = {
            ...bet,
            id: String(global.nextBetId++),
            pouleId: pouleId,
            createdAt: createdAt,
            status: status
        };
        global.mockBets.push(newBet);
    });

    return { pouleId };
}

export async function cancelBet(betId: string): Promise<Bet | null> {
    const betIndex = global.mockBets.findIndex(b => b.id === betId);
    if (betIndex === -1) {
        throw new Error("Aposta não encontrada para cancelamento.");
    }
    
    const betToCancel = global.mockBets[betIndex];
    
    if (betToCancel.status === 'cancelled') {
        throw new Error("Esta aposta já foi cancelada.");
    }

    // In mock version, we don't refund if it's 'discharged'
    if (betToCancel.status !== 'discharged') {
        // Here you would normally fetch the user and update their balance
        // For mock, let's assume it happens. In a real scenario:
        // const user = await getUserById(betToCancel.userId);
        // await updateUserBalance(user.id, user.balance + betToCancel.amount);
    }
    
    betToCancel.status = 'cancelled';
    global.mockBets[betIndex] = betToCancel;
    
    return betToCancel;
}


export async function getBetsByUserId(userId: string): Promise<Bet[]> {
    const userBets = global.mockBets.filter(bet => bet.userId === userId);
    return userBets.sort((a, b) => (b.createdAt as Date).getTime() - (a.createdAt as Date).getTime());
}

export async function getAllBets(): Promise<Bet[]> {
    const allBets = [...global.mockBets];
    return allBets.sort((a, b) => (b.createdAt as Date).getTime() - (a.createdAt as Date).getTime());
}

export async function getDischargedBets(): Promise<Bet[]> {
    const discharged = global.mockBets.filter(bet => bet.status === 'discharged' || bet.status === 'cancelled');
    return discharged.sort((a, b) => (b.createdAt as Date).getTime() - (a.createdAt as Date).getTime());
}

export async function getTransactionsByUserId(userId: string): Promise<Transaction[]> {
    const userTransactions = global.mockTransactions.filter(txn => txn.userId === userId);
    return userTransactions.sort((a, b) => (b.createdAt as Date).getTime() - (a.createdAt as Date).getTime());
}
