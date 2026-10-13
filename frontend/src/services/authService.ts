import { storageService } from './storageService';
import { User } from '../types';

export const authService = {
  async login(email: string): Promise<User> {
    const user: User = {
      id: 'usr_' + Date.now(),
      name: email.split('@')[0],
      email: email.trim(),
    };
    await storageService.setSession(user);
    return user;
  },

  async signup(name: string, email: string): Promise<User> {
    const user: User = {
      id: 'usr_' + Date.now(),
      name: name.trim(),
      email: email.trim(),
    };
    await storageService.setSession(user);
    return user;
  },

  async logout(): Promise<void> {
    await storageService.clearSession();
  },

  async getCurrentUser(): Promise<User | null> {
    return await storageService.getSession();
  },
};
