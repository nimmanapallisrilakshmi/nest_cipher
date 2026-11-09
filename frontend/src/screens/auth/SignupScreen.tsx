import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types';
import { colors, spacing } from '../../theme';
import { Input, Button, BrandMark, AuthArtPanel } from '../../components/common';
import { isValidEmail, isStrongPassword, getPasswordStrengthText } from '../../utils/validation';
import { useAuthStore } from '../../store/useAuthStore';
import { useVaultStore } from '../../store/useVaultStore';

type Props = NativeStackScreenProps<AuthStackParamList, 'Signup'>;

export const SignupScreen: React.FC<Props> = ({ navigation }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [keySetupDemo, setKeySetupDemo] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [termsError, setTermsError] = useState('');

  const signup = useAuthStore((state) => state.signup);
  const isLoading = useAuthStore((state) => state.isLoading);
  const showToast = useVaultStore((state) => state.showToast);

  const handleSignup = async () => {
    const validName = Boolean(name.trim());
    const validE = isValidEmail(email);
    const validP = isStrongPassword(password);
    const validC = confirmPassword === password && Boolean(password);
    const validT = termsAccepted;

    setNameError(validName ? '' : 'Enter your full name.');
    setEmailError(validE ? '' : 'Enter a valid work email.');
    setPasswordError(validP ? '' : 'Use at least 8 characters with a letter and a number.');
    setConfirmError(validC ? '' : 'Passwords do not match.');
    setTermsError(validT ? '' : 'Acknowledge the demo terms to continue.');

    if (!validName || !validE || !validP || !validC || !validT) return;

    try {
      await signup(name, email, password);
      showToast('Account created and signed in successfully!');
    } catch (err: any) {
      showToast(err?.message || 'Account creation failed.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.authFrame}>
          {/* Side / Top Art Illustration */}
          <AuthArtPanel />

          {/* Form Content Area */}
          <View style={styles.formArea}>
            <View style={styles.brandContainer}>
              <BrandMark />
            </View>

            <Text style={styles.eyebrow}>BEGIN WITH CONFIDENCE</Text>
            <Text style={styles.title}>Create your secure workspace</Text>
            <Text style={styles.subtitle}>Protect and recover files with confidence</Text>

            <Input
              label="Full name"
              value={name}
              onChangeText={(t) => {
                setName(t);
                if (nameError) setNameError('');
              }}
              placeholder="John Doe"
              error={nameError}
            />

            <Input
              label="Work email"
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                if (emailError) setEmailError('');
              }}
              placeholder="name@company.com"
              keyboardType="email-address"
              autoCapitalize="none"
              error={emailError}
            />

            <Input
              label="Password"
              value={password}
              onChangeText={(t) => {
                setPassword(t);
                if (passwordError) setPasswordError('');
              }}
              secureTextEntry
              error={passwordError}
            />
            <Text style={styles.strengthText}>{getPasswordStrengthText(password)}</Text>

            <Input
              label="Confirm password"
              value={confirmPassword}
              onChangeText={(t) => {
                setConfirmPassword(t);
                if (confirmError) setConfirmError('');
              }}
              secureTextEntry
              error={confirmError}
            />

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => setKeySetupDemo(!keySetupDemo)}
            >
              <View style={[styles.checkbox, keySetupDemo && styles.checkboxChecked]}>
                {keySetupDemo && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>
                Explore optional security-key setup (demo)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => {
                setTermsAccepted(!termsAccepted);
                if (termsError) setTermsError('');
              }}
            >
              <View style={[styles.checkbox, termsAccepted && styles.checkboxChecked]}>
                {termsAccepted && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>
                I understand this is a demonstration, not a live security service.
              </Text>
            </TouchableOpacity>
            {termsError ? <Text style={styles.errorText}>{termsError}</Text> : null}

            <Button
              title="Create account"
              onPress={handleSignup}
              loading={isLoading}
              style={styles.submitBtn}
            />

            <View style={styles.signinPrompt}>
              <Text style={styles.promptText}>Already have an account?</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.linkText}>Sign in</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.md,
    justifyContent: 'center',
    minHeight: '100%',
  },
  authFrame: {
    backgroundColor: colors.formBackground,
    borderRadius: spacing.borderRadiusPanel,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#17344c',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
  },
  formArea: {
    padding: spacing.lg,
  },
  brandContainer: {
    marginBottom: spacing.lg,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.red,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 30,
    fontWeight: '600',
    color: colors.ink,
    marginTop: 6,
  },
  subtitle: {
    fontSize: 15,
    color: colors.muted,
    marginTop: 4,
    marginBottom: spacing.lg,
  },
  strengthText: {
    fontSize: 12,
    color: colors.muted,
    marginTop: -8,
    marginBottom: spacing.sm,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginVertical: 6,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: colors.red,
    borderColor: colors.red,
  },
  checkmark: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '700',
  },
  checkboxLabel: {
    fontSize: 15,
    color: colors.ink,
    flex: 1,
  },
  errorText: {
    fontSize: 12,
    color: colors.error,
    marginTop: 4,
  },
  submitBtn: {
    marginTop: spacing.md,
    backgroundColor: colors.ink,
  },
  signinPrompt: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.lg,
  },
  promptText: {
    fontSize: 15,
    color: colors.muted,
  },
  linkText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.blue,
    textDecorationLine: 'underline',
  },
});
