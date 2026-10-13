import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { KeyRound, Usb } from 'lucide-react-native';
import { colors, spacing, typography } from '../../theme';
import { Card, Button, Header } from '../../components/common';
import { useVaultStore } from '../../store/useVaultStore';

export const SecurityKeysScreen: React.FC = () => {
  const keyConnected = useVaultStore((state) => state.keyConnected);
  const toggleKeyConnected = useVaultStore((state) => state.toggleKeyConnected);
  const keyRequired = useVaultStore((state) => state.keyRequired);
  const toggleKeyRequired = useVaultStore((state) => state.toggleKeyRequired);
  const showToast = useVaultStore((state) => state.showToast);

  const handleConnectToggle = () => {
    toggleKeyConnected();
    showToast(!keyConnected ? 'Demo key connected.' : 'Demo key disconnected.');
  };

  const handleRequireToggle = () => {
    if (!keyConnected) {
      showToast('Connect the demo key first.');
      return;
    }
    toggleKeyRequired();
    showToast(!keyRequired ? 'Key requirement enabled for recovery.' : 'Key requirement disabled.');
  };

  return (
    <View style={styles.container}>
      <Header />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card>
          <View style={styles.headerRow}>
            <Text style={styles.title}>Advanced Protection</Text>
            <KeyRound color={colors.red} size={22} />
          </View>
          <Text style={styles.subtitle}>Configure security key requirements for recovery.</Text>

          <View style={styles.infoRow}>
            <View style={styles.usbIconBox}>
              <Usb color={colors.blue} size={28} />
            </View>
            <View style={styles.infoText}>
              <Text style={styles.keyName}>YubiKey-compatible demo</Text>
              <Text style={styles.keyDesc}>Illustrative key connection; no hardware accessed.</Text>
            </View>
          </View>

          <View style={styles.btnRow}>
            <Button
              title={keyConnected ? 'Disconnect demo key' : 'Connect demo key'}
              variant="secondary"
              onPress={handleConnectToggle}
            />
            <Button
              title={keyRequired ? 'Disable key requirement' : 'Require for recovery'}
              variant="secondary"
              onPress={handleRequireToggle}
            />
          </View>

          <Text style={styles.statusText}>
            {keyConnected ? 'Status: Demo key connected' : 'Status: No demo key connected'}
          </Text>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
  },
  subtitle: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 4,
    marginBottom: spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: spacing.lg,
  },
  usbIconBox: {
    width: 56,
    height: 56,
    borderRadius: spacing.borderRadiusMd,
    backgroundColor: '#e5f0f2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: {
    flex: 1,
  },
  keyName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  keyDesc: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
  btnRow: {
    gap: spacing.sm,
  },
  statusText: {
    fontSize: 12,
    color: colors.muted,
    marginTop: spacing.md,
  },
});
