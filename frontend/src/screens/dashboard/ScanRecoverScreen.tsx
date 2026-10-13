import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors, spacing, typography } from '../../theme';
import { Card, Button, Header } from '../../components/common';
import { useVaultStore } from '../../store/useVaultStore';

export const ScanRecoverScreen: React.FC = () => {
  const [scannedImage, setScannedImage] = useState<string | null>(null);
  const [recoveryComplete, setRecoveryComplete] = useState(false);

  const keyConnected = useVaultStore((state) => state.keyConnected);
  const keyRequired = useVaultStore((state) => state.keyRequired);
  const keyVerified = useVaultStore((state) => state.keyVerified);
  const setKeyVerified = useVaultStore((state) => state.setKeyVerified);
  const addRecord = useVaultStore((state) => state.addRecord);
  const showToast = useVaultStore((state) => state.showToast);

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setScannedImage(result.assets[0].uri);
        setRecoveryComplete(false);
      }
    } catch {
      setScannedImage('https://images.pexels.com/photos/33286871/pexels-photo-33286871.jpeg?auto=compress&cs=tinysrgb&w=800');
      showToast('Selected demo image carrier.');
    }
  };

  const handleVerifyKey = () => {
    if (!keyConnected) {
      showToast('Connect the demo key in Security Keys screen first.');
      return;
    }
    setKeyVerified(true);
    showToast('Demo security key verified.');
  };

  const handleDemonstrateRecovery = async () => {
    if (!scannedImage) {
      showToast('Select an image to demonstrate scanning.');
      return;
    }
    if (keyRequired && !keyVerified) {
      showToast('Verify the demo security key before recovery.');
      return;
    }

    await addRecord({
      file_name: 'Scanned_Carrier_Image.png',
      file_size: '1.8 MB',
      carrier_image: 'Selected image carrier',
      protection_date: new Date().toISOString(),
      status: 'Recovery demo',
      security_key_used: keyRequired,
      action_type: 'recover',
    });

    setRecoveryComplete(true);
    showToast('Recovery demonstration complete.');
  };

  return (
    <View style={styles.container}>
      <Header />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card>
          <Text style={typography.eyebrow}>RECOVERY WORKFLOW</Text>
          <Text style={styles.title}>Scan &amp; Recover</Text>
          <Text style={styles.subtitle}>Select an image to demonstrate scanning and recovery.</Text>

          <TouchableOpacity style={styles.imageBox} onPress={handlePickImage}>
            {scannedImage ? (
              <Image source={{ uri: scannedImage }} style={styles.previewImage} resizeMode="cover" />
            ) : (
              <Text style={styles.pickText}>Tap to select an image carrier to scan</Text>
            )}
          </TouchableOpacity>

          <View style={styles.keyVerifyBox}>
            <View>
              <Text style={styles.keyVerifyTitle}>Security key verification</Text>
              <Text style={styles.keyVerifyDetail}>
                {keyRequired ? 'Verification required before recovery' : 'Optional demo check'}
              </Text>
            </View>
            <Button
              title={keyVerified ? 'Verified ✓' : 'Verify key'}
              variant="secondary"
              onPress={handleVerifyKey}
              disabled={keyVerified}
            />
          </View>

          <Button
            title="Demonstrate recovery"
            onPress={handleDemonstrateRecovery}
            style={styles.actionBtn}
          />

          {recoveryComplete && (
            <View style={styles.resultBox}>
              <Text style={styles.resultTitle}>Recovery demonstration complete</Text>
              <Text style={styles.resultDesc}>
                Activity record saved to session. No file extracted.
              </Text>
            </View>
          )}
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
  imageBox: {
    height: 160,
    backgroundColor: colors.mist,
    borderRadius: spacing.borderRadiusMd,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginVertical: spacing.sm,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  pickText: {
    fontSize: 14,
    color: colors.blue,
    fontWeight: '600',
  },
  keyVerifyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: '#eaf3f6',
    borderRadius: spacing.borderRadiusMd,
    marginVertical: spacing.md,
  },
  keyVerifyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
  },
  keyVerifyDetail: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  actionBtn: {
    marginTop: spacing.xs,
  },
  resultBox: {
    backgroundColor: '#eff7f3',
    borderWidth: 1,
    borderColor: '#bedbcf',
    borderRadius: spacing.borderRadiusMd,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.success,
  },
  resultDesc: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
});
