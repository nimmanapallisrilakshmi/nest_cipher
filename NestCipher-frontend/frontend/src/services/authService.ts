import { api } from './api';
import { storageService } from './storageService';
import { User } from '../types';

export const authService = {
  async login(email: string, password: string): Promise<User> {
    const response = await api.post('/auth/login', {
      email: email.trim(),
      password,
    });
    
    const { access_token, user } = response.data;
    if (access_token) {
      await storageService.setToken(access_token);
    }
    
    const userProfile: User = {
      id: user.id,
      name: user.name,
      email: user.email,
    };
    
    await storageService.setSession(userProfile);
    return userProfile;
  },

  async signup(name: string, email: string, password: string): Promise<User> {
    // 1. Register user
    await api.post('/auth/register', {
      name: name.trim(),
      email: email.trim(),
      password,
    });

    // 2. Automatically log in after registration
    return await this.login(email, password);
  },

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      // Ignore network errors on logout
    } finally {
      await storageService.clearSession();
    }
  },

  async getCurrentUser(): Promise<User | null> {
    const token = await storageService.getToken();
    if (!token) {
      return null;
    }

    try {
      const response = await api.get('/auth/me');
      const user = response.data;
      const userProfile: User = {
        id: user.id,
        name: user.name,
        email: user.email,
      };
      await storageService.setSession(userProfile);
      return userProfile;
    } catch {
      // If token expired or invalid, clear local session
      await storageService.clearSession();
      return null;
    }
  },
};
