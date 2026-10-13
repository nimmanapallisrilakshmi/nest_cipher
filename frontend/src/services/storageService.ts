import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityRecord, User } from '../types';

const STORAGE_KEYS = {
  USER_SESSION: '@vault_user_session',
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

  async clearSession(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_SESSION);
    } catch {}
  },

  async getRecords(): Promise<ActivityRecord[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.DEMO_RECORDS);
      if (data) return JSON.parse(data);
      
      const initialDemoRecords: ActivityRecord[] = [
        {
          __backendId: 'demo-1',
          file_name: 'Confidential_Financials_Q4.pdf',
          file_size: '3.12 MB',
          carrier_image: 'Mountain reflection',
          protection_date: new Date().toISOString(),
          status: 'Prototype record',
          security_key_used: false,
          action_type: 'protect',
        },
      ];
      await AsyncStorage.setItem(STORAGE_KEYS.DEMO_RECORDS, JSON.stringify(initialDemoRecords));
      return initialDemoRecords;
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
