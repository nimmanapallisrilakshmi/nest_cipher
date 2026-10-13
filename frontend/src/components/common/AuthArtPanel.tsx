import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ShieldCheck } from 'lucide-react-native';
import { colors, spacing } from '../../theme';

export const AuthArtPanel: React.FC = () => {
  return (
    <View style={styles.artContainer}>
      <View style={styles.headerArea}>
        <Text style={styles.eyebrow}>A MORE CONSIDERED WAY TO PROTECT</Text>
        <Text style={styles.title}>Security, with room to breathe.</Text>
      </View>

      <View style={styles.symbolBox}>
        <View style={styles.symbolInner}>
          <ShieldCheck color={colors.blue} size={76} />
        </View>
      </View>

      <Text style={styles.dots}>✳ · ✳</Text>

      <Text style={styles.caption}>
        File → image → lock → key. An illustrated protection journey.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  artContainer: {
    minHeight: 280,
    backgroundColor: '#eaf3f6',
    padding: spacing.lg,
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  headerArea: {
    width: '100%',
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.red,
    letterSpacing: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.ink,
    marginTop: 8,
  },
  symbolBox: {
    width: 140,
    height: 140,
    borderRadius: spacing.borderRadiusSymbol,
    borderWidth: 1,
    borderColor: '#9dbbc9',
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.md,
    transform: [{ rotate: '-5deg' }],
    shadowColor: '#274b68',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 4,
  },
  symbolInner: {
    padding: spacing.md,
  },
  dots: {
    color: colors.red,
    fontSize: 22,
    letterSpacing: 12,
    marginVertical: 4,
  },
  caption: {
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 4,
  },
});
