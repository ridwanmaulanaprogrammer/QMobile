import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { theme } from '@/core/theme';
import { AppText } from '@/shared/components/AppText';

type AttendanceActionCardProps = {
  canCheckIn: boolean;
  canCheckOut: boolean;
  savingType: 'in' | 'out' | null;
  onCheckIn: () => void;
  onCheckOut: () => void;
};

export function AttendanceActionCard({
  canCheckIn,
  canCheckOut,
  savingType,
  onCheckIn,
  onCheckOut,
}: AttendanceActionCardProps) {
  return (
    <View style={styles.card}>
      <AppText variant="button" style={styles.title}>
        Lakukan Presensi
      </AppText>

      <Pressable
        accessibilityRole="button"
        disabled={!canCheckIn}
        onPress={onCheckIn}
        style={({ pressed }) => [
          styles.button,
          styles.checkInButton,
          pressed && styles.pressed,
          !canCheckIn && styles.disabled,
        ]}
      >
        {savingType === 'in' ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Ionicons color="#FFFFFF" name="log-in-outline" size={20} />
        )}
        <AppText style={styles.buttonText}>Absen Masuk</AppText>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        disabled={!canCheckOut}
        onPress={onCheckOut}
        style={({ pressed }) => [
          styles.button,
          styles.checkOutButton,
          pressed && styles.pressed,
          !canCheckOut && styles.disabled,
        ]}
      >
        {savingType === 'out' ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Ionicons color="#FFFFFF" name="log-out-outline" size={20} />
        )}
        <AppText style={styles.buttonText}>Absen Pulang</AppText>
      </Pressable>

      <AppText color="muted" style={styles.note}>
        Pastikan Anda berada dalam radius sekolah sebelum melakukan absen
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.spacing.md,
  },
  title: {
    fontSize: 14,
  },
  button: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 12,
  },
  checkInButton: {
    backgroundColor: theme.colors.brand,
  },
  checkOutButton: {
    backgroundColor: theme.colors.primary,
  },
  pressed: {
    opacity: 0.88,
  },
  disabled: {
    opacity: 0.48,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  note: {
    fontSize: 12,
    lineHeight: 18,
  },
});
