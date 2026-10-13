import { create } from 'zustand';
import { User } from '../types';
import { authService } from '../services/authService';

interface AuthStoreState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string) => Promise<void>;
  signup: (name: string, email: string) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
}

export const useAuthStore = create<AuthStoreState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  restoreSession: async () => {
    try {
      const currentUser = await authService.getCurrentUser();
      set({
        user: currentUser,
        isAuthenticated: !!currentUser,
        isLoading: false,
      });
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (email: string) => {
    set({ isLoading: true });
    const user = await authService.login(email);
    set({ user, isAuthenticated: true, isLoading: false });
  },

  signup: async (name: string, email: string) => {
    set({ isLoading: true });
    const user = await authService.signup(name, email);
    set({ user, isAuthenticated: true, isLoading: false });
  },

  logout: async () => {
    set({ isLoading: true });
    await authService.logout();
    set({ user: null, isAuthenticated: false, isLoading: false });
  },
}));
