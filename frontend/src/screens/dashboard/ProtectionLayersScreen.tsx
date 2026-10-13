import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { FileLock2, LockKeyhole, Image, ScanSearch } from 'lucide-react-native';
import { colors, spacing } from '../../theme';
import { Card, Header } from '../../components/common';

export const ProtectionLayersScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Header />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card>
          <Text style={styles.title}>Protection Layers</Text>
          <Text style={styles.subtitle}>Conceptual view of the security journey.</Text>

          <View style={styles.grid}>
            <View style={styles.layerCard}>
              <FileLock2 color={colors.blue} size={24} />
              <Text style={styles.layerTitle}>File Protection</Text>
              <Text style={styles.layerDesc}>Select and organize local files safely.</Text>
            </View>

            <View style={styles.layerCard}>
              <LockKeyhole color={colors.blue} size={24} />
              <Text style={styles.layerTitle}>Encryption</Text>
              <Text style={styles.layerDesc}>Conceptual cryptographic protection layer.</Text>
            </View>

            <View style={styles.layerCard}>
              <Image color={colors.blue} size={24} />
              <Text style={styles.layerTitle}>Image Embedding</Text>
              <Text style={styles.layerDesc}>Mapping data payload to image carriers.</Text>
            </View>

            <View style={styles.layerCard}>
              <ScanSearch color={colors.blue} size={24} />
              <Text style={styles.layerTitle}>Recovery Verification</Text>
              <Text style={styles.layerDesc}>Scanning and security key verification.</Text>
            </View>
          </View>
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
  },
  subtitle: {
    fontSize: 13,
    color: colors.muted,
    marginBottom: spacing.lg,
  },
  grid: {
    gap: spacing.md,
  },
  layerCard: {
    backgroundColor: '#eef5f5',
    borderRadius: spacing.borderRadiusMd,
    padding: spacing.md,
  },
  layerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
    marginTop: spacing.xs,
  },
  layerDesc: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
});
