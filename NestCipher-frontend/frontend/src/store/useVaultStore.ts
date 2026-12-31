import { create } from 'zustand';
import { ActivityRecord, CarrierImage, SelectedFile } from '../types';
import { storageService } from '../services/storageService';
import { vaultService } from '../services/vaultService';
import { CARRIER_IMAGES } from '../utils/constants';

interface VaultStoreState {
  records: ActivityRecord[];
  selectedFile: SelectedFile | null;
  selectedCarrier: CarrierImage;
  keyConnected: boolean;
  keyRequired: boolean;
  keyVerified: boolean;
  isLoading: boolean;
  toastMessage: string | null;

  loadRecords: () => Promise<void>;
  setSelectedFile: (file: SelectedFile | null) => void;
  setSelectedCarrier: (carrier: CarrierImage) => void;
  toggleKeyConnected: () => void;
  toggleKeyRequired: () => void;
  setKeyVerified: (verified: boolean) => void;
  showToast: (msg: string) => void;
  clearToast: () => void;
  addRecord: (record: Omit<ActivityRecord, '__backendId'>) => Promise<boolean>;
}

export const useVaultStore = create<VaultStoreState>((set, get) => ({
  records: [],
  selectedFile: null,
  selectedCarrier: CARRIER_IMAGES[0],
  keyConnected: false,
  keyRequired: false,
  keyVerified: false,
  isLoading: false,
  toastMessage: null,

  loadRecords: async () => {
    set({ isLoading: true });
    try {
      const records = await vaultService.getActivity();
      set({ records, isLoading: false });
    } catch {
      const localRecords = await storageService.getRecords();
      set({ records: localRecords, isLoading: false });
    }
  },

  setSelectedFile: (file) => set({ selectedFile: file }),

  setSelectedCarrier: (carrier) => set({ selectedCarrier: carrier }),

  toggleKeyConnected: () => {
    const current = get().keyConnected;
    if (current) {
      set({ keyConnected: false, keyRequired: false, keyVerified: false });
    } else {
      set({ keyConnected: true });
    }
  },

  toggleKeyRequired: () => {
    const current = get().keyRequired;
    set({ keyRequired: !current, keyVerified: false });
  },

  setKeyVerified: (verified) => set({ keyVerified: verified }),

  showToast: (msg) => set({ toastMessage: msg }),

  clearToast: () => set({ toastMessage: null }),

  addRecord: async (recordData) => {
    const newRecord: ActivityRecord = {
      ...recordData,
      __backendId: 'rec_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    };
    const updated = await storageService.saveRecord(newRecord);
    set((state) => ({ records: [newRecord, ...state.records] }));
    return true;
  },
}));
