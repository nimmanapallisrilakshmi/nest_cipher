import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Check, ShieldCheck, Download, AlertCircle, AlertTriangle, CameraOff } from 'lucide-react-native';
import { colors, spacing } from '../../theme';

export interface RecoveredFileInfo {
  fileName: string;
  size: string;
  hash: string;
}

export interface ResultCardProps {
  resultType: 'success' | 'tampered' | 'no_payload' | 'camera_failed' | null;
  recoveredFile?: RecoveredFileInfo | null;
  onDownload?: () => void;
  onRecoverAnother?: () => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  resultType,
  recoveredFile,
  onDownload,
  onRecoverAnother,
}) => {
  if (!resultType) return null;

  if (resultType === 'success' && recoveredFile) {
    return (
      <View style={styles.successCard}>
        <View style={styles.iconCircle}>
          <Check color="#ffffff" size={18} />
        </View>
        <View style={styles.successContent}>
          <View style={styles.chipRow}>
            <View style={styles.chipPrimary}>
              <Text style={styles.chipPrimaryText}>File recovered</Text>
            </View>
            <View style={styles.chipBadge}>
              <ShieldCheck color="#065f46" size={12} />
              <Text style={styles.chipBadgeText}>Authentication tag verified</Text>
            </View>
          </View>

          <Text style={styles.fileName}>{recoveredFile.fileName}</Text>
          <Text style={styles.metaText}>Size: {recoveredFile.size}</Text>

          <View style={styles.hashBox}>
            <Text style={styles.hashLabel}>SHA-256:</Text>
            <Text style={styles.hashValue} numberOfLines={2}>
              {recoveredFile.hash}
            </Text>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.downloadBtn} onPress={onDownload}>
              <Download color="#ffffff" size={14} />
              <Text style={styles.downloadBtnText}>Download recovered file</Text>
            </TouchableOpacity>
            {onRecoverAnother && (
              <TouchableOpacity onPress={onRecoverAnother} style={styles.recoverAnotherBtn}>
                <Text style={styles.recoverAnotherText}>Recover another</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  }

  if (resultType === 'tampered') {
    return (
      <View style={styles.errorBox}>
        <AlertCircle color="#991b1b" size={18} />
        <Text style={styles.errorText}>
          Wrong passphrase or the file was tampered with.
        </Text>
      </View>
    );
  }

  if (resultType === 'no_payload') {
    return (
      <View style={styles.warningBox}>
        <AlertTriangle color="#92400e" size={18} />
        <Text style={styles.warningText}>
          No NestCipher payload found in this file.
        </Text>
      </View>
    );
  }

  if (resultType === 'camera_failed') {
    return (
      <View style={styles.warningBox}>
        <CameraOff color="#92400e" size={18} />
        <Text style={styles.warningText}>
          Camera capture re-sampled pixel data and destroyed the embedded payload. Please use the original file.
        </Text>
      </View>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  successCard: {
    flexDirection: 'row',
    backgroundColor: '#e8f3ef',
    borderWidth: 1,
    borderColor: '#b4ded7',
    borderRadius: spacing.borderRadiusMd,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  successContent: {
    flex: 1,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6,
  },
  chipPrimary: {
    backgroundColor: colors.success,
    borderRadius: 50,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  chipPrimaryText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  chipBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#d1fae5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    borderRadius: 50,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  chipBadgeText: {
    color: '#065f46',
    fontSize: 11,
    fontWeight: '600',
  },
  fileName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
    marginTop: 2,
  },
  metaText: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  hashBox: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 6,
    padding: 6,
    marginTop: 6,
  },
  hashLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#166534',
  },
  hashValue: {
    fontSize: 10,
    fontFamily: 'monospace',
    color: '#166534',
    marginTop: 1,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
  },
  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.success,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  downloadBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  recoverAnotherBtn: {
    paddingVertical: 4,
  },
  recoverAnotherText: {
    color: colors.blue,
    fontSize: 12,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: '#fca5a5',
    borderRadius: spacing.borderRadiusMd,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  errorText: {
    flex: 1,
    color: '#991b1b',
    fontSize: 12,
    fontWeight: '600',
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fef3c7',
    borderWidth: 1,
    borderColor: '#fde68a',
    borderRadius: spacing.borderRadiusMd,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  warningText: {
    flex: 1,
    color: '#92400e',
    fontSize: 12,
    fontWeight: '600',
  },
});
