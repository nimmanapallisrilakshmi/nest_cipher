import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { colors, spacing } from '../../theme';

export interface PassphraseInputProps {
  value: string;
  onChangeText: (text: string) => void;
  label?: string;
  placeholder?: string;
  rightHelper?: string;
  error?: string;
}

export const PassphraseInput: React.FC<PassphraseInputProps> = ({
  value,
  onChangeText,
  label = 'PASSPHRASE',
  placeholder = 'Enter the passphrase used to protect this file',
  rightHelper = 'Must match the original',
  error,
}) => {
  const [showText, setShowText] = useState(false);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.eyebrow}>{label}</Text>
        {rightHelper ? <Text style={styles.rightHelper}>{rightHelper}</Text> : null}
      </View>
      <View style={[styles.inputWrapper, Boolean(error) ? styles.inputError : undefined]}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9ca3af"
          secureTextEntry={!showText}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity
          style={styles.eyeBtn}
          onPress={() => setShowText(!showText)}
          accessibilityLabel={showText ? 'Hide passphrase' : 'Show passphrase'}
        >
          {showText ? (
            <EyeOff color={colors.muted} size={18} />
          ) : (
            <Eye color={colors.muted} size={18} />
          )}
        </TouchableOpacity>
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.muted,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  rightHelper: {
    fontSize: 11,
    color: colors.muted,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#bdcfd8',
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  inputError: {
    borderColor: colors.error,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.ink,
  },
  eyeBtn: {
    padding: 6,
  },
  errorText: {
    fontSize: 12,
    color: colors.error,
    marginTop: 4,
    fontWeight: '500',
  },
});
