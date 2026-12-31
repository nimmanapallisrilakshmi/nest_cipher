import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  FileCheck2,
  Images,
  ScanSearch,
  ShieldCheck,
  FileText,
  Scan,
  Key,
  ArrowRight,
} from 'lucide-react-native';
import { colors, spacing, typography } from '../../theme';
import { Card, Header } from '../../components/common';
import { ActivityRow } from '../../components/vault/ActivityRow';
import { useVaultStore } from '../../store/useVaultStore';
import { ActivityRecord, MainTabParamList } from '../../types';

export const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const records = useVaultStore((state) => state.records);
  const loadRecords = useVaultStore((state) => state.loadRecords);
  const showToast = useVaultStore((state) => state.showToast);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const protectedCount = records.filter((r) => r.action_type === 'protect').length;
  const sharedCount = records.filter((r) => r.action_type === 'share').length;
  const recoveryCount = records.filter((r) => r.action_type === 'recover').length;
  const recentRecoveries = records.filter((r) => r.action_type === 'recover').slice(0, 3);

  const handleShare = (record: ActivityRecord) => {
    showToast(`Summary copied for ${record.file_name}`);
  };

  const handleScan = (record: ActivityRecord) => {
    showToast(`Scanning record: ${record.file_name}`);
    navigation.navigate('ScanRecover');
  };

  return (
    <View style={styles.container}>
      <Header />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Hero Section */}
        <Card style={styles.heroCard}>
          <Text style={typography.eyebrow}>WORKSPACE OVERVIEW</Text>
          <Text style={styles.heroTitle}>Clarity at every step of protection.</Text>
          <Text style={styles.heroDesc}>
            Explore an intentional path from file selection to image carrier and recovery.
          </Text>
          <Text style={styles.demoDisclosure}>
            Prototype only: metadata saved locally. No external server upload.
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

        {/* Guided Workflows Section (Matching Reference Image) */}
        <Card style={styles.guidedWorkflowsPanel}>
          <View style={styles.workflowHeaderRow}>
            <Text style={styles.workflowHeaderTitle}>Guided Workflows</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Activity')}>
              <Text style={styles.workflowViewAllLink}>View all in Activity</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.workflowHeaderSub}>
            Quickly jump to file protection, carrier extraction, or security key management.
          </Text>

          <View style={styles.workflowCardsGrid}>
            {/* Card 1: Protect a File */}
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.workflowCard}
              onPress={() => navigation.navigate('Protect')}
            >
              <View style={styles.workflowCardTop}>
                <View style={styles.workflowIconBadge}>
                  <FileText size={18} color="#244b67" />
                </View>
                <ArrowRight size={16} color="#8da2b5" />
              </View>
              <View style={styles.workflowCardBottom}>
                <Text style={styles.workflowCardTitle}>Protect a File</Text>
                <Text style={styles.workflowCardDesc}>
                  Encrypt with AES-256-GCM and embed in an image carrier.
                </Text>
              </View>
            </TouchableOpacity>

            {/* Card 2: Scan & Recover */}
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.workflowCard}
              onPress={() => navigation.navigate('ScanRecover')}
            >
              <View style={styles.workflowCardTop}>
                <View style={styles.workflowIconBadge}>
                  <Scan size={18} color="#244b67" />
                </View>
                <ArrowRight size={16} color="#8da2b5" />
              </View>
              <View style={styles.workflowCardBottom}>
                <Text style={styles.workflowCardTitle}>Scan &amp; Recover</Text>
                <Text style={styles.workflowCardDesc}>
                  Extract hidden payload and verify authentication tag.
                </Text>
              </View>
            </TouchableOpacity>

            {/* Card 3: Security Keys */}
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.workflowCard}
              onPress={() => navigation.navigate('SecurityKeys')}
            >
              <View style={styles.workflowCardTop}>
                <View style={styles.workflowIconBadge}>
                  <Key size={18} color="#244b67" />
                </View>
                <ArrowRight size={16} color="#8da2b5" />
              </View>
              <View style={styles.workflowCardBottom}>
                <Text style={styles.workflowCardTitle}>Security Keys</Text>
                <Text style={styles.workflowCardDesc}>
                  Configure hardware token demo for two-factor recovery.
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Recent Recoveries */}
        <Card style={styles.sideCard}>
          <Text style={styles.sideCardTitle}>Recent recoveries</Text>
          {recentRecoveries.length === 0 ? (
            <Text style={styles.emptyText}>No recoveries recorded yet.</Text>
          ) : (
            <View style={styles.recentList}>
              {recentRecoveries.map((item) => (
                <View key={item.__backendId} style={styles.recentItem}>
                  <Text style={styles.recentFileName} numberOfLines={1}>
                    {item.file_name}
                  </Text>
                  <View style={styles.recentMeta}>
                    <Text style={styles.recentDate}>{item.protection_date.substring(0, 10)}</Text>
                    <View
                      style={[
                        styles.statusChip,
                        item.status.includes('failed') ? styles.chipError : styles.chipSuccess,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusChipText,
                          item.status.includes('failed')
                            ? styles.chipErrorText
                            : styles.chipSuccessText,
                        ]}
                      >
                        {item.status.includes('failed') ? 'Failed' : 'Success'}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </Card>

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
  /* Guided Workflows Styles */
  guidedWorkflowsPanel: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderColor: '#e1e9ec',
    borderWidth: 1,
  },
  workflowHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  workflowHeaderTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.ink,
  },
  workflowViewAllLink: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.ink,
    textDecorationLine: 'underline',
  },
  workflowHeaderSub: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 4,
    marginBottom: spacing.md,
  },
  workflowCardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  workflowCard: {
    flex: 1,
    minWidth: 220,
    minHeight: 140,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e1e9ec',
    borderRadius: 14,
    padding: 16,
    justifyContent: 'space-between',
  },
  workflowCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  workflowIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#eaf2f5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  workflowCardBottom: {
    marginTop: 24,
  },
  workflowCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  workflowCardDesc: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 4,
    lineHeight: 16,
  },
  sideCard: {
    padding: spacing.md,
  },
  sideCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  recentList: {
    gap: spacing.sm,
  },
  recentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#eef2f5',
  },
  recentFileName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
    flex: 1,
  },
  recentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  recentDate: {
    fontSize: 11,
    color: colors.muted,
  },
  statusChip: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  chipSuccess: {
    backgroundColor: '#eaf5f0',
  },
  chipError: {
    backgroundColor: '#faebeb',
  },
  statusChipText: {
    fontSize: 10,
    fontWeight: '600',
  },
  chipSuccessText: {
    color: colors.success,
  },
  chipErrorText: {
    color: colors.error,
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
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
    marginBottom: spacing.sm,
  },
  emptyText: {
    fontSize: 13,
    color: colors.muted,
    fontStyle: 'italic',
    paddingVertical: 8,
  },
});
