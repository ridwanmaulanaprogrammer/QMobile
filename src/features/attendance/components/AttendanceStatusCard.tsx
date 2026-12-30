import { StyleSheet, View } from 'react-native';

import { theme } from '@/core/theme';
import { AppText } from '@/shared/components/AppText';

type AttendanceStatusCardProps = {
  checkInTime: string | null;
  checkOutTime: string | null;
  isLoading: boolean;
};

function formatTime(value: string | null) {
  return value ? value.slice(0, 5) : '--:--';
}

export function AttendanceStatusCard({
  checkInTime,
  checkOutTime,
  isLoading,
}: AttendanceStatusCardProps) {
  return (
    <View style={styles.card}>
      <AppText variant="button" style={styles.title}>
        Status Presensi Hari Ini
      </AppText>
      <View style={styles.row}>
        <View style={styles.statusBox}>
          <AppText color="muted" style={styles.label}>
            Masuk
          </AppText>
          <AppText variant="title" style={styles.time}>
            {formatTime(checkInTime)}
          </AppText>
          <AppText color="muted" style={styles.state}>
            {isLoading ? 'Memuat...' : checkInTime ? 'Sudah absen' : 'Belum absen'}
          </AppText>
        </View>
        <View style={styles.statusBox}>
          <AppText color="muted" style={styles.label}>
            Pulang
          </AppText>
          <AppText variant="title" style={styles.time}>
            {formatTime(checkOutTime)}
          </AppText>
          <AppText color="muted" style={styles.state}>
            {isLoading ? 'Memuat...' : checkOutTime ? 'Sudah absen' : 'Belum absen'}
          </AppText>
        </View>
      </View>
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
  },
  title: {
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginTop: theme.spacing.md,
  },
  statusBox: {
    flex: 1,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
    borderRadius: 14,
    paddingVertical: theme.spacing.md,
  },
  label: {
    fontSize: 12,
  },
  time: {
    marginTop: 8,
    fontSize: 20,
    lineHeight: 24,
  },
  state: {
    marginTop: 6,
    fontSize: 11,
  },
});
