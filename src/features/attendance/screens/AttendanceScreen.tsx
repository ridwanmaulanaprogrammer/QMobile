import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';

import { ApiError } from '@/core/errors/ApiError';
import { useSession } from '@/core/providers/SessionProvider';
import { theme } from '@/core/theme';
import { AppText } from '@/shared/components/AppText';
import { Screen } from '@/shared/components/Screen';
import { logger } from '@/shared/utils/logger';

import { attendanceApi } from '../api/attendanceApi';
import { AttendanceActionCard } from '../components/AttendanceActionCard';
import { AttendanceGuideCard } from '../components/AttendanceGuideCard';
import { AttendanceLocationCard } from '../components/AttendanceLocationCard';
import { AttendanceStatusCard } from '../components/AttendanceStatusCard';
import { useAttendanceLocation } from '../hooks/useAttendanceLocation';
import type { SchoolLocation, TodayAttendance } from '../types/attendance';
import { getDistanceMeters } from '../utils/distance';

const DEFAULT_SCHOOL: SchoolLocation = {
  id: 0,
  code: 'SIT Qordova',
  latitude: -6.971673803492422,
  longitude: 107.75169600384218,
  checkInTime: '',
  checkOutTime: '',
  distance: 0,
  radius: 500,
};

const MAX_ACCEPTABLE_ACCURACY_METERS = 100;
const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function pad(value: number) {
  return String(value).padStart(2, '0');
}

function toDateString(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function toTimeString(date: Date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function toDisplayDate(date: Date) {
  return `${DAY_NAMES[date.getDay()]}, ${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.details && typeof error.details === 'object') {
    const message = (error.details as { message?: unknown }).message;
    if (typeof message === 'string' && message) {
      return message;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Terjadi kesalahan. Silakan coba lagi.';
}

export function AttendanceScreen() {
  const { session } = useSession();
  const { location, locationError, isLocating, detectLocation } = useAttendanceLocation();

  const [now, setNow] = useState(() => new Date());
  const [school, setSchool] = useState<SchoolLocation>(DEFAULT_SCHOOL);
  const [attendance, setAttendance] = useState<TodayAttendance>({
    checkInTime: null,
    checkOutTime: null,
  });
  const [isStatusLoading, setIsStatusLoading] = useState(true);
  const [savingType, setSavingType] = useState<'in' | 'out' | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const token = session?.accessToken;
  const today = toDateString(now);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!token) {
      return;
    }

    let cancelled = false;

    attendanceApi
      .getSchoolLocation(token)
      .then((result) => {
        if (!cancelled && result) {
          setSchool(result);
        }
      })
      .catch((error: unknown) => {
        logger.warn('Failed to load school location', error);
      });

    attendanceApi
      .getTodayAttendance(token, toDateString(new Date()), session?.user.nis ?? undefined)
      .then((result) => {
        if (!cancelled) {
          setAttendance(result);
        }
      })
      .catch((error: unknown) => {
        logger.warn('Failed to load today attendance', error);
      })
      .finally(() => {
        if (!cancelled) {
          setIsStatusLoading(false);
        }
      });

    void detectLocation();

    return () => {
      cancelled = true;
    };
  }, [detectLocation, session?.user.nis, token]);

  const distance = useMemo(
    () =>
      location
        ? getDistanceMeters(
            location.latitude,
            location.longitude,
            school.latitude,
            school.longitude,
          )
        : null,
    [location, school.latitude, school.longitude],
  );

  const ensureLocation = useCallback(async () => {
    const fix = location ?? (await detectLocation());
    if (!fix) {
      return null;
    }

    if (fix.accuracy > MAX_ACCEPTABLE_ACCURACY_METERS) {
      setActionError(
        `Akurasi GPS ±${Math.round(fix.accuracy)} m masih rendah. Aktifkan GPS akurasi tinggi lalu deteksi ulang.`,
      );
      return null;
    }

    const meters = getDistanceMeters(
      fix.latitude,
      fix.longitude,
      school.latitude,
      school.longitude,
    );
    if (meters > school.radius) {
      setActionError(
        `Anda berada ${Math.round(meters)} m dari sekolah (maksimal ${Math.round(school.radius)} m). Presensi hanya bisa dilakukan di area sekolah.`,
      );
      return null;
    }

    return fix;
  }, [detectLocation, location, school.latitude, school.longitude, school.radius]);

  const handleCheckIn = async () => {
    if (!token) {
      return;
    }

    setActionError(null);
    const fix = await ensureLocation();
    if (!fix) {
      return;
    }

    setSavingType('in');
    try {
      const result = await attendanceApi.checkIn(token, {
        attendance_date: today,
        check_in_time: toTimeString(new Date()),
        location: `${fix.latitude},${fix.longitude}`,
        notes: `Akurasi GPS ±${Math.round(fix.accuracy)} m`,
        class_id: session?.user.classId,
        unit_id: session?.user.unitId,
        unit: session?.user.unitName,
        jenis: 'hadir',
        keterangan: '',
      });
      setAttendance((current) => ({ ...current, checkInTime: result.jam_masuk }));
      Alert.alert('Berhasil', result.message || 'Absen masuk berhasil dicatat.');
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setSavingType(null);
    }
  };

  const handleCheckOut = async () => {
    if (!token) {
      return;
    }

    setActionError(null);
    const fix = await ensureLocation();
    if (!fix) {
      return;
    }

    setSavingType('out');
    try {
      const result = await attendanceApi.checkOut(token, {
        attendance_date: today,
        check_out_time: toTimeString(new Date()),
        location: `${fix.latitude},${fix.longitude}`,
        notes: `Akurasi GPS ±${Math.round(fix.accuracy)} m`,
      });
      setAttendance((current) => ({ ...current, checkOutTime: result.jam_pulang }));
      Alert.alert('Berhasil', result.message || 'Absen pulang berhasil dicatat.');
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setSavingType(null);
    }
  };

  const locationReady =
    location !== null &&
    location.accuracy <= MAX_ACCEPTABLE_ACCURACY_METERS &&
    distance !== null &&
    distance <= school.radius;
  const canCheckIn =
    locationReady && !attendance.checkInTime && savingType === null && !isStatusLoading;
  const canCheckOut =
    locationReady &&
    attendance.checkInTime !== null &&
    attendance.checkOutTime === null &&
    savingType === null &&
    !isStatusLoading;

  return (
    <Screen style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroRow}>
            <View style={styles.heroText}>
              <View style={styles.titleRow}>
                <AppText style={styles.heroTitle}>Presensi</AppText>
              </View>
              <AppText style={styles.heroDate}>{toDisplayDate(now)}</AppText>
            </View>
            <View style={styles.clock}>
              <AppText style={styles.clockText}>{toTimeString(now)}</AppText>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <AttendanceStatusCard
            checkInTime={attendance.checkInTime}
            checkOutTime={attendance.checkOutTime}
            isLoading={isStatusLoading}
          />

          {actionError ? (
            <View style={styles.errorBanner}>
              <Ionicons color="#D92D20" name="alert-circle-outline" size={18} />
              <AppText style={styles.errorBannerText}>{actionError}</AppText>
            </View>
          ) : null}

          <AttendanceLocationCard
            distance={distance}
            isLocating={isLocating}
            locationError={locationError}
            onDetect={() => void detectLocation()}
            school={school}
            userLocation={location}
          />

          <AttendanceActionCard
            canCheckIn={canCheckIn}
            canCheckOut={canCheckOut}
            onCheckIn={() => void handleCheckIn()}
            onCheckOut={() => void handleCheckOut()}
            savingType={savingType}
          />

          <AttendanceGuideCard />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: theme.colors.brand,
    paddingHorizontal: 0,
  },
  content: {
    flexGrow: 1,
  },
  hero: {
    backgroundColor: theme.colors.brand,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    paddingBottom: 48,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  heroText: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  pressed: {
    opacity: 0.7,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  heroDate: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
  },
  clock: {
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  clockText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  body: {
    flex: 1,
    gap: theme.spacing.lg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: '#F4F7F9',
    marginTop: -28,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.xl,
    paddingBottom: theme.spacing.xl,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderRadius: 14,
    backgroundColor: '#FEE4E2',
    padding: theme.spacing.md,
  },
  errorBannerText: {
    flex: 1,
    color: '#B42318',
    fontSize: 12,
    lineHeight: 18,
  },
});
