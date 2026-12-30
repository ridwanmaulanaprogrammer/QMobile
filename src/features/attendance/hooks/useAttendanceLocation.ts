import * as Location from 'expo-location';
import { useCallback, useState } from 'react';

import type { GeoFix } from '../types/attendance';

const DESIRED_ACCURACY_METERS = 25;
const MAX_WAIT_MS = 15_000;

function toGeoFix(location: Location.LocationObject): GeoFix | null {
  const { latitude, longitude, accuracy } = location.coords;

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return null;
  }

  return {
    latitude,
    longitude,
    accuracy:
      typeof accuracy === 'number' && Number.isFinite(accuracy)
        ? accuracy
        : Number.POSITIVE_INFINITY,
    timestamp: location.timestamp,
  };
}

function getAccuratePosition(onUpdate: (fix: GeoFix) => void): Promise<GeoFix> {
  return new Promise((resolve, reject) => {
    let best: GeoFix | null = null;
    let subscription: Location.LocationSubscription | null = null;
    let settled = false;

    const finish = (fix: GeoFix | null, error?: unknown) => {
      if (settled) {
        return;
      }

      settled = true;
      clearTimeout(timer);
      subscription?.remove();

      if (fix) {
        resolve(fix);
      } else {
        reject(error instanceof Error ? error : new Error('Gagal mendapatkan lokasi.'));
      }
    };

    const timer = setTimeout(() => {
      finish(best, new Error('Waktu pencarian lokasi habis. Pastikan GPS aktif lalu coba lagi.'));
    }, MAX_WAIT_MS);

    void Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.BestForNavigation,
        distanceInterval: 1,
        timeInterval: 1_000,
      },
      (location) => {
        const fix = toGeoFix(location);

        if (!fix) {
          return;
        }

        if (!best || fix.accuracy < best.accuracy) {
          best = fix;
          onUpdate(fix);
        }

        if (best.accuracy <= DESIRED_ACCURACY_METERS) {
          finish(best);
        }
      },
    )
      .then((nextSubscription) => {
        if (settled) {
          nextSubscription.remove();
          return;
        }

        subscription = nextSubscription;
      })
      .catch((error: unknown) => finish(null, error));
  });
}

function describeLocationError(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Gagal mendapatkan lokasi. Pastikan izin lokasi diberikan dan GPS aktif.';
}

export function useAttendanceLocation() {
  const [location, setLocation] = useState<GeoFix | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  const detectLocation = useCallback(async () => {
    setIsLocating(true);
    setLocationError(null);

    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== Location.PermissionStatus.GRANTED) {
        throw new Error(
          'Izin lokasi ditolak. Aktifkan izin lokasi untuk aplikasi ini di pengaturan perangkat.',
        );
      }

      const fix = await getAccuratePosition(setLocation);
      setLocation(fix);
      return fix;
    } catch (error) {
      setLocationError(describeLocationError(error));
      return null;
    } finally {
      setIsLocating(false);
    }
  }, []);

  return {
    location,
    locationError,
    isLocating,
    detectLocation,
  };
}
