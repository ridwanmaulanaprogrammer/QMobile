import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { theme } from '@/core/theme';
import { AppText } from '@/shared/components/AppText';

import type { GeoFix, SchoolLocation } from '../types/attendance';
import { AttendanceMap } from './AttendanceMap';

type AttendanceLocationCardProps = {
  school: SchoolLocation;
  userLocation: GeoFix | null;
  distance: number | null;
  isLocating: boolean;
  locationError: string | null;
  onDetect: () => void;
};

export function AttendanceLocationCard({
  school,
  userLocation,
  distance,
  isLocating,
  locationError,
  onDetect,
}: AttendanceLocationCardProps) {
  const isInside = distance !== null && distance <= school.radius;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons color={theme.colors.brand} name="location-outline" size={18} />
          <AppText variant="button" style={styles.title}>
            Lokasi Anda
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={isLocating}
          onPress={onDetect}
          style={({ pressed }) => [styles.detectButton, pressed && styles.pressed]}
        >
          {isLocating ? (
            <ActivityIndicator color={theme.colors.brand} size="small" />
          ) : (
            <Ionicons color={theme.colors.brand} name="locate-outline" size={14} />
          )}
          <AppText color="brand" style={styles.detectText}>
            {isLocating ? 'Mencari...' : 'Deteksi Lokasi'}
          </AppText>
        </Pressable>
      </View>

      <AttendanceMap school={school} userLocation={userLocation} />

      <View style={styles.footer}>
        {locationError ? (
          <View style={[styles.message, styles.errorMessage]}>
            <Ionicons color="#D92D20" name="close-circle" size={14} />
            <AppText style={styles.errorText}>{locationError}</AppText>
          </View>
        ) : null}

        {userLocation ? (
          <View style={styles.chips}>
            <View style={styles.chip}>
              <Ionicons color="#2563EB" name="navigate-outline" size={12} />
              <AppText style={styles.chipText}>
                {userLocation.latitude.toFixed(5)}, {userLocation.longitude.toFixed(5)}
              </AppText>
            </View>
            <View style={styles.chip}>
              <Ionicons color={theme.colors.textMuted} name="locate-outline" size={12} />
              <AppText style={styles.chipText}>
                Akurasi ±{Math.round(userLocation.accuracy)} m
                {isLocating ? ' (menyempurnakan...)' : ''}
              </AppText>
            </View>
          </View>
        ) : (
          <AppText color="muted" style={styles.emptyText}>
            Lokasi belum terdeteksi. Tekan “Deteksi Lokasi”.
          </AppText>
        )}

        {distance !== null ? (
          <View style={[styles.message, isInside ? styles.insideMessage : styles.errorMessage]}>
            <Ionicons
              color={isInside ? theme.colors.brand : '#D92D20'}
              name={isInside ? 'checkmark-circle' : 'close-circle'}
              size={14}
            />
            <AppText style={isInside ? styles.insideText : styles.errorText}>
              {isInside ? 'Dalam area sekolah' : 'Di luar area sekolah'} ({Math.round(distance)} m)
            </AppText>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderRadius: 18,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 14,
  },
  detectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 10,
    backgroundColor: '#DDF3F0',
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  pressed: {
    opacity: 0.75,
  },
  detectText: {
    fontSize: 11,
    fontWeight: '700',
  },
  footer: {
    gap: 10,
    padding: theme.spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  chipText: {
    color: '#4B5563',
    fontSize: 11,
  },
  emptyText: {
    fontSize: 12,
  },
  message: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  insideMessage: {
    backgroundColor: '#DDF3F0',
  },
  errorMessage: {
    backgroundColor: '#FEE4E2',
  },
  insideText: {
    color: theme.colors.brand,
    fontSize: 11,
    fontWeight: '700',
  },
  errorText: {
    color: '#D92D20',
    fontSize: 11,
    fontWeight: '700',
  },
});
