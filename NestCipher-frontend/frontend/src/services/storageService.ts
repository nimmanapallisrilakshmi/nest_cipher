import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityRecord, User } from '../types';

const STORAGE_KEYS = {
  USER_SESSION: '@vault_user_session',
  AUTH_TOKEN: '@vault_access_token',
  DEMO_RECORDS: '@vault_demo_records',
};

export const storageService = {
  async getSession(): Promise<User | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_SESSION);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  async setSession(user: User): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_SESSION, JSON.stringify(user));
    } catch {}
  },

  async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    } catch {
      return null;
    }
  },

  async setToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
    } catch {}
  },

  async clearSession(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([STORAGE_KEYS.USER_SESSION, STORAGE_KEYS.AUTH_TOKEN]);
    } catch {}
  },

  async getRecords(): Promise<ActivityRecord[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.DEMO_RECORDS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  async saveRecord(record: ActivityRecord): Promise<ActivityRecord[]> {
    try {
      const current = await this.getRecords();
      const updated = [record, ...current];
      await AsyncStorage.setItem(STORAGE_KEYS.DEMO_RECORDS, JSON.stringify(updated));
      return updated;
    } catch {
      return [];
    }
  },
};
