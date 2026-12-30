import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useSchoolLocation } from '@/features/attendance/hooks/useSchoolLocation';
import { formatScheduleTime } from '@/features/attendance/utils/schedule';
import { AppText } from '@/shared/components/AppText';

import { homePalette } from '../homePalette';

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function AttendanceCard() {
  const router = useRouter();
  const { data: school } = useSchoolLocation();

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.heading}>
          <View style={styles.icon}>
            <Ionicons color={homePalette.brand} name="calendar-outline" size={21} />
          </View>
          <View style={styles.headingText}>
            <AppText accessibilityRole="header" style={styles.title}>
              Presensi hari ini
            </AppText>
            <AppText style={styles.date}>{dateFormatter.format(new Date())}</AppText>
          </View>
        </View>
        <View style={styles.status}>
          <Ionicons color={homePalette.amber} name="time-outline" size={14} />
          <AppText style={styles.statusText}>Belum check-in</AppText>
        </View>
      </View>

      <View style={styles.footer}>
        <View>
          <AppText style={styles.scheduleLabel}>Jadwal masuk</AppText>
          <AppText style={styles.scheduleTime}>{formatScheduleTime(school?.checkInTime)}</AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Check-in"
          onPress={() => router.push('/presensi')}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        >
          <AppText style={styles.buttonText}>Check-in</AppText>
          <Ionicons name="arrow-forward" color={homePalette.surface} size={16} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    borderRadius: 20,
    backgroundColor: homePalette.surface,
    borderWidth: 1,
    borderColor: homePalette.border,
    padding: 18,
    justifyContent: 'space-between',
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 1,
  },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: homePalette.brandTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headingText: {
    flexShrink: 1,
  },
  title: {
    color: homePalette.ink,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '800',
  },
  date: {
    marginTop: 2,
    color: homePalette.muted,
    fontSize: 12,
    lineHeight: 17,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    backgroundColor: homePalette.amberTint,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusText: {
    color: homePalette.amber,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: homePalette.border,
    paddingTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  scheduleLabel: {
    color: homePalette.muted,
    fontSize: 12,
    lineHeight: 17,
  },
  scheduleTime: {
    color: homePalette.ink,
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '800',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    minHeight: 44,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: homePalette.brand,
  },
  buttonPressed: {
    backgroundColor: homePalette.hero,
  },
  buttonText: {
    color: homePalette.surface,
    fontWeight: '700',
  },
});
