import { StyleSheet, Text, type TextProps } from 'react-native';

import { theme } from '@/core/theme';

type AppTextProps = TextProps & {
  variant?: keyof typeof theme.typography;
  color?: 'default' | 'muted' | 'danger' | 'primary' | 'brand';
};

const colorMap = {
  default: theme.colors.text,
  muted: theme.colors.textMuted,
  danger: theme.colors.danger,
  primary: theme.colors.primary,
  brand: theme.colors.brand,
} as const;

export function AppText({ variant = 'body', color = 'default', style, ...props }: AppTextProps) {
  return (
    <Text
      {...props}
      style={[styles.base, theme.typography[variant], { color: colorMap[color] }, style]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    color: theme.colors.text,
  },
});
