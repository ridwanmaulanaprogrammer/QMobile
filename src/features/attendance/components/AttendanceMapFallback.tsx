import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { theme } from '@/core/theme';
import { AppText } from '@/shared/components/AppText';

import type { GeoFix, SchoolLocation } from '../types/attendance';

type AttendanceMapFallbackProps = {
  school: SchoolLocation;
  userLocation: GeoFix | null;
  note: string;
};

export function AttendanceMapFallback({
  school,
  userLocation,
  note,
}: AttendanceMapFallbackProps) {
  return (
    <View style={styles.container}>
      <View style={styles.radiusOuter}>
        <View style={styles.radiusInner}>
          <Ionicons color={theme.colors.brand} name="business-outline" size={28} />
        </View>
      </View>
      {userLocation ? (
        <View style={styles.userMarker}>
          <Ionicons color="#FFFFFF" name="person" size={14} />
        </View>
      ) : null}
      <View style={styles.caption}>
        <AppText variant="button" style={styles.title}>
          {school.code || 'Area sekolah'}
        </AppText>
        <AppText color="muted" style={styles.subtitle}>
          {school.latitude.toFixed(5)}, {school.longitude.toFixed(5)} • radius{' '}
          {Math.round(school.radius)} m
        </AppText>
        <AppText color="muted" style={styles.note}>
          {note}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 280,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E9F4F2',
    overflow: 'hidden',
  },
  radiusOuter: {
    width: 190,
    height: 190,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 95,
    borderWidth: 2,
    borderColor: 'rgba(1, 136, 130, 0.45)',
    backgroundColor: 'rgba(1, 136, 130, 0.08)',
  },
  radiusInner: {
    width: 70,
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 35,
    backgroundColor: '#FFFFFF',
    shadowColor: '#018882',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 4,
  },
  userMarker: {
    position: 'absolute',
    right: '28%',
    bottom: '30%',
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: theme.colors.primary,
  },
  caption: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    left: 16,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.94)',
    padding: 12,
  },
  title: {
    fontSize: 13,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 11,
  },
  note: {
    marginTop: 4,
    fontSize: 10,
  },
});
