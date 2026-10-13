import { useVaultStore } from '../store/useVaultStore';

export const useVault = () => {
  const records = useVaultStore((state) => state.records);
  const selectedFile = useVaultStore((state) => state.selectedFile);
  const selectedCarrier = useVaultStore((state) => state.selectedCarrier);
  const keyConnected = useVaultStore((state) => state.keyConnected);
  const keyRequired = useVaultStore((state) => state.keyRequired);
  const keyVerified = useVaultStore((state) => state.keyVerified);
  const isLoading = useVaultStore((state) => state.isLoading);
  const toastMessage = useVaultStore((state) => state.toastMessage);

  const loadRecords = useVaultStore((state) => state.loadRecords);
  const setSelectedFile = useVaultStore((state) => state.setSelectedFile);
  const setSelectedCarrier = useVaultStore((state) => state.setSelectedCarrier);
  const toggleKeyConnected = useVaultStore((state) => state.toggleKeyConnected);
  const toggleKeyRequired = useVaultStore((state) => state.toggleKeyRequired);
  const setKeyVerified = useVaultStore((state) => state.setKeyVerified);
  const showToast = useVaultStore((state) => state.showToast);
  const clearToast = useVaultStore((state) => state.clearToast);
  const addRecord = useVaultStore((state) => state.addRecord);

  return {
    records,
    selectedFile,
    selectedCarrier,
    keyConnected,
    keyRequired,
    keyVerified,
    isLoading,
    toastMessage,
    loadRecords,
    setSelectedFile,
    setSelectedCarrier,
    toggleKeyConnected,
    toggleKeyRequired,
    setKeyVerified,
    showToast,
    clearToast,
    addRecord,
  };
};
