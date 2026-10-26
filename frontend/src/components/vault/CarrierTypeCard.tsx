import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { Image as ImageIcon, Video } from 'lucide-react-native';
import { colors, spacing } from '../../theme';

export interface CarrierTypeCardProps {
  type: 'image' | 'video';
  isSelected: boolean;
  onSelect: (type: 'image' | 'video') => void;
  autoDetected?: boolean;
}

export const CarrierTypeCard: React.FC<CarrierTypeCardProps> = ({
  type,
  isSelected,
  onSelect,
  autoDetected,
}) => {
  const isImage = type === 'image';
  const title = isImage ? 'Image Carrier' : 'Video Carrier';
  const subtitle = isImage
    ? 'PNG / JPEG (LSB Steganography)'
    : 'MP4 / WebM (frame embedding, Beta)';

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onSelect(type)}
      style={[styles.card, isSelected && styles.selectedCard]}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
    >
      <View style={styles.contentRow}>
        <View style={styles.iconCircle}>
          {isImage ? (
            <ImageIcon color={colors.blue} size={18} />
          ) : (
            <Video color={colors.blue} size={18} />
          )}
        </View>
        <View style={styles.textContainer}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{title}</Text>
            {autoDetected && isSelected && (
              <View style={styles.autoBadge}>
                <Text style={styles.autoBadgeText}>Auto</Text>
              </View>
            )}
          </View>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: spacing.borderRadiusMd,
    padding: spacing.sm + 2,
    marginVertical: 4,
  },
  selectedCard: {
    borderColor: '#172f4b',
    borderWidth: 2,
    backgroundColor: '#f0f6f8',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.mist,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  autoBadge: {
    backgroundColor: colors.successBg,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  autoBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.success,
  },
  subtitle: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
});
