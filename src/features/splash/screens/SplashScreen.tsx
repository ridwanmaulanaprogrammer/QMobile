import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { theme } from '@/core/theme';
import { AppText } from '@/shared/components/AppText';

export function SplashScreen() {
  return (
    <View style={styles.container}>
      <ActivityIndicator color={theme.colors.primary} size="large" />
      <AppText color="muted">Loading QMobile…</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.md,
    backgroundColor: theme.colors.background,
  },
});
