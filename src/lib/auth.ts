

import { User } from './types';
import { db } from './firebase';
import { collection, query, where, getDocs, addDoc, doc, updateDoc, getDoc, DocumentData, QueryDocumentSnapshot, limit, documentId, getCountFromServer, deleteDoc } from 'firebase/firestore';

const usersCollection = collection(db, 'users');

export const userFromDoc = (doc: QueryDocumentSnapshot | DocumentData): User => {
    const data = doc.data();
    const balance = data.balance ?? 0;
    const commission = data.commission ?? 0;

    return {
        id: doc.id,
        name: data.name,
        email: data.email,
        role: data.role,
        balance: typeof balance === 'string' ? parseFloat(balance) : balance,
        commission: typeof commission === 'string' ? parseFloat(commission) : commission,
        password: data.password, // Include password for verification
        cashClosingPassword: data.cashClosingPassword, // Include cash closing password
    };
};


/**
 * Firebase login function.
 * @param email The user's email.
 * @param password The user's password.
 * @returns The user object if login is successful, otherwise throws an error.
 */
export async function login(email: string, password_input: string): Promise<Omit<User, 'password'>> {
    console.log("Attempting Firebase login for:", email);
    const q = query(usersCollection, where("email", "==", email));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        throw new Error("Nenhum usuário encontrado com este e-mail.");
    }

    const userDoc = querySnapshot.docs[0];
    const user = userDoc.data();

    // In a real app, passwords should be hashed. For this project, we compare plain text.
    if (user.password !== password_input) {
        throw new Error("Senha incorreta. Por favor, tente novamente.");
    }
    
    console.log("Firebase login successful for:", user.email);
    const userData = userFromDoc(userDoc);
    const { password, ...userToReturn } = userData; // Exclude password from return value
    return userToReturn;
}


/**
 * Verifies a user's password against the one stored in Firestore.
 * @param userId The user's ID.
 * @param passwordToCheck The password to verify.
 * @returns True if the password is correct, false otherwise.
 */
export async function verifyPassword(userId: string, passwordToCheck: string): Promise<boolean> {
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
        throw new Error("Usuário não encontrado.");
    }

    const user = userSnap.data();
    return user.password === passwordToCheck;
}

/**
 * Verifies a cambista's cash closing password.
 * @param userId The cambista's ID.
 * @param passwordToCheck The password to verify.
 * @returns True if the password is correct, false otherwise.
 */
export async function verifyCashClosingPassword(userId: string, passwordToCheck: string): Promise<boolean> {
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
        throw new Error("Usuário não encontrado.");
    }

    const user = userSnap.data() as User;
    if (user.role !== 'cambista') {
        throw new Error("Este usuário não é um cambista.");
    }
    
    if (!user.cashClosingPassword) {
         throw new Error("Nenhuma senha de fechamento de caixa foi configurada para este cambista.");
    }

    return user.cashClosingPassword === passwordToCheck;
}


/**
 * Firebase signup function.
 * @param name The user's name.
 * @param email The user's email.
 * @param password_input The user's password.
 * @returns The newly created user object.
 */
export async function signup(name: string, email: string, password_input: string, role: User['role'] = 'user', commission?: number, cashClosingPassword?: string): Promise<Omit<User, 'password'>> {
    console.log("Attempting Firebase signup for:", email);
    
    const emailQuery = query(usersCollection, where("email", "==", email));
    const emailQuerySnapshot = await getDocs(emailQuery);

    if (!emailQuerySnapshot.empty) {
        throw new Error("Este email já está cadastrado.");
    }

    // Check if this is the first user
    const allUsersQuery = query(usersCollection, limit(1));
    const allUsersSnapshot = await getDocs(allUsersQuery);
    const isFirstUser = allUsersSnapshot.empty;

    const newUserRole = isFirstUser ? 'admin' : role;

    const newUser: Omit<User, 'id'> = {
        name,
        email,
        password: password_input,
        role: newUserRole,
        balance: 0,
        ...(newUserRole === 'cambista' && { 
            commission: commission || 0,
            cashClosingPassword: cashClosingPassword || ''
        }),
    };

    const docRef = await addDoc(usersCollection, newUser);
    
    const { password, ...userWithoutPassword } = newUser;
    console.log(`Firebase signup successful for: ${email}. Role: ${newUserRole}`);
    return { ...userWithoutPassword, id: docRef.id };
}

/**
 * Firebase function to update user balance.
 * @param userId The user's ID.
 * @param newBalance The new balance.
 * @returns The updated user object or null if not found.
 */
export async function updateUserBalance(userId: string, newBalance?: number): Promise<Omit<User, 'password'> | null> {
    const userRef = doc(db, "users", userId);
    
    if(newBalance !== undefined) {
         await updateDoc(userRef, { balance: newBalance });
    }

    const updatedUserSnap = await getDoc(userRef);
    if (updatedUserSnap.exists()) {
        const userData = userFromDoc(updatedUserSnap);
        const { password, ...userToReturn } = userData; // Exclude password from return value
        return userToReturn;
    }
    return null;
}

/**
 * Firebase function to get all users or a subset by IDs.
 * @returns An array of users.
 */
export async function getUsers(ids?: string[]): Promise<User[]> {
    let q;
    if (ids && ids.length > 0) {
        // Fetch specific users by their IDs
        // Firestore 'in' queries are limited to 30 items.
        // For larger arrays, you'd need to batch the requests.
        const idBatches: string[][] = [];
        for (let i = 0; i < ids.length; i += 30) {
            idBatches.push(ids.slice(i, i + 30));
        }

        const userPromises = idBatches.map(batch => {
            const batchQuery = query(usersCollection, where(documentId(), 'in', batch));
            return getDocs(batchQuery);
        });

        const userSnapshots = await Promise.all(userPromises);
        const users = userSnapshots.flatMap(snapshot => {
             return snapshot.docs.map(d => {
                const userData = userFromDoc(d) as User;
                const { password, ...userToReturn } = userData;
                return userToReturn;
            });
        });
        return users;

    } else {
        // Fetch all users (can be slow, use with caution in production)
        q = query(usersCollection);
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => {
            const userData = userFromDoc(doc) as User;
            const { password, ...userToReturn } = userData;
            return userToReturn;
        });
    }
}


/**
 * Gets optimized user stats from Firestore.
 * @returns An object with counts and total balance.
 */
export async function getUserStats(): Promise<{ totalClients: number, totalCambistas: number, totalUserBalance: number }> {
    const clientsQuery = query(usersCollection, where('role', 'in', ['user', 'admin']));
    const cambistasQuery = query(usersCollection, where('role', '==', 'cambista'));
    
    // Using getCountFromServer is much faster than fetching all documents.
    const clientSnapshot = await getCountFromServer(clientsQuery);
    const cambistaSnapshot = await getCountFromServer(cambistasQuery);
    
    const totalClients = clientSnapshot.data().count;
    const totalCambistas = cambistaSnapshot.data().count;

    // Calculating total balance still requires fetching the documents.
    // This is less efficient but necessary. We only fetch client balances.
    let totalUserBalance = 0;
    if (totalClients > 0) {
        const usersSnapshot = await getDocs(clientsQuery);
        totalUserBalance = usersSnapshot.docs.reduce((acc, doc) => acc + (doc.data().balance || 0), 0);
    }
    
    return { totalClients, totalCambistas, totalUserBalance };
}


/**
 * Firebase function to get a single user by ID.
 * @returns A single user.
 */
export async function getUserById(id: string): Promise<User | undefined> {
     const userRef = doc(db, "users", id);
     const userSnap = await getDoc(userRef);

     if (userSnap.exists()) {
         return userFromDoc(userSnap) as User;
     }
     return undefined;
}

/**
 * Firebase function to update user data.
 */
export async function updateUser(id: string, data: Partial<Omit<User, 'id'>>): Promise<Omit<User, 'password'> | null> {
    const userRef = doc(db, "users", id);
    
    const updateData: any = { ...data };

    // Remove password field if it's empty to avoid overwriting with blank
    if ('password' in updateData && !updateData.password) {
        delete updateData.password;
    }
    
    if ('cashClosingPassword' in updateData && !updateData.cashClosingPassword) {
        delete updateData.cashClosingPassword;
    }

    if (data.role !== 'cambista') {
        updateData.commission = null;
        updateData.cashClosingPassword = null;
    }

    await updateDoc(userRef, updateData);
    
    const updatedUserSnap = await getDoc(userRef);
    if(updatedUserSnap.exists()) {
        const userData = userFromDoc(updatedUserSnap);
        const { password, cashClosingPassword, ...userToReturn } = userData; // Exclude passwords from return value
        return userToReturn;
    }
    return null;
}

/**
 * Deletes a user from Firestore.
 * @param userId The ID of the user to delete.
 */
export async function deleteUser(userId: string): Promise<void> {
    const userRef = doc(db, 'users', userId);
    await deleteDoc(userRef);
}
