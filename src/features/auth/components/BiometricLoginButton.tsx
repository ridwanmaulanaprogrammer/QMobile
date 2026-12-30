import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, View } from 'react-native';

import { theme } from '@/core/theme';
import { AppText } from '@/shared/components/AppText';

type BiometricLoginButtonProps = {
  disabled?: boolean;
  onSuccess: () => void;
};

export function BiometricLoginButton({ disabled = false, onSuccess }: BiometricLoginButtonProps) {
  const [isSupported, setIsSupported] = useState<boolean | null>(
    Platform.OS === 'web' ? false : null,
  );
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'web') {
      return;
    }

    Promise.all([LocalAuthentication.hasHardwareAsync(), LocalAuthentication.isEnrolledAsync()])
      .then(([hasHardware, isEnrolled]) => setIsSupported(hasHardware && isEnrolled))
      .catch(() => setIsSupported(false));
  }, []);

  const authenticate = async () => {
    setIsAuthenticating(true);

    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) {
        Alert.alert('Biometrik tidak tersedia', 'Perangkat ini tidak memiliki sensor biometrik.');
        return;
      }

      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) {
        Alert.alert(
          'Biometrik belum terdaftar',
          'Daftarkan sidik jari atau Face ID terlebih dahulu di pengaturan perangkat.',
        );
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Masuk ke Q-Connect',
        cancelLabel: 'Batal',
        fallbackLabel: 'Gunakan password',
      });

      if (result.success) {
        onSuccess();
      } else if (result.error !== 'user_cancel' && result.error !== 'system_cancel') {
        Alert.alert('Autentikasi gagal', 'Sidik jari atau wajah tidak dikenali.');
      }
    } catch {
      Alert.alert('Autentikasi gagal', 'Biometrik tidak dapat digunakan saat ini.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const isDisabled = disabled || isAuthenticating || isSupported === false;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      onPress={() => void authenticate()}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        isDisabled && styles.disabled,
      ]}
    >
      <View style={styles.icon}>
        {isAuthenticating ? (
          <ActivityIndicator color={theme.colors.brand} size="small" />
        ) : (
          <Ionicons color={theme.colors.brand} name="finger-print-outline" size={24} />
        )}
      </View>
      <View style={styles.content}>
        <AppText variant="button" style={styles.title}>
          Masuk dengan sidik jari
        </AppText>
        <AppText color="muted" style={styles.subtitle}>
          {isSupported === false
            ? 'Biometrik tidak tersedia di perangkat ini'
            : 'Gunakan sidik jari atau Face ID perangkat'}
        </AppText>
      </View>
      <Ionicons color={theme.colors.textMuted} name="chevron-forward" size={18} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.6,
  },
  icon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#DDF3F0',
    marginRight: theme.spacing.md,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 14,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 12,
  },
});
