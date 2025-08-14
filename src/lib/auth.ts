
import { User } from './types';

// This is a mock database of users.
// In a real application, you would fetch this from a database.
export const users: User[] = [
  { id: '1', name: 'Admin User', email: 'jao-lm@hotmail.com', role: 'admin', balance: 1000.00 },
  { id: '2', name: 'Regular User', email: 'user@example.com', role: 'user', balance: 150.75 },
  { id: 'descarga-user', name: 'Descarga', email: 'descarga@bet.com', role: 'discharge', balance: 0},
];

const passwords = new Map<string, string>([
    ['jao-lm@hotmail.com', '123456'],
    ['user@example.com', 'password123'],
    ['descarga@bet.com', 'descarga']
]);

/**
 * Mock login function.
 * @param email The user's email.
 * @param password The user's password.
 * @returns The user object if login is successful, otherwise null.
 */
export function login(email: string, password_input: string): User {
  const user = users.find(u => u.email === email);
  if (user && passwords.get(email) === password_input) {
    return user;
  }
  throw new Error("Credenciais inválidas. Por favor, tente novamente.");
}

export function updateUserBalance(userId: string, newBalance: number): User | null {
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
        console.error("Usuário não encontrado para atualização de saldo.");
        return null;
    }
    users[userIndex].balance = newBalance;
    
    // In a real app, you'd save this to the DB.
    // For session storage, the calling function will handle it.
    
    return users[userIndex];
}
