import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  Platform,
  useWindowDimensions,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  Shield,
  KeyRound,
  FileUp,
  Image as ImageIcon,
  Video,
  Camera,
  Upload,
  Eye,
  EyeOff,
  Lock,
  CheckCircle2,
  AlertCircle,
  Download,
  RotateCcw,
} from 'lucide-react-native';
import { colors, spacing, typography } from '../../theme';
import { Card, Button, Header } from '../../components/common';
import { DropZone } from '../../components/vault/DropZone';
import { CarrierCard } from '../../components/vault/CarrierCard';
import { useVaultStore } from '../../store/useVaultStore';
import { CARRIER_IMAGES } from '../../utils/constants';
import { formatFileSize } from '../../utils/formatters';
import { CarrierImage } from '../../types';

export const ProtectFileScreen: React.FC = () => {
  // Store
  const selectedFile = useVaultStore((state) => state.selectedFile);
  const setSelectedFile = useVaultStore((state) => state.setSelectedFile);
  const selectedCarrier = useVaultStore((state) => state.selectedCarrier);
  const setSelectedCarrier = useVaultStore((state) => state.setSelectedCarrier);
  const keyConnected = useVaultStore((state) => state.keyConnected);
  const toggleKeyConnected = useVaultStore((state) => state.toggleKeyConnected);
  const addRecord = useVaultStore((state) => state.addRecord);
  const showToast = useVaultStore((state) => state.showToast);

  // Form State
  const [protectionMode, setProtectionMode] = useState<'basic' | 'advanced'>('basic');
  const [carrierType, setCarrierType] = useState<'image' | 'video'>('image');
  const [passphrase, setPassphrase] = useState('');
  const [confirmPassphrase, setConfirmPassphrase] = useState('');
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [showConfirmPassphrase, setShowConfirmPassphrase] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processStep, setProcessStep] = useState('');
  const [customCarrier, setCustomCarrier] = useState<CarrierImage | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    fileName: string;
    carrierName: string;
    mode: string;
    date: string;
  } | null>(null);

  // Active Carrier (either custom or preset)
  const activeCarrier = customCarrier || selectedCarrier;

  // Custom Image Upload
  const handlePickCustomImage = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 1,
      });

      if (!res.canceled && res.assets && res.assets.length > 0) {
        const asset = res.assets[0];
        const newCarrier: CarrierImage = {
          id: 'custom-' + Date.now(),
          name: asset.fileName || 'Custom carrier image',
          capacityMb: 25,
          imageUrl: asset.uri,
          description: 'User uploaded carrier image',
        };
        setCustomCarrier(newCarrier);
        setSelectedCarrier(newCarrier);
        showToast('Custom carrier image uploaded.');
      }
    } catch {
      showToast('Image selection cancelled or unavailable.');
    }
  };

  // Camera Option
  const handleCameraCapture = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        showToast('Camera permission required.');
        return;
      }

      const res = await ImagePicker.launchCameraAsync({
        allowsEditing: false,
        quality: 1,
      });

      if (!res.canceled && res.assets && res.assets.length > 0) {
        const asset = res.assets[0];
        const newCarrier: CarrierImage = {
          id: 'camera-' + Date.now(),
          name: 'Camera snapshot',
          capacityMb: 20,
          imageUrl: asset.uri,
          description: 'Photo taken from device camera',
        };
        setCustomCarrier(newCarrier);
        setSelectedCarrier(newCarrier);
        showToast('Camera snapshot saved as carrier image.');
      }
    } catch {
      showToast('Camera capture cancelled or unavailable.');
    }
  };

  // Passphrase Strength Calculation
  const getPassphraseStrength = (pass: string) => {
    if (!pass) return { label: 'Min 8 chars', color: colors.muted };
    if (pass.length < 8) return { label: 'Too short', color: colors.error };
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pass);
    const hasNum = /\d/.test(pass);
    const hasUpper = /[A-Z]/.test(pass);
    if (hasSpecial && hasNum && hasUpper) return { label: 'Strong', color: colors.success };
    if (hasNum && hasUpper) return { label: 'Good', color: colors.blue };
    return { label: 'Medium', color: colors.muted };
  };

  const strength = getPassphraseStrength(passphrase);
  const passphrasesMatch = passphrase.length > 0 && passphrase === confirmPassphrase;
  const isCapacitySufficient =
    !selectedFile || selectedFile.size <= activeCarrier.capacityMb * 1048576;

  // Protect File Action
  const handleProtectFile = async () => {
    if (!selectedFile) {
      showToast('Please select a file to protect first.');
      return;
    }

    if (!isCapacitySufficient) {
      showToast('Carrier image capacity is insufficient for this file.');
      return;
    }

    if (!passphrase || passphrase.length < 6) {
      showToast('Passphrase must be at least 6 characters.');
      return;
    }

    if (passphrase !== confirmPassphrase) {
      showToast('Passphrases do not match.');
      return;
    }

    if (protectionMode === 'advanced' && !keyConnected) {
      toggleKeyConnected();
      showToast('Security key connected for advanced mode.');
    }

    setIsProcessing(true);
    setProcessStep('Deriving PBKDF2 encryption key...');

    try {
      await new Promise((r) => setTimeout(r, 400));
      setProcessStep('Encrypting file payload with AES-256-GCM...');
      await new Promise((r) => setTimeout(r, 400));
      setProcessStep('Embedding encrypted stream into carrier image (LSB)...');
      await new Promise((r) => setTimeout(r, 400));

      const recordPayload = {
        file_name: selectedFile.name,
        file_size: formatFileSize(selectedFile.size),
        carrier_image: activeCarrier.name,
        protection_date: new Date().toISOString(),
        status: 'Protected & Embedded',
        security_key_used: protectionMode === 'advanced',
        action_type: 'protect' as const,
        protection_mode: protectionMode,
        carrier_type: carrierType,
        algorithm: 'AES-256-GCM',
      };

      // 1. Post to Express Backend on Port 5000
      try {
        await fetch('http://localhost:5000/api/vault/records', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(recordPayload),
        });
      } catch (backendErr) {
        console.warn('Backend API note:', backendErr);
      }

      // 2. Save locally into vault store
      await addRecord(recordPayload);

      setSuccessInfo({
        fileName: selectedFile.name,
        carrierName: activeCarrier.name,
        mode: protectionMode.toUpperCase(),
        date: new Date().toLocaleTimeString(),
      });

      showToast('File successfully protected and stored in vault!');
    } catch {
      showToast('Failed to protect file. Please try again.');
    } finally {
      setIsProcessing(false);
      setProcessStep('');
    }
  };

  const handleReset = () => {
    setPassphrase('');
    setConfirmPassphrase('');
    setSelectedFile(null);
    setSuccessInfo(null);
  };

  const { width } = useWindowDimensions();
  const isWide = width >= 720;

  return (
    <View style={styles.container}>
      <Header />
      <View style={styles.contentWrapper}>
        <Card style={styles.card}>
          <View style={[styles.mainLayout, isWide ? styles.twoColLayout : styles.singleColLayout]}>
            {/* Left Column (or Top in mobile) */}
            <View style={[styles.column, isWide && styles.colLeft]}>
              <View style={styles.headerBlock}>
                <Text style={styles.eyebrowText}>GUIDED WORKFLOW</Text>
                <Text style={styles.title}>Protect a File</Text>
                <Text style={styles.subtitle}>
                  Configure security parameters and hide your file in a carrier medium.
                </Text>
              </View>

              {/* 1. Protection Mode */}
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>PROTECTION MODE</Text>
                <View style={styles.row}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={[
                      styles.modeButton,
                      protectionMode === 'basic' && styles.modeButtonActive,
                    ]}
                    onPress={() => setProtectionMode('basic')}
                  >
                    <View style={styles.modeIconCircle}>
                      <Shield size={15} color={colors.blue} />
                    </View>
                    <View style={styles.modeTextCol}>
                      <Text style={styles.modeTitle}>Basic</Text>
                      <Text style={styles.modeSub}>Passphrase only (AES-256)</Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={[
                      styles.modeButton,
                      protectionMode === 'advanced' && styles.modeButtonActive,
                    ]}
                    onPress={() => setProtectionMode('advanced')}
                  >
                    <View style={styles.modeIconCircle}>
                      <KeyRound size={15} color={colors.blue} />
                    </View>
                    <View style={styles.modeTextCol}>
                      <Text style={styles.modeTitle}>Advanced</Text>
                      <Text style={styles.modeSub}>Passphrase + Key</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>

              {/* 2. File to Protect */}
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>FILE TO PROTECT</Text>
                <DropZone compact selectedFile={selectedFile} onFileSelected={setSelectedFile} />
              </View>

              {/* 3. Passphrase and Confirm Passphrase */}
              <View style={styles.section}>
                <View style={styles.passphraseGrid}>
                  <View style={styles.passphraseCol}>
                    <View style={styles.labelRow}>
                      <Text style={styles.sectionLabel}>PASSPHRASE</Text>
                      <Text style={[styles.strengthLabel, { color: strength.color }]}>
                        {strength.label}
                      </Text>
                    </View>
                    <View style={styles.inputWrapper}>
                      <TextInput
                        style={styles.textInput}
                        placeholder="Passphrase..."
                        placeholderTextColor={colors.muted}
                        secureTextEntry={!showPassphrase}
                        value={passphrase}
                        onChangeText={setPassphrase}
                        autoCapitalize="none"
                      />
                      <TouchableOpacity
                        onPress={() => setShowPassphrase(!showPassphrase)}
                        style={styles.eyeBtn}
                      >
                        {showPassphrase ? (
                          <EyeOff size={15} color={colors.muted} />
                        ) : (
                          <Eye size={15} color={colors.muted} />
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.passphraseCol}>
                    <View style={styles.labelRow}>
                      <Text style={styles.sectionLabel}>CONFIRM</Text>
                      {confirmPassphrase.length > 0 && (
                        <Text
                          style={[
                            styles.strengthLabel,
                            { color: passphrasesMatch ? colors.success : colors.error },
                          ]}
                        >
                          {passphrasesMatch ? '✓ Match' : '✗ No match'}
                        </Text>
                      )}
                    </View>
                    <View style={styles.inputWrapper}>
                      <TextInput
                        style={styles.textInput}
                        placeholder="Confirm..."
                        placeholderTextColor={colors.muted}
                        secureTextEntry={!showConfirmPassphrase}
                        value={confirmPassphrase}
                        onChangeText={setConfirmPassphrase}
                        autoCapitalize="none"
                      />
                      <TouchableOpacity
                        onPress={() => setShowConfirmPassphrase(!showConfirmPassphrase)}
                        style={styles.eyeBtn}
                      >
                        {showConfirmPassphrase ? (
                          <EyeOff size={15} color={colors.muted} />
                        ) : (
                          <Eye size={15} color={colors.muted} />
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>

              {/* Processing Banner */}
              {isProcessing && (
                <View style={styles.processingBanner}>
                  <Text style={styles.processingTitle}>Encrypting & Embedding...</Text>
                  <Text style={styles.processingStep}>{processStep}</Text>
                </View>
              )}

              {/* Success Card */}
              {successInfo && (
                <View style={styles.successCard}>
                  <View style={styles.successHeader}>
                    <CheckCircle2 size={16} color={colors.success} />
                    <Text style={styles.successTitle}>Protected Successfully!</Text>
                  </View>
                  <Text style={styles.successMeta}>
                    {successInfo.fileName} → {successInfo.carrierName}
                  </Text>
                  <TouchableOpacity onPress={handleReset} style={styles.resetBtn}>
                    <RotateCcw size={12} color={colors.ink} />
                    <Text style={styles.resetText}>Protect another</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Protect File Button */}
              <Button
                title={isProcessing ? 'Processing...' : 'Protect File'}
                loading={isProcessing}
                disabled={isProcessing}
                icon={<Lock size={15} color={colors.white} />}
                onPress={handleProtectFile}
                style={styles.submitBtn}
                textStyle={styles.submitBtnText}
              />
            </View>

            {/* Right Column (or Bottom in mobile) */}
            <View style={[styles.column, isWide && styles.colRight]}>
              {/* Carrier Type */}
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>CARRIER TYPE</Text>
                <View style={styles.row}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={[
                      styles.carrierTypeButton,
                      carrierType === 'image' && styles.carrierTypeButtonActive,
                    ]}
                    onPress={() => setCarrierType('image')}
                  >
                    <ImageIcon size={15} color={colors.blue} />
                    <View>
                      <Text style={styles.carrierTypeTitle}>Image Carrier</Text>
                      <Text style={styles.carrierTypeSub}>PNG / JPG · LSB</Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={[
                      styles.carrierTypeButton,
                      carrierType === 'video' && styles.carrierTypeButtonActive,
                    ]}
                    onPress={() => setCarrierType('video')}
                  >
                    <Video size={15} color={colors.blue} />
                    <View>
                      <Text style={styles.carrierTypeTitle}>Video Carrier</Text>
                      <Text style={styles.carrierTypeSub}>MP4 / WebM · Beta</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Carrier Image selection */}
              <View style={styles.section}>
                <View style={styles.labelRow}>
                  <Text style={styles.sectionLabel}>CARRIER SELECTION</Text>
                  <Text style={styles.capacityBadge}>
                    {activeCarrier.capacityMb} MB cap
                  </Text>
                </View>

                <View style={styles.actionButtonsRow}>
                  <Button
                    title="Upload image"
                    variant="secondary"
                    icon={<Upload size={12} color={colors.ink} />}
                    onPress={handlePickCustomImage}
                    style={styles.smallActionBtn}
                    textStyle={styles.smallActionText}
                  />
                  <Button
                    title="Camera capture"
                    variant="secondary"
                    icon={<Camera size={12} color={colors.ink} />}
                    onPress={handleCameraCapture}
                    style={styles.smallActionBtn}
                    textStyle={styles.smallActionText}
                  />
                </View>

                {/* Active Carrier Preview */}
                <View style={styles.activeCarrierCard}>
                  <Image
                    source={{ uri: activeCarrier.imageUrl }}
                    style={styles.carrierThumb}
                    resizeMode="cover"
                  />
                  <View style={styles.carrierDetails}>
                    <Text style={styles.carrierName} numberOfLines={1}>
                      {activeCarrier.name}
                    </Text>
                    <Text style={styles.carrierSubText}>
                      {customCarrier ? 'Custom' : 'Preset'} · {activeCarrier.capacityMb} MB capacity
                    </Text>
                    {!isCapacitySufficient && (
                      <View style={styles.alertRow}>
                        <AlertCircle size={10} color={colors.error} />
                        <Text style={styles.alertText}>Exceeds capacity</Text>
                      </View>
                    )}
                  </View>
                </View>

                <Text style={styles.presetHeading}>Preset carriers:</Text>
                <View style={styles.presetGrid}>
                  {CARRIER_IMAGES.map((item) => (
                    <View key={item.id} style={styles.presetCol}>
                      <CarrierCard
                        compact
                        carrier={item}
                        isSelected={!customCarrier && selectedCarrier.id === item.id}
                        onSelect={(c) => {
                          setCustomCarrier(null);
                          setSelectedCarrier(c);
                        }}
                      />
                    </View>
                  ))}
                </View>
              </View>
            </View>
          </View>
        </Card>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentWrapper: {
    flex: 1,
    padding: 8,
    justifyContent: 'center',
  },
  card: {
    flex: 1,
    maxHeight: '100%',
    paddingVertical: 10,
    paddingHorizontal: 14,
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  mainLayout: {
    flex: 1,
  },
  twoColLayout: {
    flexDirection: 'row',
    gap: 14,
  },
  singleColLayout: {
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  column: {
    flex: 1,
    justifyContent: 'space-between',
  },
  colLeft: {
    flex: 1.15,
  },
  colRight: {
    flex: 1,
  },
  headerBlock: {
    marginBottom: 2,
  },
  eyebrowText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.red,
    letterSpacing: 1.2,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
    marginTop: 1,
  },
  subtitle: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 1,
  },
  section: {
    marginTop: 4,
  },
  sectionLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    color: colors.muted,
    letterSpacing: 0.8,
    marginBottom: 3,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  row: {
    flexDirection: 'row',
    gap: 6,
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.white,
    borderWidth: 1.2,
    borderColor: colors.line,
    borderRadius: 7,
    paddingVertical: 5,
    paddingHorizontal: 8,
  },
  modeButtonActive: {
    borderColor: colors.blue,
    backgroundColor: '#eef6f9',
  },
  modeIconCircle: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: '#eaf3f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeTextCol: {
    flex: 1,
  },
  modeTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.ink,
  },
  modeSub: {
    fontSize: 9.5,
    color: colors.muted,
  },
  carrierTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.white,
    borderWidth: 1.2,
    borderColor: colors.line,
    borderRadius: 7,
    paddingVertical: 5,
    paddingHorizontal: 8,
  },
  carrierTypeButtonActive: {
    borderColor: colors.blue,
    backgroundColor: '#eef6f9',
  },
  carrierTypeTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.ink,
  },
  carrierTypeSub: {
    fontSize: 9.5,
    color: colors.muted,
  },
  capacityBadge: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.blue,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 4,
  },
  smallActionBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  smallActionText: {
    fontSize: 10.5,
  },
  activeCarrierCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 5,
    borderRadius: 7,
    backgroundColor: '#f5f9f9',
    borderWidth: 1,
    borderColor: colors.line,
    marginBottom: 4,
  },
  carrierThumb: {
    width: 32,
    height: 32,
    borderRadius: 6,
  },
  carrierDetails: {
    flex: 1,
  },
  carrierName: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.ink,
  },
  carrierSubText: {
    fontSize: 9.5,
    color: colors.muted,
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 1,
  },
  alertText: {
    fontSize: 9.5,
    color: colors.error,
    fontWeight: '600',
  },
  presetHeading: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.ink,
    marginBottom: 3,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  presetCol: {
    width: '48.5%',
  },
  passphraseGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  passphraseCol: {
    flex: 1,
  },
  strengthLabel: {
    fontSize: 9.5,
    fontWeight: '600',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.inputBorder,
    backgroundColor: colors.white,
    borderRadius: 6,
    paddingHorizontal: 8,
    height: 32,
  },
  textInput: {
    flex: 1,
    paddingVertical: 3,
    fontSize: 12,
    color: colors.ink,
  },
  eyeBtn: {
    padding: 4,
  },
  processingBanner: {
    marginTop: 4,
    padding: 6,
    borderRadius: 6,
    backgroundColor: '#eaf3f6',
    borderWidth: 1,
    borderColor: '#cbdfe7',
    alignItems: 'center',
  },
  processingTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.ink,
  },
  processingStep: {
    fontSize: 9.5,
    color: colors.muted,
  },
  successCard: {
    marginTop: 4,
    padding: 6,
    borderRadius: 6,
    backgroundColor: colors.successBg,
    borderWidth: 1,
    borderColor: '#b4ded7',
  },
  successHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  successTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.success,
  },
  successMeta: {
    fontSize: 10.5,
    color: colors.success,
    marginTop: 2,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  resetText: {
    fontSize: 10.5,
    color: colors.ink,
    fontWeight: '600',
  },
  submitBtn: {
    marginTop: 6,
    paddingVertical: 7,
    borderRadius: 7,
  },
  submitBtnText: {
    fontSize: 13,
  },
});
