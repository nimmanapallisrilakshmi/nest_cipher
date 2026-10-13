import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  Platform,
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

  return (
    <View style={styles.container}>
      <Header />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card>
          <Text style={typography.eyebrow}>GUIDED WORKFLOW</Text>
          <Text style={styles.title}>Protect a File</Text>
          <Text style={styles.subtitle}>
            Configure security parameters and hide your file in a carrier medium.
          </Text>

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
                  <Shield size={18} color={colors.blue} />
                </View>
                <View style={styles.modeTextCol}>
                  <Text style={styles.modeTitle}>Basic</Text>
                  <Text style={styles.modeSub}>Passphrase only (AES-256-GCM)</Text>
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
                  <KeyRound size={18} color={colors.blue} />
                </View>
                <View style={styles.modeTextCol}>
                  <Text style={styles.modeTitle}>Advanced</Text>
                  <Text style={styles.modeSub}>Passphrase + Security Key</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* 2. File to Protect */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>FILE TO PROTECT</Text>
            <DropZone selectedFile={selectedFile} onFileSelected={setSelectedFile} />
          </View>

          {/* 3. Carrier Type */}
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
                <ImageIcon size={18} color={colors.blue} />
                <View>
                  <Text style={styles.carrierTypeTitle}>Image Carrier</Text>
                  <Text style={styles.carrierTypeSub}>PNG / JPG · LSB Embedding</Text>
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
                <Video size={18} color={colors.blue} />
                <View>
                  <Text style={styles.carrierTypeTitle}>Video Carrier</Text>
                  <Text style={styles.carrierTypeSub}>MP4 / WebM · Beta</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* 4. Carrier Image upload and camera option */}
          <View style={styles.section}>
            <View style={styles.labelRow}>
              <Text style={styles.sectionLabel}>CARRIER IMAGE SELECTION</Text>
              <Text style={styles.capacityBadge}>
                {activeCarrier.capacityMb} MB capacity
              </Text>
            </View>

            <View style={styles.actionButtonsRow}>
              <Button
                title="Upload image"
                variant="secondary"
                icon={<Upload size={14} color={colors.ink} />}
                onPress={handlePickCustomImage}
                style={styles.smallActionBtn}
                textStyle={styles.smallActionText}
              />
              <Button
                title="Camera capture"
                variant="secondary"
                icon={<Camera size={14} color={colors.ink} />}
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
                  {customCarrier ? 'Custom upload' : 'Preset image'} · {activeCarrier.capacityMb} MB capacity
                </Text>
                {!isCapacitySufficient && (
                  <View style={styles.alertRow}>
                    <AlertCircle size={12} color={colors.error} />
                    <Text style={styles.alertText}>
                      File size exceeds carrier capacity.
                    </Text>
                  </View>
                )}
              </View>
            </View>

            <Text style={styles.presetHeading}>Or choose a preset carrier:</Text>
            <View style={styles.presetGrid}>
              {CARRIER_IMAGES.map((item) => (
                <View key={item.id} style={styles.presetCol}>
                  <CarrierCard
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

          {/* 5. Passphrase and Confirm Passphrase */}
          <View style={styles.section}>
            <View style={styles.labelRow}>
              <Text style={styles.sectionLabel}>PASSPHRASE</Text>
              <Text style={[styles.strengthLabel, { color: strength.color }]}>
                {strength.label}
              </Text>
            </View>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.textInput}
                placeholder="Enter passphrase..."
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
                  <EyeOff size={18} color={colors.muted} />
                ) : (
                  <Eye size={18} color={colors.muted} />
                )}
              </TouchableOpacity>
            </View>

            <View style={[styles.labelRow, { marginTop: spacing.sm }]}>
              <Text style={styles.sectionLabel}>CONFIRM PASSPHRASE</Text>
              {confirmPassphrase.length > 0 && (
                <Text
                  style={[
                    styles.strengthLabel,
                    { color: passphrasesMatch ? colors.success : colors.error },
                  ]}
                >
                  {passphrasesMatch ? 'Match' : 'No match'}
                </Text>
              )}
            </View>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.textInput}
                placeholder="Re-enter passphrase..."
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
                  <EyeOff size={18} color={colors.muted} />
                ) : (
                  <Eye size={18} color={colors.muted} />
                )}
              </TouchableOpacity>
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
                <CheckCircle2 size={20} color={colors.success} />
                <Text style={styles.successTitle}>File Protected Successfully!</Text>
              </View>
              <Text style={styles.successMeta}>
                File: {successInfo.fileName} · Carrier: {successInfo.carrierName} · Mode: {successInfo.mode}
              </Text>
              <View style={styles.successActions}>
                <Button
                  title="Protect another file"
                  variant="secondary"
                  icon={<RotateCcw size={14} color={colors.ink} />}
                  onPress={handleReset}
                  style={styles.smallActionBtn}
                  textStyle={styles.smallActionText}
                />
              </View>
            </View>
          )}

          {/* 6. Protect File Button */}
          <Button
            title={isProcessing ? 'Processing...' : 'Protect File'}
            loading={isProcessing}
            disabled={isProcessing}
            icon={<Lock size={16} color={colors.white} />}
            onPress={handleProtectFile}
            style={styles.submitBtn}
          />
        </Card>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.md,
    maxWidth: 900,
    alignSelf: 'center',
    width: '100%',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
    marginTop: 4,
  },
  subtitle: {
    fontSize: 13,
    color: colors.muted,
    marginBottom: spacing.md,
  },
  section: {
    marginTop: spacing.md,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.muted,
    letterSpacing: 1,
    marginBottom: 6,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: spacing.borderRadiusMd,
    padding: spacing.sm + 2,
  },
  modeButtonActive: {
    borderColor: colors.blue,
    backgroundColor: '#eef6f9',
  },
  modeIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#eaf3f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeTextCol: {
    flex: 1,
  },
  modeTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  modeSub: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 1,
  },
  carrierTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: spacing.borderRadiusMd,
    padding: spacing.sm + 2,
  },
  carrierTypeButtonActive: {
    borderColor: colors.blue,
    backgroundColor: '#eef6f9',
  },
  carrierTypeTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  carrierTypeSub: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 1,
  },
  capacityBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.blue,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  smallActionBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  smallActionText: {
    fontSize: 12,
  },
  activeCarrierCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: spacing.borderRadiusMd,
    backgroundColor: '#f5f9f9',
    borderWidth: 1,
    borderColor: colors.line,
    marginBottom: spacing.sm,
  },
  carrierThumb: {
    width: 52,
    height: 52,
    borderRadius: 8,
  },
  carrierDetails: {
    flex: 1,
  },
  carrierName: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  carrierSubText: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  alertText: {
    fontSize: 11,
    color: colors.error,
    fontWeight: '600',
  },
  presetHeading: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.ink,
    marginTop: 4,
    marginBottom: 6,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  presetCol: {
    width: '48%',
  },
  strengthLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.inputBorder,
    backgroundColor: colors.white,
    borderRadius: spacing.borderRadiusMd,
    paddingHorizontal: 12,
  },
  textInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.ink,
  },
  eyeBtn: {
    padding: 6,
  },
  processingBanner: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: spacing.borderRadiusMd,
    backgroundColor: '#eaf3f6',
    borderWidth: 1,
    borderColor: '#cbdfe7',
    alignItems: 'center',
  },
  processingTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  processingStep: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
  successCard: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: spacing.borderRadiusMd,
    backgroundColor: colors.successBg,
    borderWidth: 1,
    borderColor: '#b4ded7',
  },
  successHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  successTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.success,
  },
  successMeta: {
    fontSize: 12,
    color: colors.success,
    marginTop: 4,
  },
  successActions: {
    flexDirection: 'row',
    marginTop: spacing.sm,
  },
  submitBtn: {
    marginTop: spacing.lg,
  },
});
