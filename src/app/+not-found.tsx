import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { theme } from '@/core/theme';
import { AppText } from '@/shared/components/AppText';

export default function NotFoundRoute() {
  return (
    <View style={styles.container}>
      <AppText variant="title">Page not found</AppText>
      <AppText color="muted">The route you requested does not exist.</AppText>
      <Link href="/" style={styles.link}>
        <AppText color="primary" variant="button">
          Go home
        </AppText>
      </Link>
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
    padding: theme.spacing.lg,
  },
  link: {
    marginTop: theme.spacing.sm,
  },
});
