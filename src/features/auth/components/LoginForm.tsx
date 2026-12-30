import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { theme } from '@/core/theme';
import { AppButton } from '@/shared/components/AppButton';
import { AppInput } from '@/shared/components/AppInput';
import { AppText } from '@/shared/components/AppText';

import type { LoginPayload } from '../types/auth';
import { BiometricLoginButton } from './BiometricLoginButton';

type LoginFormProps = {
  isLoading: boolean;
  errorMessage?: string;
  onSubmit: (payload: LoginPayload) => void;
  onBiometricSuccess: () => void;
};

export function LoginForm({
  isLoading,
  errorMessage,
  onSubmit,
  onBiometricSuccess,
}: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const canSubmit = email.trim().length > 0 && password.length > 0 && !isLoading;

  const handleForgotPassword = () => {
    Alert.alert('Forgot password', 'Please contact your administrator to reset your password.');
  };

  return (
    <View style={styles.container}>
      <AppInput
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        label="Email Guru / Nomor Induk Siswa"
        onChangeText={setEmail}
        placeholder="ridwan.maulana@sitqordova.sch.id"
        value={email}
      />
      <AppInput
        autoCapitalize="none"
        autoComplete="password"
        label="Password"
        onChangeText={setPassword}
        placeholder="••••••"
        rightAccessory={
          <Pressable
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => setIsPasswordVisible((visible) => !visible)}
          >
            <Ionicons
              color={theme.colors.textMuted}
              name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={20}
            />
          </Pressable>
        }
        secureTextEntry={!isPasswordVisible}
        value={password}
      />
      <Pressable
        accessibilityRole="button"
        onPress={handleForgotPassword}
        style={styles.forgotLink}
      >
        <AppText color="brand" style={styles.forgotText}>
          Forgot password?
        </AppText>
      </Pressable>
      {errorMessage ? <AppText color="danger">{errorMessage}</AppText> : null}
      <AppButton
        disabled={!canSubmit}
        label={isLoading ? 'Signing in…' : 'Sign in'}
        onPress={() => onSubmit({ email: email.trim(), password })}
      />

      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <AppText color="muted" style={styles.dividerText}>
          atau
        </AppText>
        <View style={styles.dividerLine} />
      </View>

      <BiometricLoginButton disabled={isLoading} onSuccess={onBiometricSuccess} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.md,
  },
  forgotLink: {
    alignSelf: 'flex-end',
    marginTop: -theme.spacing.xs,
  },
  forgotText: {
    fontSize: 13,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginVertical: theme.spacing.xs,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.border,
  },
  dividerText: {
    fontSize: 12,
  },
});
