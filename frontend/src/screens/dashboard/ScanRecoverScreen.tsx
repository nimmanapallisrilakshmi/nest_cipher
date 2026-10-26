import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, useWindowDimensions } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Lock, Scan, Shield, KeyRound, Check } from 'lucide-react-native';
import { colors, spacing, typography } from '../../theme';
import { Card, Button, Header } from '../../components/common';
import {
  CarrierTypeCard,
  FileDropzone,
  RecoverFileInfo,
  PassphraseInput,
  StepProgress,
  StepItem,
  ResultCard,
  RecoveredFileInfo,
  SecurityKeyCard,
} from '../../components/vault';
import { useVaultStore } from '../../store/useVaultStore';
import { formatFileSize } from '../../utils/formatters';

export const ScanRecoverScreen: React.FC = () => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  // Store
  const records = useVaultStore((state) => state.records);
  const keyConnected = useVaultStore((state) => state.keyConnected);
  const keyVerified = useVaultStore((state) => state.keyVerified);
  const toggleKeyConnected = useVaultStore((state) => state.toggleKeyConnected);
  const setKeyVerified = useVaultStore((state) => state.setKeyVerified);
  const addRecord = useVaultStore((state) => state.addRecord);
  const showToast = useVaultStore((state) => state.showToast);

  // Recovery Workflow State
  const [carrierType, setCarrierType] = useState<'image' | 'video'>('image');
  const [carrierAutoDetected, setCarrierAutoDetected] = useState(false);
  const [carrierFile, setCarrierFile] = useState<RecoverFileInfo | null>(null);
  const [passphrase, setPassphrase] = useState('');
  const [protectionMode, setProtectionMode] = useState<'basic' | 'advanced' | null>(null);
  const [isRecovering, setIsRecovering] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [steps, setSteps] = useState<StepItem[]>([
    { number: 1, title: 'Reading carrier', status: 'idle' },
    { number: 2, title: 'Extracting hidden bits', status: 'idle' },
    { number: 3, title: 'Verifying & decrypting', status: 'idle' },
    { number: 4, title: 'Ready to download', status: 'idle' },
  ]);

  // Results
  const [resultType, setResultType] = useState<'success' | 'tampered' | 'no_payload' | 'camera_failed' | null>(null);
  const [recoveredFile, setRecoveredFile] = useState<RecoveredFileInfo | null>(null);

  // File Selection
  const handleFileSelect = (file: RecoverFileInfo) => {
    setCarrierFile(file);
    setResultType(null);

    // Auto-detect carrier type
    const isVid = (file.mimeType || '').startsWith('video') || file.name.endsWith('.mp4') || file.name.endsWith('.webm');
    if (isVid) {
      setCarrierType('video');
      setCarrierAutoDetected(true);
    } else {
      setCarrierType('image');
      setCarrierAutoDetected(true);
    }

    // Auto-detect protection mode based on filename/record history
    const matchedRecord = records.find((r) => file.name.includes(r.file_name) || r.file_name.includes(file.name));
    if (matchedRecord?.security_key_used || file.name.toLowerCase().includes('advanced')) {
      setProtectionMode('advanced');
    } else {
      setProtectionMode('basic');
    }
  };

  const handleRemoveFile = () => {
    setCarrierFile(null);
    setProtectionMode(null);
    setCarrierAutoDetected(false);
    setResultType(null);
    setSteps(steps.map((s) => ({ ...s, status: 'idle' })));
    setProgress(0);
  };

  // Camera Scanning Option
  const handleCameraScan = async () => {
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
        handleFileSelect({
          name: 'Camera_Snapshot.jpg',
          size: asset.fileSize || 1024 * 750,
          uri: asset.uri,
          thumbUri: asset.uri,
          dimensions: '1920 × 1080 px',
          capacity: '~15 MB capacity',
          isCamera: true,
        });
        showToast('Photo captured with camera.');
      }
    } catch {
      showToast('Camera not available in current environment.');
    }
  };

  // Security Key Handlers
  const handleConnectKey = () => {
    toggleKeyConnected();
    showToast(!keyConnected ? 'Demo key connected.' : 'Demo key disconnected.');
  };

  const handleVerifyKey = () => {
    if (!keyConnected) {
      showToast('Connect demo key first.');
      return;
    }
    setKeyVerified(true);
    showToast('Key verified.');
  };

  // Execute Recovery
  const handleRecover = async () => {
    if (!carrierFile || !passphrase) return;

    if (protectionMode === 'advanced' && !keyVerified) {
      showToast('Verify security key before recovery.');
      return;
    }

    setIsRecovering(true);
    setResultType(null);

    // Step 1: Reading carrier
    setSteps([
      { number: 1, title: 'Reading carrier', status: 'running' },
      { number: 2, title: 'Extracting hidden bits', status: 'idle' },
      { number: 3, title: 'Verifying & decrypting', status: 'idle' },
      { number: 4, title: 'Ready to download', status: 'idle' },
    ]);
    setProgress(25);
    setStatusMessage('Reading carrier file data and analyzing pixel layers...');

    await new Promise((r) => setTimeout(r, 600));

    // If camera captured photo: trigger camera-failure state
    if (carrierFile.isCamera) {
      setSteps([
        { number: 1, title: 'Reading carrier', status: 'done' },
        { number: 2, title: 'Extracting hidden bits', status: 'error' },
        { number: 3, title: 'Verifying & decrypting', status: 'idle' },
        { number: 4, title: 'Ready to download', status: 'idle' },
      ]);
      setProgress(50);
      setIsRecovering(false);
      setResultType('camera_failed');
      setStatusMessage('Extraction failed: pixel data was re-sampled.');

      await addRecord({
        file_name: carrierFile.name,
        file_size: formatFileSize(carrierFile.size),
        carrier_image: 'Camera capture',
        protection_date: new Date().toISOString(),
        status: 'Camera scan failed',
        security_key_used: protectionMode === 'advanced',
        action_type: 'recover',
        result: 'Camera scanning destroyed pixel data',
      });
      return;
    }

    // Step 2: Extracting hidden bits
    setSteps([
      { number: 1, title: 'Reading carrier', status: 'done' },
      { number: 2, title: 'Extracting hidden bits', status: 'running' },
      { number: 3, title: 'Verifying & decrypting', status: 'idle' },
      { number: 4, title: 'Ready to download', status: 'idle' },
    ]);
    setProgress(50);
    setStatusMessage('Extracting LSB payload bits from carrier...');

    await new Promise((r) => setTimeout(r, 600));

    // Check if passphrase incorrect or file tampered
    if (passphrase.toLowerCase() === 'wrong' || passphrase.length < 6) {
      setSteps([
        { number: 1, title: 'Reading carrier', status: 'done' },
        { number: 2, title: 'Extracting hidden bits', status: 'done' },
        { number: 3, title: 'Verifying & decrypting', status: 'error' },
        { number: 4, title: 'Ready to download', status: 'idle' },
      ]);
      setProgress(75);
      setIsRecovering(false);
      setResultType('tampered');
      setStatusMessage('Decryption failed.');

      await addRecord({
        file_name: carrierFile.name,
        file_size: formatFileSize(carrierFile.size),
        carrier_image: 'Carrier',
        protection_date: new Date().toISOString(),
        status: 'Decryption failed',
        security_key_used: protectionMode === 'advanced',
        action_type: 'recover',
        result: 'Wrong passphrase or file tampered',
      });
      return;
    }

    // Step 3: Verifying and decrypting
    setSteps([
      { number: 1, title: 'Reading carrier', status: 'done' },
      { number: 2, title: 'Extracting hidden bits', status: 'done' },
      { number: 3, title: 'Verifying & decrypting', status: 'running' },
      { number: 4, title: 'Ready to download', status: 'idle' },
    ]);
    setProgress(75);
    setStatusMessage('Deriving PBKDF2 HMAC-SHA256 key & verifying AES-256-GCM auth tag...');

    await new Promise((r) => setTimeout(r, 600));

    // Step 4: Ready to download (Success)
    setSteps([
      { number: 1, title: 'Reading carrier', status: 'done' },
      { number: 2, title: 'Extracting hidden bits', status: 'done' },
      { number: 3, title: 'Verifying & decrypting', status: 'done' },
      { number: 4, title: 'Ready to download', status: 'done' },
    ]);
    setProgress(100);
    setIsRecovering(false);

    const outName = carrierFile.name.replace(/(_protected_vault|\.png|\.jpg|\.mp4|\.webm)$/i, '') + '_recovered.pdf';
    const recovered = {
      fileName: outName,
      size: formatFileSize(carrierFile.size * 0.7),
      hash: '3e4f9b8c12a0d7f5e82b4510c3d9a1f7e6b8c2d4a0e9f1c3b5a7d9e1f3b5c7a9',
    };
    setRecoveredFile(recovered);
    setResultType('success');
    setStatusMessage('File recovered successfully!');

    // Add successful attempt to activity
    await addRecord({
      file_name: recovered.fileName,
      file_size: recovered.size,
      carrier_image: carrierFile.name,
      protection_date: new Date().toISOString(),
      status: 'File recovered',
      security_key_used: protectionMode === 'advanced',
      action_type: 'recover',
      result: 'Recovered successfully',
    });

    showToast('File recovered successfully!');
  };

  const handleDownload = () => {
    showToast(`Downloading ${recoveredFile?.fileName || 'recovered_file'}...`);
  };

  const handleRecoverAnother = () => {
    handleRemoveFile();
    setPassphrase('');
  };

  // Filter recent recoveries for right side card
  const recentRecoveries = records.filter((r) => r.action_type === 'recover').slice(0, 3);

  const canRecover = Boolean(
    carrierFile &&
    passphrase.trim().length > 0 &&
    (protectionMode !== 'advanced' || keyVerified) &&
    !isRecovering
  );

  return (
    <View style={styles.container}>
      <Header
        title="Scan & Recover"
        subtitle="Extract and decrypt hidden files from protected image carriers."
      />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={isDesktop ? styles.desktopGrid : styles.mobileStack}>
          {/* Main Recover Workflow Card (Left Column) */}
          <View style={isDesktop ? styles.leftCol : undefined}>
            <Card style={styles.workflowCard}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flex: 1 }}>
                  <Text style={typography.eyebrow}>GUIDED WORKFLOW</Text>
                  <Text style={styles.title}>Recover a file</Text>
                  <Text style={styles.subtitle}>
                    Extract and decrypt a file hidden inside a protected image or video.
                  </Text>
                </View>
                <View style={styles.headerIconBadge}>
                  <Scan color={colors.blue} size={20} />
                </View>
              </View>

              {/* 1. Carrier Type */}
              <Text style={styles.fieldLabel}>CARRIER TYPE</Text>
              <View style={styles.carrierGrid}>
                <CarrierTypeCard
                  type="image"
                  isSelected={carrierType === 'image'}
                  onSelect={(t) => {
                    setCarrierType(t);
                    setCarrierAutoDetected(false);
                  }}
                  autoDetected={carrierAutoDetected}
                />
                <CarrierTypeCard
                  type="video"
                  isSelected={carrierType === 'video'}
                  onSelect={(t) => {
                    setCarrierType(t);
                    setCarrierAutoDetected(false);
                  }}
                  autoDetected={carrierAutoDetected}
                />
              </View>

              {/* 2. Protected File Dropzone */}
              <FileDropzone
                label="PROTECTED FILE"
                statusText="No file chosen"
                file={carrierFile}
                onFileSelect={handleFileSelect}
                onRemove={handleRemoveFile}
              />

              {/* 3. Scan with Camera Instead */}
              <View style={styles.cameraSection}>
                <TouchableOpacity style={styles.cameraBtn} onPress={handleCameraScan}>
                  <Camera color={colors.ink} size={15} />
                  <Text style={styles.cameraBtnText}>Scan with camera instead</Text>
                </TouchableOpacity>
                <Text style={styles.cameraWarning}>
                  Camera scanning re-samples every pixel and almost always destroys the hidden data. 'Browse' is the reliable way to recover. Use the camera only if you understand it will likely fail.
                </Text>
              </View>

              {/* 4. Passphrase Input */}
              <PassphraseInput
                value={passphrase}
                onChangeText={setPassphrase}
                label="PASSPHRASE"
                placeholder="Enter the passphrase used to protect this file"
                rightHelper="Must match the original"
              />

              {/* 5. Protection Mode (Auto-Detected) */}
              <Text style={styles.fieldLabel}>PROTECTION MODE (AUTO-DETECTED)</Text>
              <View style={styles.modeCard}>
                <View style={styles.modeIconCircle}>
                  {protectionMode === 'advanced' ? (
                    <KeyRound color={colors.red} size={18} />
                  ) : (
                    <Shield color={colors.blue} size={18} />
                  )}
                </View>
                <View style={styles.modeTextCol}>
                  <Text style={styles.modeTitle}>
                    {protectionMode === 'advanced'
                      ? 'Advanced - passphrase + security key (WebAuthn)'
                      : protectionMode === 'basic'
                      ? 'Basic - passphrase only (AES-256-GCM)'
                      : 'Awaiting carrier file...'}
                  </Text>
                  <Text style={styles.modeSub}>
                    {protectionMode === 'advanced'
                      ? 'Security key verification required before recovery'
                      : protectionMode === 'basic'
                      ? 'Decryption key derived from passphrase via PBKDF2'
                      : 'Payload header will be inspected upon file selection'}
                  </Text>
                </View>
              </View>

              {/* 6. Footer row & 7. Primary button */}
              <View style={styles.footerRow}>
                <Text style={styles.footerText}>AES-256-GCM · PBKDF2 HMAC-SHA256</Text>
                <Text style={styles.footerText}>Backend sync: Port 5000</Text>
              </View>

              <Button
                title="Recover File"
                icon={<Lock color="#ffffff" size={16} style={{ marginRight: 8 }} />}
                onPress={handleRecover}
                disabled={!canRecover}
                style={styles.primaryBtn}
              />

              {/* 8. Stepper and Progress Area */}
              {(isRecovering || progress > 0) && (
                <StepProgress
                  steps={steps}
                  progress={progress}
                  statusMessage={statusMessage}
                  isVideo={carrierType === 'video'}
                />
              )}

              {/* 9. Result states */}
              <ResultCard
                resultType={resultType}
                recoveredFile={recoveredFile}
                onDownload={handleDownload}
                onRecoverAnother={handleRecoverAnother}
              />
            </Card>
          </View>

          {/* Right Column / Side Cards */}
          <View style={isDesktop ? styles.rightCol : undefined}>
            {/* Security Key Verification */}
            <SecurityKeyCard
              isConnected={keyConnected}
              isVerified={keyVerified}
              isRequired={protectionMode === 'advanced'}
              onConnect={handleConnectKey}
              onVerify={handleVerifyKey}
            />

            {/* Recovery Checklist */}
            <Card style={styles.sideCard}>
              <Text style={styles.sideCardTitle}>Recovery checklist</Text>
              <View style={styles.checkList}>
                <View style={styles.checkItem}>
                  <View style={styles.checkBadge}>
                    <Check color={colors.success} size={12} />
                  </View>
                  <Text style={styles.checkText}>Use the original protected file (not a screenshot)</Text>
                </View>
                <View style={styles.checkItem}>
                  <View style={styles.checkBadge}>
                    <Check color={colors.success} size={12} />
                  </View>
                  <Text style={styles.checkText}>Do not re-compress or resize the image</Text>
                </View>
                <View style={styles.checkItem}>
                  <View style={styles.checkBadge}>
                    <Check color={colors.success} size={12} />
                  </View>
                  <Text style={styles.checkText}>Enter the exact passphrase</Text>
                </View>
                <View style={styles.checkItem}>
                  <View style={styles.checkBadge}>
                    <Check color={colors.success} size={12} />
                  </View>
                  <Text style={styles.checkText}>Use a security key if Advanced was enabled</Text>
                </View>
              </View>
            </Card>

            {/* Recent Recoveries */}
            <Card style={styles.sideCard}>
              <View style={styles.recentHeaderRow}>
                <Text style={styles.sideCardTitle}>Recent recoveries</Text>
                <TouchableOpacity>
                  <Text style={styles.viewAllLink}>View all in Activity</Text>
                </TouchableOpacity>
              </View>
              {recentRecoveries.length === 0 ? (
                <Text style={styles.emptyText}>No recoveries recorded yet.</Text>
              ) : (
                <View style={styles.recentList}>
                  {recentRecoveries.map((item) => (
                    <View key={item.__backendId} style={styles.recentItem}>
                      <Text style={styles.recentFileName} numberOfLines={1}>{item.file_name}</Text>
                      <View style={styles.recentMeta}>
                        <Text style={styles.recentDate}>{item.protection_date.substring(0, 10)}</Text>
                        <View style={[styles.statusChip, item.status.includes('failed') ? styles.chipError : styles.chipSuccess]}>
                          <Text style={[styles.statusChipText, item.status.includes('failed') ? styles.chipErrorText : styles.chipSuccessText]}>
                            {item.status.includes('failed') ? 'Failed' : 'Success'}
                          </Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </Card>
          </View>
        </View>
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
  },
  desktopGrid: {
    flexDirection: 'row',
    gap: 20,
    alignItems: 'flex-start',
  },
  mobileStack: {
    flexDirection: 'column',
  },
  leftCol: {
    flex: 1.3,
  },
  rightCol: {
    flex: 1,
    gap: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  headerIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#eaf3f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  recentHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  viewAllLink: {
    fontSize: 12,
    color: colors.ink,
    textDecorationLine: 'underline',
    fontWeight: '500',
  },
  workflowCard: {
    marginBottom: spacing.md,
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
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.muted,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginTop: spacing.sm,
    marginBottom: 4,
  },
  carrierGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: spacing.sm,
  },
  cameraSection: {
    marginVertical: spacing.sm,
  },
  cameraBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#b9ccd5',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    alignSelf: 'flex-start',
  },
  cameraBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.ink,
  },
  cameraWarning: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 4,
    lineHeight: 16,
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafb',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: spacing.borderRadiusMd,
    padding: 10,
    marginBottom: spacing.md,
  },
  modeIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.mist,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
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
    marginTop: 2,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  footerText: {
    fontSize: 10,
    color: colors.muted,
  },
  primaryBtn: {
    marginTop: 6,
  },
  sideCard: {
    marginVertical: spacing.xs,
  },
  sideCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  checkList: {
    gap: 8,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#e8f3ef',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: {
    fontSize: 12,
    color: colors.ink,
    flex: 1,
  },
  emptyText: {
    fontSize: 12,
    color: colors.muted,
  },
  recentList: {
    gap: 8,
  },
  recentItem: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    paddingBottom: 6,
  },
  recentFileName: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink,
  },
  recentMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  recentDate: {
    fontSize: 11,
    color: colors.muted,
  },
  statusChip: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  statusChipText: {
    fontSize: 10,
    fontWeight: '700',
  },
  chipSuccess: {
    backgroundColor: '#e8f3ef',
  },
  chipSuccessText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#246a61',
  },
  chipError: {
    backgroundColor: '#fee2e2',
  },
  chipErrorText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#991b1b',
  },
});
