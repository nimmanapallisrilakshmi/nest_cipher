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
import { ShieldCheck, Eye, EyeOff, KeyRound } from 'lucide-react-native';
import { AuthStackParamList } from '../../types';
import { colors, spacing } from '../../theme';
import { Input, Button, BrandMark, AuthArtPanel } from '../../components/common';
import { isValidEmail } from '../../utils/validation';
import { useAuthStore } from '../../store/useAuthStore';
import { useVaultStore } from '../../store/useVaultStore';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const showToast = useVaultStore((state) => state.showToast);

  const handleSignIn = async () => {
    const validE = isValidEmail(email);
    const validP = Boolean(password);

    setEmailError(validE ? '' : 'Enter a valid email address.');
    setPasswordError(validP ? '' : 'Enter a password to continue.');

    if (!validE || !validP) return;

    try {
      await login(email, password);
      showToast('Signed in successfully.');
    } catch (err: any) {
      showToast(err?.message || 'Authentication failed.');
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

            <Text style={styles.eyebrow}>PRIVATE WORKSPACE · DEMO</Text>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>Secure access to your protected files</Text>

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

            <View style={styles.passwordHeader}>
              <Text style={styles.label}>Password</Text>
              <TouchableOpacity
                onPress={() => showToast('Enter any valid email and non-empty password to explore.')}
              >
                <Text style={styles.forgotText}>Forgot password?</Text>
              </TouchableOpacity>
            </View>

            <Input
              value={password}
              onChangeText={(t) => {
                setPassword(t);
                if (passwordError) setPasswordError('');
              }}
              secureTextEntry={!showPassword}
              error={passwordError}
              rightElement={
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                  {showPassword ? (
                    <EyeOff color={colors.ink} size={19} />
                  ) : (
                    <Eye color={colors.ink} size={19} />
                  )}
                </TouchableOpacity>
              }
            />

            <TouchableOpacity
              style={styles.rememberRow}
              onPress={() => setRememberMe(!rememberMe)}
            >
              <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                {rememberMe && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.rememberText}>Remember me for this visit</Text>
            </TouchableOpacity>

            <Button
              title="Sign in"
              onPress={handleSignIn}
              loading={isLoading}
              style={styles.submitBtn}
            />

            <Button
              title="Continue with security key"
              variant="secondary"
              onPress={() => showToast('Physical security-key sign-in is not available in this demo.')}
              icon={<KeyRound color={colors.ink} size={18} />}
              style={styles.keyBtn}
            />

            <View style={styles.signupPrompt}>
              <Text style={styles.promptText}>New to the vault?</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                <Text style={styles.linkText}>Create an account</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.reassuranceFooter}>
              <ShieldCheck color={colors.blue} size={18} />
              <Text style={styles.reassuranceText}>
                Demo access only. Your password is never saved to the Canva Sheet.
              </Text>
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
  passwordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
  },
  forgotText: {
    fontSize: 15,
    color: colors.blue,
    textDecorationLine: 'underline',
  },
  eyeBtn: {
    padding: 6,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: spacing.sm,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    alignItems: 'center',
    justifyContent: 'center',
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
  rememberText: {
    fontSize: 15,
    color: colors.ink,
  },
  submitBtn: {
    marginTop: spacing.md,
    backgroundColor: colors.ink,
  },
  keyBtn: {
    marginTop: spacing.sm,
  },
  signupPrompt: {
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
  reassuranceFooter: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderColor: colors.line,
  },
  reassuranceText: {
    fontSize: 12,
    color: colors.muted,
    flex: 1,
  },
});
