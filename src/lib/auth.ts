
import { User } from './types';

// This is a mock database of users.
// In a real application, you would fetch this from a database.
const users: User[] = [
  { id: '1', name: 'Admin User', email: 'jao-lm@hotmail.com', role: 'admin' },
  { id: '2', name: 'Regular User', email: 'user@example.com', role: 'user' },
];

const passwords = new Map<string, string>([
    ['jao-lm@hotmail.com', '123456'],
    ['user@example.com', 'password123']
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
