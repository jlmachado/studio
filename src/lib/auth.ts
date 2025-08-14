
import { User } from './types';
// import { db } from './firebase';
// import { collection, query, where, getDocs, addDoc, doc, updateDoc, getDoc } from 'firebase/firestore';

// Mock database in memory
let mockUsers: User[] = [
    {
        id: '1',
        name: 'Admin Jão',
        email: 'jao-lm@hotmail.com',
        password: '123456',
        role: 'admin',
        balance: 10000,
    },
    {
        id: '2',
        name: 'Usuário de Teste',
        email: 'user@test.com',
        password: 'password',
        role: 'user',
        balance: 500,
    },
     {
        id: '3',
        name: 'Conta de Descarga',
        email: 'discharge@test.com',
        password: 'password',
        role: 'discharge',
        balance: 99999,
    },
];
let nextUserId = 4;


/**
 * Mock login function.
 * @param email The user's email.
 * @param password The user's password.
 * @returns The user object if login is successful, otherwise throws an error.
 */
export async function login(email: string, password_input: string): Promise<Omit<User, 'password'>> {
    console.log("Attempting mock login for:", email);
    const user = mockUsers.find(u => u.email === email);

    if (!user) {
        throw new Error("Nenhum usuário encontrado com este e-mail.");
    }

    if (user.password !== password_input) {
        throw new Error("Senha incorreta. Por favor, tente novamente.");
    }
    
    // Return a copy of the user object without the password
    const { password, ...userWithoutPassword } = user;
    console.log("Mock login successful for:", userWithoutPassword);
    return userWithoutPassword;
}

/**
 * Mock signup function.
 * @param name The user's name.
 * @param email The user's email.
 * @param password_input The user's password.
 * @returns The newly created user object.
 */
export async function signup(name: string, email: string, password_input: string): Promise<User> {
    console.log("Attempting mock signup for:", email);
    if (mockUsers.some(u => u.email === email)) {
        throw new Error("Este email já está cadastrado.");
    }

    const newUser: User = {
        id: String(nextUserId++),
        name,
        email,
        password: password_input,
        role: 'user',
        balance: 0,
    };

    mockUsers.push(newUser);
    
    // Return a copy of the user object without the password
    const { password, ...userWithoutPassword } = newUser;
    console.log("Mock signup successful for:", userWithoutPassword);
    return userWithoutPassword;
}

/**
 * Mock function to update user balance.
 * @param userId The user's ID.
 * @param newBalance The new balance.
 * @returns The updated user object or null if not found.
 */
export async function updateUserBalance(userId: string, newBalance: number): Promise<Omit<User, 'password'> | null> {
    const user = mockUsers.find(u => u.id === userId);
    if (user) {
        user.balance = newBalance;
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }
    return null;
}

/**
 * Mock function to get all users.
 * @returns An array of all users.
 */
export async function getUsers(): Promise<User[]> {
    // Return users without passwords
    return mockUsers.map(u => {
        const { password, ...userWithoutPassword } = u;
        return userWithoutPassword;
    });
}
