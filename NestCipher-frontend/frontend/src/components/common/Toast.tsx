import React, { useEffect } from 'react';
import { Text, StyleSheet, Animated } from 'react-native';
import { colors, spacing } from '../../theme';
import { useVaultStore } from '../../store/useVaultStore';

export const Toast: React.FC = () => {
  const message = useVaultStore((state) => state.toastMessage);
  const clearToast = useVaultStore((state) => state.clearToast);
  const opacity = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (message) {
      Animated.timing(opacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }).start();

      const timer = setTimeout(() => {
        Animated.timing(opacity, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }).start(() => clearToast());
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [message]);

  if (!message) return null;

  return (
    <Animated.View style={[styles.toast, { opacity }]}>
      <Text style={styles.toastText}>{message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    bottom: 24,
    left: spacing.md,
    right: spacing.md,
    backgroundColor: colors.ink,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: spacing.borderRadiusMd,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
    zIndex: 999,
  },
  toastText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '500',
  },
});
