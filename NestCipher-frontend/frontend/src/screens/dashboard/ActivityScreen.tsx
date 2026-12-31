import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { colors, spacing } from '../../theme';
import { Card, Header } from '../../components/common';
import { ActivityRow } from '../../components/vault/ActivityRow';
import { useVaultStore } from '../../store/useVaultStore';
import { ActivityRecord } from '../../types';

export const ActivityScreen: React.FC = () => {
  const records = useVaultStore((state) => state.records);
  const showToast = useVaultStore((state) => state.showToast);

  const handleShare = (record: ActivityRecord) => {
    showToast(`Summary copied for ${record.file_name}`);
  };

  const handleScan = (record: ActivityRecord) => {
    showToast(`Scanning record: ${record.file_name}`);
  };

  return (
    <View style={styles.container}>
      <Header />
      <View style={styles.content}>
        <Card style={styles.card}>
          <Text style={styles.title}>Recent Activity Log</Text>
          <Text style={styles.subtitle}>All activity records stored in local session.</Text>

          {records.length === 0 ? (
            <Text style={styles.emptyText}>No activity saved yet.</Text>
          ) : (
            <FlatList
              data={records}
              keyExtractor={(item) => item.__backendId}
              renderItem={({ item }) => (
                <ActivityRow record={item} onShare={handleShare} onScan={handleScan} />
              )}
            />
          )}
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
  content: {
    flex: 1,
    padding: spacing.md,
  },
  card: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.ink,
  },
  subtitle: {
    fontSize: 13,
    color: colors.muted,
    marginBottom: spacing.md,
  },
  emptyText: {
    fontSize: 14,
    color: colors.muted,
    paddingVertical: spacing.lg,
    textAlign: 'center',
  },
});
