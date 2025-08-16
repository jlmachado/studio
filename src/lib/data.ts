
import type { Lottery, AnimalGroup, Result, Bet, Transaction, User, Contest, BetType } from './types';
import { db } from './firebase';
import { collection, doc, getDoc, setDoc, addDoc, getDocs, query, where, updateDoc, orderBy, limit, startAfter, documentId, getCountFromServer, deleteDoc, writeBatch, Timestamp, runTransaction } from 'firebase/firestore';
import { getUsers, signup, updateUserBalance } from './auth';
import { generateId } from './utils';

const defaultBetTypes: BetType[] = [
    { value: 'milhar', label: 'Milhar', multiplier: 5000 },
    { value: 'milhar_e_centena', label: 'Milhar e Centena', multiplier: 3000 },
    { value: 'centena', label: 'Centena', multiplier: 600 },
    { value: 'dezena', label: 'Dezena', multiplier: 70 },
    { value: 'grupo', label: 'Grupo', multiplier: 18 },
    { value: 'terno_de_grupo', label: 'Terno de Grupo', multiplier: 2000 },
    { value: 'duque_de_grupo', label: 'Duque de Grupo', multiplier: 150 },
    { value: 'passe_seco', label: 'Passe Seco', multiplier: 70 },
    { value: 'passe_vai_vem', label: 'Passe Vai e Vem (PV)', multiplier: 35 },
    { value: 'duque_de_dezena', label: 'Duque de Dezena', multiplier: 200 },
    { value: 'terno_de_dezena', label: 'Terno de Dezena', multiplier: 2000 },
];

// --- Collections ---
const SETTINGS_COLLECTION = 'settings';
const LOTTERIES_COLLECTION = 'lotteries';
const RESULTS_COLLECTION = 'results';
const BETS_COLLECTION = 'bets';
const TRANSACTIONS_COLLECTION = 'transactions';


// --- Site Config (Cached) ---
const SITE_CONFIG_DOC_ID = 'site_config';
const settingsDocRef = doc(db, SETTINGS_COLLECTION, SITE_CONFIG_DOC_ID);
let siteConfigCache: any = null;

const invalidateSiteConfigCache = () => siteConfigCache = null;

const getSiteConfig = async (): Promise<any> => {
    if (siteConfigCache) return siteConfigCache;
    try {
        const docSnap = await getDoc(settingsDocRef);
        if (docSnap.exists()) {
            siteConfigCache = docSnap.data();
            return siteConfigCache;
        } else {
             const defaultConfig = {
                dischargeThreshold: 1000,
                homepageCarouselImages: ['https://storage.googleapis.com/monorepo-source-images/d8959957-4589-4c8d-a262-6323a633282b/a658444a-a035-432d-93d3-3c915f719b22.png'],
                appLogoUrl: null,
                betTypes: defaultBetTypes
            };
            await setDoc(settingsDocRef, defaultConfig);
            siteConfigCache = defaultConfig;
            console.log("Created default site config in Firestore.");

            // Check and create discharge user if it doesn't exist
            const dischargeUserQuery = query(collection(db, 'users'), where('role', '==', 'discharge'), limit(1));
            const dischargeUserSnapshot = await getDocs(dischargeUserQuery);
            if (dischargeUserSnapshot.empty) {
                console.log("Discharge user not found. Creating one...");
                try {
                    await signup('Usuário Descarga', 'descarga@bet.com', 'descarga123', 'discharge');
                    console.log("Discharge user created successfully.");
                } catch (e) {
                    // It might fail if another process is creating it, which is fine.
                    console.warn("Could not create discharge user, it might already exist or there was an error:", e);
                }
            }

            return siteConfigCache;
        }
    } catch (error) {
        console.error("Error fetching or creating site config:", error);
        return { dischargeThreshold: 1000, homepageCarouselImages: [], appLogoUrl: null, betTypes: defaultBetTypes };
    }
};

// --- Settings Functions ---
export const getLogo = async (): Promise<string | null> => (await getSiteConfig()).appLogoUrl;
export const setLogo = async (newUrl: string): Promise<void> => {
    await setDoc(settingsDocRef, { appLogoUrl: newUrl }, { merge: true });
    invalidateSiteConfigCache();
};

export const getDischargeThreshold = async (): Promise<number> => (await getSiteConfig()).dischargeThreshold;
export const setDischargeThreshold = async (newThreshold: number): Promise<number> => {
    await setDoc(settingsDocRef, { dischargeThreshold: newThreshold }, { merge: true });
    invalidateSiteConfigCache();
    return newThreshold;
};

export const getHomepageImages = async (): Promise<string[]> => (await getSiteConfig()).homepageCarouselImages || [];
export const addHomepageImage = async (imageUrl: string): Promise<void> => {
    const config = await getSiteConfig();
    const currentImages = config.homepageCarouselImages || [];
    if (!currentImages.includes(imageUrl)) {
        await setDoc(settingsDocRef, { homepageCarouselImages: [...currentImages, imageUrl] }, { merge: true });
    }
    invalidateSiteConfigCache();
};

export const removeHomepageImage = async (imageUrl: string): Promise<void> => {
    const config = await getSiteConfig();
    const currentImages = config.homepageCarouselImages || [];
    const updatedImages = currentImages.filter((url: string) => url !== imageUrl);
    await setDoc(settingsDocRef, { homepageCarouselImages: updatedImages }, { merge: true });
    invalidateSiteConfigCache();
};


export const getDischargeUser = async(): Promise<User | null> => {
    const q = query(collection(db, 'users'), where('role', '==', 'discharge'), limit(1));
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
        return null;
    }
    const userDoc = snapshot.docs[0];
    return { id: userDoc.id, ...userDoc.data() } as User;
}

// --- Lottery Functions ---
const lotteriesCollection = collection(db, LOTTERIES_COLLECTION);

const defaultLotteries: Omit<Lottery, 'id'>[] = [
    {
        name: "Loteria do Rio",
        contests: [
            { id: generateId(), name: "PTM", time: "11:20" },
            { id: generateId(), name: "PT", time: "14:20" },
            { id: generateId(), name: "PTV", time: "16:20" },
            { id: generateId(), name: "PTN", time: "18:20" },
            { id: generateId(), name: "COR", time: "21:20" },
        ],
        betTypes: defaultBetTypes,
    },
    {
        name: "Loteria Nacional",
        contests: [
            { id: generateId(), name: "10h", time: "10:00" },
            { id: generateId(), name: "12h", time: "12:00" },
            { id: generateId(), name: "15h", time: "15:00" },
            { id: generateId(), name: "17h", time: "17:00" },
            { id: generateId(), name: "19h", time: "19:00" },
            { id: generateId(), name: "22h", time: "22:00" },
        ],
        betTypes: defaultBetTypes,
    },
];

async function seedDefaultLotteries() {
    console.log('Seeding default lotteries...');
    const batch = writeBatch(db);
    defaultLotteries.forEach((lottery) => {
        const newDocRef = doc(lotteriesCollection);
        batch.set(newDocRef, lottery);
    });
    await batch.commit();
    console.log('Default lotteries seeded successfully.');
}


export async function getLotteries(): Promise<Lottery[]> {
    const querySnapshot = await getDocs(lotteriesCollection);
    if (querySnapshot.empty) {
        await seedDefaultLotteries();
        const newQuerySnapshot = await getDocs(lotteriesCollection);
        return newQuerySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lottery));
    }
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lottery));
}

export async function getLotteryById(id: string): Promise<Lottery | null> {
    const docRef = doc(db, LOTTERIES_COLLECTION, id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as Lottery : null;
}

export async function createLottery(lottery: Omit<Lottery, 'id'>): Promise<string> {
    const docRef = await addDoc(lotteriesCollection, lottery);
    return docRef.id;
}

export async function updateLottery(id: string, lotteryData: Partial<Lottery>): Promise<void> {
    const docRef = doc(db, LOTTERIES_COLLECTION, id);
    await updateDoc(docRef, lotteryData);
}

export async function deleteLottery(id: string): Promise<void> {
    const docRef = doc(db, LOTTERIES_COLLECTION, id);
    await deleteDoc(docRef);
}


// --- Static & Semi-Static Data ---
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
        if (!group) throw new Error(`Group not found for number ${'number'}`);
        const { numbers, ...rest } = group;
        return rest;
    }
    const groupNumber = Math.ceil(parseInt(lastTwoDigits) / 4);
    const group = animalGroups.find(g => g.group === groupNumber);
    if (!group) {
        throw new Error(`Group not found for number ${'number'}`);
    }
    const { numbers, ...rest } = group;
    return rest;
}


export const getAvailableBetTypes = async (): Promise<BetType[]> => {
    // In a future version, this could read from a dedicated collection
    // to allow dynamic bet types per lottery. For now, it's global.
     const config = await getSiteConfig();
     return config.betTypes || defaultBetTypes;
}

// --- Results Functions ---
const resultsCollection = collection(db, RESULTS_COLLECTION);
export async function addResult(newResult: Omit<Result, 'id'>) {
    const resultDocRef = doc(resultsCollection); // Create a new doc with a random ID
    
    // 1. Save the result
    await setDoc(resultDocRef, newResult);

    // 2. Find all active bets for this contest and date
    const betsQuery = query(
        collection(db, BETS_COLLECTION),
        where('lotteryId', '==', newResult.lotteryId),
        where('contestId', '==', newResult.contestId),
        where('status', '==', 'active')
    );

    const betsSnapshot = await getDocs(betsQuery);
    const activeBets = betsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bet));
    
    if (activeBets.length === 0) {
        console.log("No active bets found for this contest. Nothing to process.");
        return;
    }

    const availableBetTypes = await getAvailableBetTypes();

    // 3. Process each bet within a transaction
    try {
        await runTransaction(db, async (transaction) => {
            for (const bet of activeBets) {
                const betDocRef = doc(db, BETS_COLLECTION, bet.id);
                const betTypeInfo = availableBetTypes.find(bt => bt.label === bet.betType);
                if (!betTypeInfo) continue;

                const { isWinner, prizeMultiplier } = checkWinner(bet, newResult, betTypeInfo);

                if (isWinner) {
                    const prizeAmount = bet.amount * prizeMultiplier;
                    
                    transaction.update(betDocRef, { status: 'won' });

                    // Pay the prize to the user
                    const userRef = doc(db, 'users', bet.userId);
                    const userSnap = await transaction.get(userRef);
                    if (userSnap.exists()) {
                        const newBalance = (userSnap.data().balance || 0) + prizeAmount;
                        transaction.update(userRef, { balance: newBalance });
                    }
                    
                } else {
                    transaction.update(betDocRef, { status: 'lost' });
                }
            }
        });
        console.log(`Processed ${activeBets.length} bets successfully.`);
    } catch (e) {
        console.error("Transaction failed during bet processing: ", e);
        throw new Error("Failed to process winning bets. The result was saved, but payments failed.");
    }
}


function checkWinner(bet: Bet, result: Omit<Result, 'id'>, betType: BetType): { isWinner: boolean; prizeMultiplier: number } {
    const prizeRange = parseInt(bet.prizeRange.split('-').pop() || '1');
    const relevantPrizes = result.prizes.slice(0, prizeRange);

    switch (bet.betType) {
        case 'Milhar':
            return {
                isWinner: relevantPrizes.some(p => p.number === bet.numbers),
                prizeMultiplier: betType.multiplier,
            };
        case 'Centena':
            return {
                isWinner: relevantPrizes.some(p => p.number.slice(-3) === bet.numbers),
                prizeMultiplier: betType.multiplier,
            };
        case 'Dezena':
             return {
                isWinner: relevantPrizes.some(p => p.number.slice(-2) === bet.numbers),
                prizeMultiplier: betType.multiplier,
            };
        case 'Grupo':
            const betGroup = parseInt(bet.numbers);
             return {
                isWinner: relevantPrizes.some(p => p.group === betGroup),
                prizeMultiplier: betType.multiplier,
            };
        case 'Milhar e Centena':
             const winsMilhar = relevantPrizes.some(p => p.number === bet.numbers);
             const winsCentena = relevantPrizes.some(p => p.number.slice(-3) === bet.numbers.slice(-3));
             return {
                isWinner: winsMilhar || winsCentena,
                prizeMultiplier: winsMilhar ? betType.multiplier : 600, // Hardcoded smaller prize
             }
        // TODO: Add logic for other complex bet types (Terno, Duque, etc.)
        default:
            return { isWinner: false, prizeMultiplier: 0 };
    }
}


export async function getResults(date?: string): Promise<Result[]> {
    let q;
    if(date) {
        q = query(resultsCollection, where("date", "==", date));
    } else {
        q = query(resultsCollection, orderBy("date", "desc"), limit(20)); // Get latest 20 if no date
    }
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Result));
}

// --- Bet Functions ---
const betsCollection = collection(db, BETS_COLLECTION);

export async function saveBet(betsToSave: Omit<Bet, 'id' | 'createdAt' | 'pouleId' | 'status' | 'commissionAmount'>[]): Promise<{ pouleId: string }> {
    if (!betsToSave || betsToSave.length === 0) {
        throw new Error("Nenhuma aposta para salvar.");
    }
    
    // Get prerequisites before the transaction
    const firstBet = betsToSave[0];
    const userRef = doc(db, 'users', firstBet.userId);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) throw new Error("Usuário não autenticado ou inválido.");
    const user = userSnap.data() as User;

    const dischargeUserQuery = query(collection(db, 'users'), where('role', '==', 'discharge'), limit(1));
    const dischargeUserSnapshot = await getDocs(dischargeUserQuery);
    if (dischargeUserSnapshot.empty) throw new Error("Usuário de descarga não encontrado.");
    const dischargeUserRef = dischargeUserSnapshot.docs[0].ref;

    const pouleId = Math.floor(10000000000 + Math.random() * 90000000000).toString();
    const createdAt = new Date();
    const currentDischargeThreshold = await getDischargeThreshold();
    const availableBetTypes = await getAvailableBetTypes();

    try {
        await runTransaction(db, async (transaction) => {
            const freshUserSnap = await transaction.get(userRef);
            const freshDischargeUserSnap = await transaction.get(dischargeUserRef);
            if (!freshUserSnap.exists() || !freshDischargeUserSnap.exists()) {
                throw new Error("Usuário ou usuário de descarga não encontrado na transação.");
            }

            const freshUser = freshUserSnap.data() as User;
            let newBalance = freshUser.balance ?? 0;
            let totalCommissionForPoule = 0;
            let totalBetAmountForPoule = 0;

            let dischargeAmount = 0;

            for (const bet of betsToSave) {
                const betTypeInfo = availableBetTypes.find(bt => bt.label === bet.betType);
                const potentialPrize = betTypeInfo ? bet.amount * betTypeInfo.multiplier : 0;
                const status: Bet['status'] = potentialPrize > currentDischargeThreshold ? 'discharged' : 'active';
                
                if (status === 'discharged') {
                    dischargeAmount += bet.amount;
                }
                
                let commissionAmount;
                if (freshUser.role === 'cambista' && freshUser.commission) {
                    commissionAmount = bet.amount * (freshUser.commission / 100);
                    totalCommissionForPoule += commissionAmount;
                }
                
                totalBetAmountForPoule += bet.amount;

                const newBetDocRef = doc(betsCollection);
                const newBet: Omit<Bet, 'id'> = {
                    ...bet,
                    pouleId: pouleId,
                    createdAt: createdAt,
                    status: status,
                    ...(commissionAmount !== undefined && { commissionAmount }),
                };
                transaction.set(newBetDocRef, newBet);
            }

            if (freshUser.role === 'cambista') {
                newBalance += totalCommissionForPoule;
            } else {
                 if (newBalance < totalBetAmountForPoule) {
                    throw new Error("Saldo insuficiente.");
                }
                newBalance -= totalBetAmountForPoule;
            }
            transaction.update(userRef, { balance: newBalance });

            // Update discharge user balance if needed
            if (dischargeAmount > 0) {
                const dischargeUser = freshDischargeUserSnap.data();
                const newDischargeBalance = (dischargeUser.balance || 0) + dischargeAmount;
                transaction.update(dischargeUserRef, { balance: newDischargeBalance });
            }
        });

        return { pouleId };

    } catch (e: any) {
        console.error("Bet saving transaction failed: ", e);
        throw e;
    }
}


export async function cancelBet(betId: string, userId: string, betAmount: number, userRole?: User['role'], userCommission?: number): Promise<void> {
    const betRef = doc(db, 'bets', betId);
    const userRef = doc(db, 'users', userId);

    const betSnap = await getDoc(betRef);
    if (!betSnap.exists()) {
        throw new Error("Aposta não encontrada para cancelamento.");
    }
    const betToCancel = betSnap.data() as Bet;
    if (betToCancel.status !== 'active' && betToCancel.status !== 'discharged') {
        throw new Error("Apenas apostas ativas ou descarregadas podem ser canceladas.");
    }

    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) {
        throw new Error("Usuário da aposta não encontrado.");
    }
    const user = userSnap.data() as User;
    
    await runTransaction(db, async (transaction) => {
        let newBalance = user.balance || 0;
        if (user.role === 'cambista') {
            newBalance -= (betToCancel.commissionAmount || 0);
        } else {
            newBalance += betAmount;
        }

        transaction.update(betRef, { status: 'cancelled' });
        transaction.update(userRef, { balance: newBalance });
    });
}

export async function getBetsByUserId(userId: string): Promise<(Bet & { prize?: number })[]> {
    const q = query(betsCollection, where("userId", "==", userId));
    const querySnapshot = await getDocs(q);

    const allBetTypes = await getAvailableBetTypes();
    const betTypeMap = new Map(allBetTypes.map(bt => [bt.label, bt.multiplier]));

    const bets = querySnapshot.docs.map(doc => {
        const data = doc.data() as Omit<Bet, 'id'>;
        let prize = 0;
        if (data.status === 'won') {
            const multiplier = betTypeMap.get(data.betType) || 0;
            prize = data.amount * multiplier;
        }
        return { 
            id: doc.id, 
            ...data, 
            createdAt: (data.createdAt as Timestamp).toDate(),
            prize: prize > 0 ? prize : undefined,
        } as Bet & { prize?: number };
    });

    // Sort in code to avoid composite index
    return bets.sort((a, b) => (b.createdAt as Date).getTime() - (a.createdAt as Date).getTime());
}

export async function getBetsByPouleId(pouleId: string): Promise<{ bets: (Bet & { prize?: number })[], totalPrize: number }> {
    const q = query(betsCollection, where("pouleId", "==", pouleId));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        throw new Error("Nenhuma aposta encontrada com este número de poule.");
    }

    const allBetTypes = await getAvailableBetTypes();
    const betTypeMap = new Map(allBetTypes.map(bt => [bt.label, bt.multiplier]));

    let totalPrize = 0;
    const bets = querySnapshot.docs.map(doc => {
        const data = doc.data() as Bet;
        let prize = 0;
        if (data.status === 'won') {
            const multiplier = betTypeMap.get(data.betType) || 0;
            prize = data.amount * multiplier;
            totalPrize += prize;
        }
        return { 
            id: doc.id, 
            ...data, 
            createdAt: (data.createdAt as Timestamp).toDate(),
            prize 
        };
    });

    return { bets, totalPrize };
}

export async function getAllBets(count: number = 5): Promise<Bet[]> {
    const q = query(betsCollection, orderBy("createdAt", "desc"), limit(count));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return { 
            id: doc.id, 
            ...data, 
            createdAt: (data.createdAt as Timestamp).toDate()
        } as Bet;
    });
}

export async function getBetsByCambistaAndDateRange(email: string, startDateString: string, endDateString: string): Promise<Bet[]> {
    // 1. Find user by email
    const userQuery = query(collection(db, 'users'), where('email', '==', email), where('role', '==', 'cambista'), limit(1));
    const userSnapshot = await getDocs(userQuery);

    if (userSnapshot.empty) {
        throw new Error(`Nenhum cambista encontrado com o email: ${email}`);
    }
    const userId = userSnapshot.docs[0].id;

    // 2. Query bets by userId and date range
    const start = new Date(startDateString);
    start.setUTCHours(0, 0, 0, 0);
    const end = new Date(endDateString);
    end.setUTCHours(23, 59, 59, 999);

    const betsQuery = query(
        betsCollection, 
        where('userId', '==', userId),
        where('createdAt', '>=', Timestamp.fromDate(start)),
        where('createdAt', '<=', Timestamp.fromDate(end))
    );
    
    const betsSnapshot = await getDocs(betsQuery);

    const bets = betsSnapshot.docs.map(doc => {
         const data = doc.data();
        return { 
            id: doc.id, 
            ...data, 
            createdAt: (data.createdAt as Timestamp).toDate()
        } as Bet;
    });

    // Sort in code as we can't have multiple inequality filters
    return bets.sort((a, b) => (b.createdAt as Date).getTime() - (a.createdAt as Date).getTime());
}


export async function getDischargedBets(): Promise<{ bets: Bet[], totalAmount: number }> {
    const q = query(betsCollection, where("status", "in", ["discharged", "cancelled"]));
    const querySnapshot = await getDocs(q);
    
    // Get the discharge user's balance, which represents the total amount at risk.
    const dischargeUser = await getDischargeUser();
    const totalAmount = dischargeUser?.balance ?? 0;

    const bets = querySnapshot.docs.map(doc => {
        const data = doc.data() as Omit<Bet, 'id'>;
        return { 
            id: doc.id, 
            ...data, 
            createdAt: (data.createdAt as Timestamp).toDate()
        } as Bet;
    }).sort((a, b) => (b.createdAt as Date).getTime() - (a.createdAt as Date).getTime()); // Sort manually after fetching
    
    return { bets, totalAmount };
}

export async function getWonBets(): Promise<Bet[]> {
    const q = query(betsCollection, where("status", "==", "won"));
    const querySnapshot = await getDocs(q);
    const bets = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return { 
            id: doc.id, 
            ...data, 
            createdAt: (data.createdAt as Timestamp).toDate()
        } as Bet;
    });
    // Sort in code to avoid composite index
    return bets.sort((a, b) => (b.createdAt as Date).getTime() - (a.createdAt as Date).getTime());
}

/**
 * Gets stats about paid prizes from Firestore.
 * @returns An object with the total amount of prizes paid.
 */
export async function getPrizesStats(): Promise<{ totalPrizesPaid: number }> {
    const allBetTypes = await getAvailableBetTypes();
    const betTypeMap = new Map(allBetTypes.map(bt => [bt.label, bt.multiplier]));

    const wonBetsQuery = query(betsCollection, where('status', '==', 'won'));
    const wonBetsSnapshot = await getDocs(wonBetsQuery);

    let totalPrizesPaid = 0;
    wonBetsSnapshot.forEach(doc => {
        const bet = doc.data() as Bet;
        const multiplier = betTypeMap.get(bet.betType) || 0;
        totalPrizesPaid += bet.amount * multiplier;
    });

    return { totalPrizesPaid };
}


/**
 * Gets stats about all bets from Firestore.
 * @returns An object with the total amount and count of all bets (excluding cancelled).
 */
export async function getBetsStats(): Promise<{ totalBetsValue: number, totalBetsCount: number }> {
    const q = query(betsCollection, where('status', 'not-in', ['cancelled', 'discharged']));
    const querySnapshot = await getDocs(q);

    let totalBetsValue = 0;
    querySnapshot.forEach(doc => {
        totalBetsValue += (doc.data().amount || 0);
    });

    const totalBetsCount = querySnapshot.size;

    return { totalBetsValue, totalBetsCount };
}


/**
 * Gets stats about commissions paid to cambistas.
 * @returns An object with the total commission amount.
 */
export async function getCommissionStats(): Promise<{ totalCommissionPaid: number }> {
    const allBetsQuery = query(betsCollection, where("status", "!=", "cancelled"));
    const allBetsSnapshot = await getDocs(allBetsQuery);

    let totalCommissionPaid = 0;
    allBetsSnapshot.forEach(doc => {
        const bet = doc.data() as Bet;
        if (bet.commissionAmount) {
             totalCommissionPaid += bet.commissionAmount;
        }
    });
    
    return { totalCommissionPaid };
}


/**
 * Gets a financial report for a specific user (cambista) within a date range.
 * This function fetches all bets for the user and filters them in memory.
 * @returns An object with total bets, prizes, commission, and balance.
 */
export async function getFinancialReport(userId: string, startDateString: string, endDateString: string): Promise<{ totalBets: number, totalPrizes: number, totalCommission: number, balance: number }> {
    const allUserBets = await getBetsByUserId(userId);

    const start = new Date(startDateString);
    start.setUTCHours(0, 0, 0, 0);

    const end = new Date(endDateString);
    end.setUTCHours(23, 59, 59, 999);
    
    const betsInPeriod = allUserBets.filter(bet => {
        const betDate = bet.createdAt as Date; 
        return betDate >= start && betDate <= end && bet.status !== 'cancelled';
    });
    
    let totalBets = 0;
    let totalPrizes = 0;
    let totalCommissionInPeriod = 0;
    
    betsInPeriod.forEach(bet => {
        totalBets += bet.amount;
        if (bet.status === 'won' && bet.prize) {
            totalPrizes += bet.prize;
        }
        totalCommissionInPeriod += bet.commissionAmount || 0;
    });

    const balance = totalBets - totalPrizes - totalCommissionInPeriod;

    return {
        totalBets,
        totalPrizes,
        totalCommission: totalCommissionInPeriod,
        balance
    };
}

/**
 * Gets a financial report for a specific cambista by email for the admin.
 * @returns An object with total bets, prizes, commission, and balance.
 */
export async function getFinancialReportForAdmin(email: string, startDateString: string, endDateString: string): Promise<{ totalBets: number, totalPrizes: number, totalCommission: number, balance: number }> {
    // 1. Find user by email
    const userQuery = query(collection(db, 'users'), where('email', '==', email), where('role', '==', 'cambista'), limit(1));
    const userSnapshot = await getDocs(userQuery);

    if (userSnapshot.empty) {
        throw new Error(`Nenhum cambista encontrado com o email: ${email}`);
    }
    const userId = userSnapshot.docs[0].id;

    // 2. Reuse the existing getFinancialReport function
    return await getFinancialReport(userId, startDateString, endDateString);
}



/**
 * Closes the cash register for a cambista, setting their balance to 0.
 * @param userId The ID of the cambista.
 * @returns The updated user object.
 */
export async function closeCashRegister(userId: string): Promise<User> {
    const userRef = doc(db, 'users', userId);
    
    // In a real app, you would create a closing transaction record here.
    // For now, we just reset the balance.
    await updateDoc(userRef, { balance: 0 });

    const updatedUserSnap = await getDoc(userRef);
    if (!updatedUserSnap.exists()) {
        throw new Error("Failed to get updated user data after closing cash register.");
    }
    
    // This is not a full user object but has the necessary fields.
    // The component will re-fetch the full user object.
    return (await getUsers([userId]))[0] as User;
}

/**
 * Deletes all bets and results and resets all user balances to 0.
 */
export async function resetSystemData(): Promise<void> {
    const betsRef = collection(db, BETS_COLLECTION);
    const resultsRef = collection(db, RESULTS_COLLECTION);
    const usersRef = collection(db, 'users');

    try {
        await runTransaction(db, async (transaction) => {
            // Delete all bets
            const betsSnapshot = await getDocs(betsRef);
            betsSnapshot.forEach(doc => transaction.delete(doc.ref));

            // Delete all results
            const resultsSnapshot = await getDocs(resultsRef);
            resultsSnapshot.forEach(doc => transaction.delete(doc.ref));

            // Reset all user balances
            const usersSnapshot = await getDocs(usersRef);
            usersSnapshot.forEach(userDoc => {
                // Do not reset the balance for the 'discharge' user
                if (userDoc.data().role !== 'discharge') {
                    transaction.update(userDoc.ref, { balance: 0 });
                }
            });
        });
        console.log("System data has been reset successfully.");
    } catch (error) {
        console.error("Error resetting system data:", error);
        throw new Error("Falha ao limpar os dados do sistema.");
    }
}


// --- Transactions Functions ---
const transactionsCollection = collection(db, TRANSACTIONS_COLLECTION);

export async function getTransactionsByUserId(userId: string): Promise<Transaction[]> {
    const q = query(transactionsCollection, where("userId", "==", userId), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return { 
            id: doc.id, 
            ...data, 
            createdAt: (data.createdAt as Timestamp).toDate()
        } as Transaction;
    });
}
