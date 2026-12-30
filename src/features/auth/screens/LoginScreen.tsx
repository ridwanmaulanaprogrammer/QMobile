import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { ApiError } from '@/core/errors/ApiError';
import { useSession } from '@/core/providers/SessionProvider';
import { theme } from '@/core/theme';
import { AppText } from '@/shared/components/AppText';
import { QLogo } from '@/shared/components/QLogo';
import { Screen } from '@/shared/components/Screen';

import { LoginForm } from '../components/LoginForm';
import { useBiometricLogin } from '../hooks/useBiometricLogin';
import { useLogin } from '../hooks/useLogin';

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    const details = error.details as { message?: string; data?: { message?: string } } | undefined;
    return details?.message || details?.data?.message || 'Server sedang tidak dapat diakses.';
  }

  if (error instanceof TypeError) {
    return 'Tidak dapat terhubung ke server. Periksa koneksi dan alamat API.';
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Login gagal. Silakan coba lagi.';
}

export function LoginScreen() {
  const { signIn } = useSession();
  const loginMutation = useLogin();
  const biometricMutation = useBiometricLogin();
  const isLoading = loginMutation.isPending || biometricMutation.isPending;
  const error = loginMutation.error ?? biometricMutation.error;

  return (
    <Screen style={styles.screen}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardAvoiding}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <View style={styles.header}>
              <QLogo size={48} />
              <View style={styles.titleContainer}>
                <AppText variant="title" style={styles.title}>
                  Q-Connect
                </AppText>
                <AppText color="muted" variant="subtitle" style={styles.subtitle}>
                  Use your account to continue.
                </AppText>
              </View>
              <View style={styles.badge}>
                <AppText style={styles.badgeText}>LMS</AppText>
              </View>
            </View>

            <LoginForm
              errorMessage={error ? getErrorMessage(error) : undefined}
              isLoading={isLoading}
              onBiometricSuccess={() =>
                biometricMutation.mutate(undefined, {
                  onSuccess: (session) => void signIn(session),
                })
              }
              onSubmit={(payload) =>
                loginMutation.mutate(payload, {
                  onSuccess: (session) => void signIn(session),
                })
              }
            />

            <AppText color="muted" style={styles.footer}>
              SITQordova
            </AppText>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: theme.colors.brand,
    paddingHorizontal: theme.spacing.lg,
  },
  keyboardAvoiding: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 12,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.lg,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: theme.spacing.lg,
  },
  titleContainer: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  title: {
    fontSize: 20,
    lineHeight: 26,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  badge: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: theme.colors.accent,
    marginLeft: theme.spacing.md,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  footer: {
    alignSelf: 'flex-end',
    marginTop: theme.spacing.xs,
    fontSize: 11,
  },
});
