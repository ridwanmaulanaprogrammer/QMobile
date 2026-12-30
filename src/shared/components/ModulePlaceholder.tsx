import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { theme } from '@/core/theme';
import { AppText } from '@/shared/components/AppText';
import { Screen } from '@/shared/components/Screen';

type ModulePlaceholderProps = {
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  backgroundColor: string;
  highlights: string[];
};

export function ModulePlaceholder({
  title,
  description,
  icon,
  color,
  backgroundColor,
  highlights,
}: ModulePlaceholderProps) {
  return (
    <Screen style={styles.screen}>
      <View style={styles.content}>
        <View style={[styles.iconWrap, { backgroundColor }]}>
          <Ionicons color={color} name={icon} size={44} />
        </View>
        <AppText variant="title" style={styles.title}>
          {title}
        </AppText>
        <AppText color="muted" style={styles.description}>
          {description}
        </AppText>

        <View style={styles.card}>
          {highlights.map((highlight, index) => (
            <View key={highlight} style={[styles.row, index > 0 && styles.rowBorder]}>
              <Ionicons color={color} name="checkmark-circle" size={18} />
              <AppText color="muted" style={styles.rowText}>
                {highlight}
              </AppText>
            </View>
          ))}
        </View>

        <View style={styles.badge}>
          <Ionicons color={theme.colors.brand} name="time-outline" size={14} />
          <AppText color="brand" style={styles.badgeText}>
            Modul sedang disiapkan
          </AppText>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: '#F4F7F9',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 48,
    gap: 10,
  },
  iconWrap: {
    width: 92,
    height: 92,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    marginBottom: 8,
  },
  title: {
    fontSize: 22,
  },
  description: {
    maxWidth: 320,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
  },
  card: {
    alignSelf: 'stretch',
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: 6,
    marginTop: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  rowText: {
    flex: 1,
    fontSize: 13,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    backgroundColor: '#DDF3F0',
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginTop: 10,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
