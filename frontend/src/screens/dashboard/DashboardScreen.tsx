import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList } from 'react-native';
import { FileCheck2, Images, ScanSearch, ShieldCheck } from 'lucide-react-native';
import { colors, spacing, typography } from '../../theme';
import { Card, Header } from '../../components/common';
import { ActivityRow } from '../../components/vault/ActivityRow';
import { useVaultStore } from '../../store/useVaultStore';
import { ActivityRecord } from '../../types';

export const DashboardScreen: React.FC = () => {
  const records = useVaultStore((state) => state.records);
  const loadRecords = useVaultStore((state) => state.loadRecords);
  const showToast = useVaultStore((state) => state.showToast);

  useEffect(() => {
    loadRecords();
  }, []);

  const protectedCount = records.filter((r) => r.action_type === 'protect').length;
  const sharedCount = records.filter((r) => r.action_type === 'share').length;
  const recoveryCount = records.filter((r) => r.action_type === 'recover').length;

  const handleShare = (record: ActivityRecord) => {
    showToast(`Summary copied for ${record.file_name}`);
  };

  const handleScan = (record: ActivityRecord) => {
    showToast(`Scanning record: ${record.file_name}`);
  };

  return (
    <View style={styles.container}>
      <Header />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Hero Section */}
        <Card style={styles.heroCard}>
          <Text style={typography.eyebrow}>WORKSPACE OVERVIEW</Text>
          <Text style={styles.heroTitle}>Clarity at every layer of protection.</Text>
          <Text style={styles.heroDesc}>
            Explore an intentional path from file selection to image carrier and recovery.
          </Text>
          <Text style={styles.demoDisclosure}>
            Prototype mode: metadata saved locally. No external server upload.
          </Text>
        </Card>

        {/* Overview Metric Cards */}
        <View style={styles.metricsGrid}>
          <Card style={styles.metricCard}>
            <FileCheck2 color={colors.blue} size={22} />
            <Text style={styles.metricLabel}>Protected files</Text>
            <Text style={styles.metricValue}>{protectedCount}</Text>
          </Card>

          <Card style={styles.metricCard}>
            <Images color={colors.blue} size={22} />
            <Text style={styles.metricLabel}>Shared summaries</Text>
            <Text style={styles.metricValue}>{sharedCount}</Text>
          </Card>

          <Card style={styles.metricCard}>
            <ScanSearch color={colors.blue} size={22} />
            <Text style={styles.metricLabel}>Recoveries</Text>
            <Text style={styles.metricValue}>{recoveryCount}</Text>
          </Card>

          <Card style={styles.metricCard}>
            <ShieldCheck color={colors.red} size={22} />
            <Text style={styles.metricLabel}>Security status</Text>
            <Text style={styles.metricStatusText}>Active Workspace</Text>
          </Card>
        </View>

        {/* Recent Activity List */}
        <Card style={styles.activityCard}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <Text style={styles.sectionSubtitle}>Activity records stored in local session.</Text>

          {records.length === 0 ? (
            <Text style={styles.emptyText}>No activity records saved yet.</Text>
          ) : (
            <FlatList
              data={records.slice(0, 5)}
              keyExtractor={(item) => item.__backendId}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <ActivityRow record={item} onShare={handleShare} onScan={handleScan} />
              )}
            />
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
    gap: spacing.md,
  },
  heroCard: {
    backgroundColor: '#f8faf7',
    borderColor: '#cbdfe7',
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
    marginTop: 4,
  },
  heroDesc: {
    fontSize: 14,
    color: colors.muted,
    marginTop: 6,
  },
  demoDisclosure: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.blue,
    marginTop: 12,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metricCard: {
    flex: 1,
    minWidth: '45%',
    padding: spacing.md,
  },
  metricLabel: {
    fontSize: 12,
    color: colors.muted,
    marginTop: spacing.sm,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.ink,
    marginTop: 2,
  },
  metricStatusText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
    marginTop: 4,
  },
  activityCard: {
    padding: spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: colors.muted,
    marginBottom: spacing.md,
  },
  emptyText: {
    fontSize: 14,
    color: colors.muted,
    paddingVertical: spacing.md,
    textAlign: 'center',
  },
});
