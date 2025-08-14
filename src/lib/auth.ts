
import { User } from './types';

// This is a mock database of users.
// In a real application, you would fetch this from a database.
export let users: User[] = [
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
export function login(email: string, password_input: string): User {
  const user = users.find(u => u.email === email);
  if (user && user.password === password_input) {
    // Return a copy of the user object without the password
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  throw new Error("Credenciais inválidas. Por favor, tente novamente.");
}

export function signup(name: string, email: string, password_input: string): User {
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        throw new Error("Este email já está cadastrado.");
    }

    const newUser: User = {
        id: `user-${Date.now()}`,
        name,
        email,
        password: password_input,
        role: 'user',
        balance: 0,
    };

    users.push(newUser);
    
    // Return a copy of the user object without the password
    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
}


export function updateUserBalance(userId: string, newBalance: number): Omit<User, 'password'> | null {
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
        console.error("Usuário não encontrado para atualização de saldo.");
        return null;
    }
    users[userIndex].balance = newBalance;
    
    // In a real app, you'd save this to the DB.
    // For session storage, the calling function will handle it.
    
    const { password, ...userWithoutPassword } = users[userIndex];
    return userWithoutPassword;
}
