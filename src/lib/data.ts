
import type { Extraction, AnimalGroup, Result, Bet } from './types';
import { users, updateUserBalance } from './auth';

// This would be stored in a database in a real application.
let dischargeThreshold = 1000;

export const setDischargeThreshold = (newThreshold: number) => {
    dischargeThreshold = newThreshold;
    return dischargeThreshold;
}

export const getDischargeThreshold = () => {
    return dischargeThreshold;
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

export let results: Result[] = [
  {
    extractionId: 'rio',
    contestId: 'ptm-rio-11',
    prizes: [
      { prize: 1, number: '4568', ...findGroup('4568') },
      { prize: 2, number: '1234', ...findGroup('1234') },
      { prize: 3, number: '7890', ...findGroup('7890') },
      { prize: 4, number: '3456', ...findGroup('3456') },
      { prize: 5, number: '9876', ...findGroup('9876') },
    ]
  },
  {
    extractionId: 'rio',
    contestId: 'pt-rio',
     prizes: [
      { prize: 1, number: '1122', ...findGroup('1122') },
      { prize: 2, number: '3344', ...findGroup('3344') },
      { prize: 3, number: '5566', ...findGroup('5566') },
      { prize: 4, number: '7788', ...findGroup('7788') },
      { prize: 5, number: '9900', ...findGroup('9900') },
    ]
  },
  {
    extractionId: 'lk_goias',
    contestId: 'lk-11',
    prizes: [
        { prize: 1, number: '8877', ...findGroup('8877') },
        { prize: 2, number: '6655', ...findGroup('6655') },
        { prize: 3, number: '4433', ...findGroup('4433') },
        { prize: 4, number: '2211', ...findGroup('2211') },
        { prize: 5, number: '0099', ...findGroup('0099') },
    ]
  }
];

export function addResult(newResult: Result) {
    const existingResultIndex = results.findIndex(r => r.contestId === newResult.contestId);
    if (existingResultIndex !== -1) {
        // Replace existing result
        results[existingResultIndex] = newResult;
    } else {
        // Add new result
        results.push(newResult);
    }
    // In a real app, you'd also process winning bets here.
}


// Mock database for bets
let bets: Bet[] = [
    { id: 'bet-0', pouleId: 'POULE-DEMO-1', userId: '2', extractionId: 'rio', extractionName: 'Rio', contestId: 'pt-rio', contestName: 'PT', contestTime: '14:20', betType: 'Milhar', prizeRange: '1', numbers: '1234', amount: 1, createdAt: new Date(new Date().setDate(new Date().getDate() -1)), status: 'active'},
    { id: 'bet-1', pouleId: 'POULE-DEMO-1', userId: '2', extractionId: 'rio', extractionName: 'Rio', contestId: 'pt-rio', contestName: 'PT', contestTime: '14:20', betType: 'Centena', prizeRange: '1-5', numbers: '456', amount: 0.5, createdAt: new Date(new Date().setDate(new Date().getDate() -1)), status: 'active' },
    { id: 'bet-2', pouleId: 'POULE-DEMO-2', userId: '1', extractionId: 'lk_goias', extractionName: 'LK Goiás', contestId: 'lk-11', contestName: 'LK', contestTime: '11:20', betType: 'Grupo', prizeRange: '1', numbers: '15', amount: 10, createdAt: new Date(), status: 'active' },
];
let betIdCounter = 3;


export function saveBet(betsToSave: Omit<Bet, 'id' | 'createdAt' | 'pouleId' | 'status'>[]): { pouleId: string } {
    const pouleId = `POULE-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    const createdAt = new Date();
    
    const dischargeUser = users.find(u => u.role === 'discharge');
    if (!dischargeUser) {
        throw new Error("Usuário de descarga não encontrado.");
    }
    
    const currentDischargeThreshold = getDischargeThreshold();

    betsToSave.forEach(bet => {
        const betTypeInfo = betTypes.find(bt => bt.label === bet.betType);
        const potentialPrize = betTypeInfo ? bet.amount * betTypeInfo.multiplier : 0;
        const status: Bet['status'] = potentialPrize > currentDischargeThreshold ? 'discharged' : 'active';
        
        const newBet: Bet = {
            ...bet,
            id: `bet-${betIdCounter++}`,
            pouleId: pouleId,
            createdAt: createdAt,
            status: status
        };

        if (status === 'discharged') {
            console.log(`Aposta ${newBet.id} enviada para descarga. Prêmio potencial: ${potentialPrize}`);
            // The bet is associated with the original user, but the status indicates it's offloaded.
            // A separate view will be needed for the discharge user to see these bets.
        }

        bets.push(newBet);
    });
    
    return { pouleId };
}

export function cancelBet(betId: string): Bet | null {
    const betIndex = bets.findIndex(b => b.id === betId);
    if (betIndex === -1) {
        throw new Error("Aposta não encontrada para cancelamento.");
    }

    const betToCancel = bets[betIndex];
    if (betToCancel.status === 'cancelled') {
        throw new Error("Esta aposta já foi cancelada.");
    }
    
    if (betToCancel.status !== 'discharged') {
        const user = users.find(u => u.id === betToCancel.userId);
        if (!user) {
            // This case should ideally not happen if data is consistent
            throw new Error("Usuário da aposta não encontrado. Não foi possível estornar o valor.");
        }

        // Return the amount to user's balance
        const updatedUser = updateUserBalance(user.id, user.balance + betToCancel.amount);
        if (!updatedUser) {
            // This would indicate a problem with updateUserBalance
            throw new Error("Falha ao atualizar o saldo do usuário.");
        }
    }


    // Update bet status
    bets[betIndex].status = 'cancelled';
    
    return bets[betIndex];
}

export function getBetsByUserId(userId: string): Bet[] {
    return bets.filter(b => b.userId === userId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export function getAllBets(): Bet[] {
    return [...bets].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export function getDischargedBets(): Bet[] {
    return bets.filter(b => b.status === 'discharged' || b.status === 'cancelled').sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}
