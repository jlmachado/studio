
import type { Extraction, AnimalGroup, Result, Bet, Transaction, User, Contest } from './types';
import { db } from './firebase';
import { collection, doc, getDoc, setDoc, addDoc, getDocs, query, where, updateDoc, orderBy, limit, startAfter, documentId,getCountFromServer } from 'firebase/firestore';

// Configuration for site settings stored in Firestore
const SETTINGS_COLLECTION = 'settings';
const SITE_CONFIG_DOC_ID = 'site_config';

const settingsDocRef = doc(db, SETTINGS_COLLECTION, SITE_CONFIG_DOC_ID);

// --- Cached Site Config ---
let siteConfigCache: any = null;

// Function to invalidate the cache when settings are updated
const invalidateSiteConfigCache = () => {
    siteConfigCache = null;
};

const getSiteConfig = async (): Promise<any> => {
    if (siteConfigCache) {
        return siteConfigCache;
    }

    try {
        const docSnap = await getDoc(settingsDocRef);
        if (docSnap.exists()) {
            siteConfigCache = docSnap.data();
            return siteConfigCache;
        } else {
            const defaultConfig = {
                dischargeThreshold: 1000,
                homepageCarouselImages: ['https://storage.googleapis.com/monorepo-source-images/d8959957-4589-4c8d-a262-6323a633282b/a658444a-a035-432d-93d3-3c915f719b22.png'],
                appLogoUrl: null 
            };
            await setDoc(settingsDocRef, defaultConfig);
            siteConfigCache = defaultConfig;
            console.log("Created default site config in Firestore.");
            return siteConfigCache;
        }
    } catch (error) {
        console.error("Error fetching or creating site config:", error);
        // Fallback default config if there was an error
        return {
            dischargeThreshold: 1000,
            homepageCarouselImages: [],
            appLogoUrl: null 
        };
    }
};




export const getLogo = async (): Promise<string | null> => {
    const config = await getSiteConfig();
    return config.appLogoUrl;
};

export const setLogo = async (newUrl: string): Promise<void> => {
    await setDoc(settingsDocRef, { appLogoUrl: newUrl }, { merge: true });
    invalidateSiteConfigCache();
};

export const setDischargeThreshold = async (newThreshold: number): Promise<number> => {
    await setDoc(settingsDocRef, { dischargeThreshold: newThreshold }, { merge: true });
    invalidateSiteConfigCache();
    return newThreshold;
};

export const getDischargeThreshold = async (): Promise<number> => {
    const config = await getSiteConfig();
    return config.dischargeThreshold;
};

export const getHomepageImages = async (): Promise<string[]> => {
    const config = await getSiteConfig();
    return config.homepageCarouselImages || [];
};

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

const _extractions: Extraction[] = [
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

export async function getExtractions(): Promise<Extraction[]> {
    // In a real app, this would fetch from Firestore.
    // For now, we return the static data.
    return Promise.resolve(_extractions);
}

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

const resultsCollection = collection(db, 'results');

export async function addResult(newResult: Omit<Result, 'id'>) {
    const resultDocRef = doc(resultsCollection, newResult.contestId);
    await setDoc(resultDocRef, newResult);
    // In a real app, you'd also process winning bets here.
}

export async function getResults(): Promise<Result[]> {
    const querySnapshot = await getDocs(resultsCollection);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Result));
}

const betsCollection = collection(db, 'bets');

export async function saveBet(betsToSave: Omit<Bet, 'id' | 'createdAt' | 'pouleId' | 'status'>[]): Promise<{ pouleId: string }> {
    const pouleId = `POULE-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    const createdAt = new Date();
    
    const currentDischargeThreshold = await getDischargeThreshold();

    for (const bet of betsToSave) {
        const betTypeInfo = betTypes.find(bt => bt.label === bet.betType);
        const potentialPrize = betTypeInfo ? bet.amount * betTypeInfo.multiplier : 0;
        const status: Bet['status'] = potentialPrize > currentDischargeThreshold ? 'discharged' : 'active';
        
        const newBet: Omit<Bet, 'id'> = {
            ...bet,
            pouleId: pouleId,
            createdAt: createdAt,
            status: status
        };
        await addDoc(betsCollection, newBet);
    }

    return { pouleId };
}

export async function cancelBet(betId: string): Promise<Bet | null> {
    const betRef = doc(db, 'bets', betId);
    const betSnap = await getDoc(betRef);
    
    if (!betSnap.exists()) {
        throw new Error("Aposta não encontrada para cancelamento.");
    }

    const betToCancel = betSnap.data() as Bet;
    
    if (betToCancel.status === 'cancelled') {
        throw new Error("Esta aposta já foi cancelada.");
    }
    
    await updateDoc(betRef, { status: 'cancelled' });
    
    return { ...betToCancel, id: betId, status: 'cancelled' };
}


export async function getBetsByUserId(userId: string, lastVisibleBet?: Bet): Promise<{ bets: Bet[], lastVisible: any }> {
    const BATCH_SIZE = 10;
    
    let q = query(
        betsCollection, 
        where("userId", "==", userId), 
        orderBy("createdAt", "desc"),
        limit(BATCH_SIZE)
    );

    if (lastVisibleBet) {
         const lastVisibleDoc = await getDoc(doc(betsCollection, lastVisibleBet.id));
         q = query(q, startAfter(lastVisibleDoc));
    }

    const querySnapshot = await getDocs(q);
    const bets = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return { 
            id: doc.id, 
            ...data, 
            createdAt: data.createdAt.toDate() 
        } as Bet;
    });

    const lastVisible = querySnapshot.docs[querySnapshot.docs.length - 1];

    return { bets, lastVisible };
}

export async function getAllBets(): Promise<Bet[]> {
    const q = query(betsCollection, orderBy("createdAt", "desc"), limit(5)); // Limit to last 5 for performance
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return { 
            id: doc.id, 
            ...data, 
            createdAt: data.createdAt.toDate() 
        } as Bet;
    });
}

export async function getDischargedBets(): Promise<{ bets: Bet[], totalAmount: number }> {
    const q = query(betsCollection, where("status", "in", ["discharged", "cancelled"]), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    
    let totalAmount = 0;
    const bets = querySnapshot.docs.map(doc => {
        const data = doc.data() as Omit<Bet, 'id'>;
        if (data.status === 'discharged') {
            totalAmount += data.amount;
        }
        return { 
            id: doc.id, 
            ...data, 
            createdAt: data.createdAt.toDate() 
        } as Bet;
    });
    
    return { bets, totalAmount };
}

const transactionsCollection = collection(db, 'transactions');

export async function getTransactionsByUserId(userId: string): Promise<Transaction[]> {
    const q = query(transactionsCollection, where("userId", "==", userId), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return { 
            id: doc.id, 
            ...data, 
            createdAt: data.createdAt.toDate() 
        } as Transaction;
    });
}

const usersCollection = collection(db, 'users');

export async function getUserStats(): Promise<{ totalClients: number, totalCambistas: number, totalUserBalance: number }> {
    const clientsQuery = query(usersCollection, where('role', '==', 'user'));
    const cambistasQuery = query(usersCollection, where('role', '==', 'cambista'));
    
    const clientSnapshot = await getCountFromServer(clientsQuery);
    const cambistaSnapshot = await getCountFromServer(cambistasQuery);
    
    const totalClients = clientSnapshot.data().count;
    const totalCambistas = cambistaSnapshot.data().count;

    // Calculating total balance still requires fetching the documents.
    // This is less efficient but necessary if the balance is needed.
    // For now, we only need the counts, which is much faster.
    // If balance is needed later, this part can be uncommented.
    let totalUserBalance = 0;
    if (totalClients > 0) {
        const usersSnapshot = await getDocs(clientsQuery);
        totalUserBalance = usersSnapshot.docs.reduce((acc, doc) => acc + (doc.data().balance || 0), 0);
    }
    
    return { totalClients, totalCambistas, totalUserBalance };
}

    

    
