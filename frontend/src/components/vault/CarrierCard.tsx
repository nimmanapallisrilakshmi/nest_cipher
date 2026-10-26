import React from 'react';
import { TouchableOpacity, Image, Text, View, StyleSheet } from 'react-native';
import { CarrierImage } from '../../types';
import { colors, spacing } from '../../theme';

interface CarrierCardProps {
  carrier: CarrierImage;
  isSelected: boolean;
  onSelect: (carrier: CarrierImage) => void;
  compact?: boolean;
}

export const CarrierCard: React.FC<CarrierCardProps> = ({ carrier, isSelected, onSelect, compact }) => {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onSelect(carrier)}
      style={[styles.card, isSelected && styles.selectedCard, compact && styles.cardCompact]}
    >
      <Image
        source={{ uri: carrier.imageUrl }}
        style={[styles.image, compact && styles.imageCompact]}
        resizeMode="cover"
      />
      <View style={[styles.info, compact && styles.infoCompact]}>
        <Text style={[styles.name, compact && styles.nameCompact]} numberOfLines={1}>
          {carrier.name}
        </Text>
        <Text style={[styles.capacity, compact && styles.capacityCompact]}>
          {carrier.capacityMb} MB
        </Text>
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
  cardCompact: {
    marginBottom: 4,
    borderRadius: 6,
  },
  selectedCard: {
    borderColor: colors.cardSelectedBorder,
  },
  image: {
    width: '100%',
    height: 80,
  },
  imageCompact: {
    height: 38,
  },
  info: {
    padding: spacing.xs + 2,
  },
  infoCompact: {
    padding: 3,
  },
  name: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  nameCompact: {
    fontSize: 10,
    fontWeight: '600',
  },
  capacity: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
  capacityCompact: {
    fontSize: 9,
    marginTop: 0,
  },
});
