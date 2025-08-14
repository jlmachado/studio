
import { User } from './types';
import { db } from './firebase';
import { collection, query, where, getDocs, addDoc, doc, updateDoc, getDoc } from 'firebase/firestore';

// In a real application, you would fetch this from a database.
// This is now a seed/initial data if the users collection is empty.
export const initialUsers: User[] = [
  { id: '1', name: 'Admin User', email: 'jao-lm@hotmail.com', password: '123456', role: 'admin', balance: 1000.00 },
  { id: '2', name: 'Regular User', email: 'user@example.com', password: 'password123', role: 'user', balance: 150.75 },
  { id: 'descarga-user', name: 'Descarga', email: 'descarga@bet.com', password: 'descarga', role: 'discharge', balance: 0},
];


/**
 * Mock login function.
 * @param email The user's email.
 * @param password The user's password.
 * @returns The user object if login is successful, otherwise null.
 */
export async function login(email: string, password_input: string): Promise<User> {
    const usersRef = collection(db, "users");
    const q = query(usersRef, where("email", "==", email));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        throw new Error("Credenciais inválidas. Por favor, tente novamente.");
    }
    
    const userDoc = querySnapshot.docs[0];
    const user = userDoc.data() as User;
    user.id = userDoc.id;

    if (user && user.password === password_input) {
        // Return a copy of the user object without the password
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }
    throw new Error("Credenciais inválidas. Por favor, tente novamente.");
}

export async function signup(name: string, email: string, password_input: string): Promise<User> {
    const usersRef = collection(db, "users");
    const q = query(usersRef, where("email", "==", email));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
        throw new Error("Este email já está cadastrado.");
    }

    const newUser: Omit<User, 'id'> = {
        name,
        email,
        password: password_input,
        role: 'user',
        balance: 0,
    };

    const docRef = await addDoc(usersRef, newUser);
    
    // Return a copy of the user object without the password
    const { password, ...userWithoutPassword } = newUser;
    return { ...userWithoutPassword, id: docRef.id };
}


export async function updateUserBalance(userId: string, newBalance: number): Promise<Omit<User, 'password'> | null> {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      balance: newBalance
    });
    
    const updatedDoc = await getDoc(userRef);
    if (!updatedDoc.exists()) {
        return null;
    }

    const updatedUser = updatedDoc.data() as User;
    const { password, ...userWithoutPassword } = updatedUser;
    return { ...userWithoutPassword, id: updatedDoc.id };
}

export async function getUsers(): Promise<User[]> {
    const usersRef = collection(db, "users");
    const querySnapshot = await getDocs(usersRef);
    return querySnapshot.docs.map(doc => {
        const data = doc.data();
        const { password, ...userWithoutPassword } = data;
        return { ...userWithoutPassword, id: doc.id } as User;
    });
}
