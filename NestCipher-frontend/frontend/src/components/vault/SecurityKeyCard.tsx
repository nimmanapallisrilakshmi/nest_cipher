import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Key, Usb } from 'lucide-react-native';
import { colors, spacing } from '../../theme';

export interface SecurityKeyCardProps {
  isConnected: boolean;
  isVerified: boolean;
  isRequired: boolean;
  onConnect: () => void;
  onVerify: () => void;
  title?: string;
  helper?: string;
}

export const SecurityKeyCard: React.FC<SecurityKeyCardProps> = ({
  isConnected,
  isVerified,
  isRequired,
  onConnect,
  onVerify,
  title = 'YubiKey-compatible demo',
  helper = 'Illustrative key connection; no hardware accessed.',
}) => {
  const isBlocked = !isRequired;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.cardTitle}>Security key verification</Text>
        <Key color={colors.red} size={18} />
      </View>

      <View style={styles.keyRow}>
        <View style={styles.usbIconBox}>
          <Usb color={colors.blue} size={24} />
        </View>
        <View style={styles.textCol}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.helper}>{helper}</Text>
        </View>
      </View>

      <View style={styles.btnRow}>
        <TouchableOpacity
          style={styles.btnSecondary}
          onPress={onConnect}
        >
          <Text style={styles.btnText}>
            {isConnected ? 'Disconnect key' : 'Connect demo key'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btnSecondary, (!isConnected || isBlocked) && styles.btnDisabled]}
          onPress={onVerify}
          disabled={!isConnected || isBlocked}
        >
          <Text style={styles.btnText}>
            {isVerified ? 'Key verified ✓' : 'Verify key for recovery'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.statusText}>
        {isVerified
          ? 'Key verified'
          : isConnected
          ? 'Demo key connected · WebAuthn ready'
          : 'No demo key connected'}
      </Text>

      {isBlocked && (
        <Text style={styles.blockedNotice}>
          Not required for Basic protection
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: spacing.borderRadiusMd,
    padding: spacing.md,
    marginVertical: spacing.sm,
  },
  blockedCard: {
    opacity: 0.6,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
  },
  keyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginVertical: spacing.xs,
  },
  usbIconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#e5f0f2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: {
    flex: 1,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  helper: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
  btnRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: spacing.sm,
  },
  btnSecondary: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#b9ccd5',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  btnDisabled: {
    opacity: 0.5,
  },
  btnText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.ink,
  },
  statusText: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 8,
  },
  blockedNotice: {
    fontSize: 11,
    color: colors.muted,
    fontStyle: 'italic',
    marginTop: 4,
  },
});
