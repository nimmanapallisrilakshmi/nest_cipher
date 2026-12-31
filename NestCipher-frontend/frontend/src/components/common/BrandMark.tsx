import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ShieldCheck } from 'lucide-react-native';
import { colors } from '../../theme';

interface BrandMarkProps {
  subtitle?: string;
  size?: 'normal' | 'small';
}

export const BrandMark: React.FC<BrandMarkProps> = ({ subtitle, size = 'normal' }) => {
  const isSmall = size === 'small';

  return (
    <View style={styles.container}>
      <View style={[styles.brandIcon, isSmall && styles.brandIconSmall]}>
        <ShieldCheck color={colors.blue} size={isSmall ? 18 : 23} />
      </View>
      <View>
        <Text style={[styles.brandText, isSmall && styles.brandTextSmall]}>
          Secure Image Vault
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 11,
  },
  brandIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: colors.brandIconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandIconSmall: {
    width: 36,
    height: 36,
    borderRadius: 8,
  },
  brandText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.3,
  },
  brandTextSmall: {
    fontSize: 14,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.red,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginTop: 2,
  },
});
