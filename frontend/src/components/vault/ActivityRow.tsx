import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FileCheck2 } from 'lucide-react-native';
import { ActivityRecord } from '../../types';
import { colors, spacing } from '../../theme';
import { formatDate } from '../../utils/formatters';

interface ActivityRowProps {
  record: ActivityRecord;
  onShare: (record: ActivityRecord) => void;
  onScan: (record: ActivityRecord) => void;
}

export const ActivityRow: React.FC<ActivityRowProps> = ({ record, onShare, onScan }) => {
  const isAuthEvent = record.action_type?.startsWith('auth_');

  return (
    <View style={styles.container}>
      <View style={styles.leftRow}>
        <View style={styles.iconBox}>
          <FileCheck2 color={colors.blue} size={18} />
        </View>
        <View style={styles.textDetails}>
          <Text style={styles.filename} numberOfLines={1}>
            {record.file_name || 'Untitled record'}
          </Text>
          <Text style={styles.subtext}>
            {record.file_size} · {record.carrier_image}
          </Text>
        </View>
      </View>

      <View style={styles.rightRow}>
        <Text style={styles.date}>{formatDate(record.protection_date)}</Text>
        
        {!isAuthEvent && (
          <View style={styles.actions}>
            <TouchableOpacity style={styles.smallBtn} onPress={() => onShare(record)}>
              <Text style={styles.smallBtnText}>Share</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.smallBtn} onPress={() => onScan(record)}>
              <Text style={styles.smallBtnText}>Scan</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderColor: colors.line,
    gap: 8,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: spacing.borderRadiusSm,
    backgroundColor: '#e7f1f3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textDetails: {
    flex: 1,
  },
  filename: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
  },
  subtext: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  rightRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    fontSize: 12,
    color: colors.muted,
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
  },
  smallBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#b9ccd5',
    backgroundColor: colors.white,
  },
  smallBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.ink,
  },
});
