import React from 'react';
import { TouchableOpacity, Image, Text, View, StyleSheet } from 'react-native';
import { CarrierImage } from '../../types';
import { colors, spacing } from '../../theme';

interface CarrierCardProps {
  carrier: CarrierImage;
  isSelected: boolean;
  onSelect: (carrier: CarrierImage) => void;
}

export const CarrierCard: React.FC<CarrierCardProps> = ({ carrier, isSelected, onSelect }) => {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onSelect(carrier)}
      style={[styles.card, isSelected && styles.selectedCard]}
    >
      <Image source={{ uri: carrier.imageUrl }} style={styles.image} resizeMode="cover" />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{carrier.name}</Text>
        <Text style={styles.capacity}>{carrier.capacityMb} MB capacity</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.cardBackground,
    borderRadius: spacing.borderRadiusMd,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    marginBottom: spacing.sm,
  },
  selectedCard: {
    borderColor: colors.cardSelectedBorder,
  },
  image: {
    width: '100%',
    height: 80,
  },
  info: {
    padding: spacing.xs + 2,
  },
  name: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  capacity: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
});
