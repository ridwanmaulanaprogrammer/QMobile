import type { ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { theme } from '@/core/theme';

import { AppText } from './AppText';

type AppInputProps = TextInputProps & {
  label: string;
  error?: string;
  rightAccessory?: ReactNode;
};

export function AppInput({ label, error, rightAccessory, style, ...props }: AppInputProps) {
  return (
    <View style={styles.container}>
      <AppText variant="body" style={styles.label}>
        {label}
      </AppText>
      <View style={styles.inputContainer}>
        <TextInput
          placeholderTextColor={theme.colors.textMuted}
          style={[
            styles.input,
            rightAccessory ? styles.inputWithAccessory : undefined,
            error && styles.inputError,
            style,
          ]}
          {...props}
        />
        {rightAccessory ? <View style={styles.accessory}>{rightAccessory}</View> : null}
      </View>
      {error ? <AppText color="danger">{error}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.xs,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  inputContainer: {
    justifyContent: 'center',
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 8,
    backgroundColor: theme.colors.input,
    color: theme.colors.text,
    paddingHorizontal: theme.spacing.md,
    fontSize: 14,
  },
  inputWithAccessory: {
    paddingRight: 48,
  },
  accessory: {
    position: 'absolute',
    right: theme.spacing.md,
  },
  inputError: {
    borderColor: theme.colors.danger,
  },
});
