import MapView, { Circle, Marker } from 'react-native-maps';
import { StyleSheet } from 'react-native';

import { theme } from '@/core/theme';

import type { GeoFix, SchoolLocation } from '../types/attendance';

type AttendanceMapProps = {
  school: SchoolLocation;
  userLocation: GeoFix | null;
};

export function AttendanceMap({ school, userLocation }: AttendanceMapProps) {
  const schoolCoordinate = {
    latitude: school.latitude,
    longitude: school.longitude,
  };
  const userCoordinate = userLocation
    ? {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
      }
    : null;

  const latitudeDelta = userCoordinate
    ? Math.max(
        Math.abs(school.latitude - userCoordinate.latitude) * 1.8,
        school.radius / 111_000,
        0.01,
      )
    : Math.max(school.radius / 55_500, 0.01);
  const longitudeDelta = userCoordinate
    ? Math.max(
        Math.abs(school.longitude - userCoordinate.longitude) * 1.8,
        school.radius / 111_000,
        0.01,
      )
    : latitudeDelta;

  return (
    <MapView
      initialRegion={{
        latitude: userCoordinate
          ? (school.latitude + userCoordinate.latitude) / 2
          : school.latitude,
        longitude: userCoordinate
          ? (school.longitude + userCoordinate.longitude) / 2
          : school.longitude,
        latitudeDelta,
        longitudeDelta,
      }}
      mapType="standard"
      pitchEnabled={false}
      rotateEnabled={false}
      style={styles.map}
    >
      <Circle
        center={schoolCoordinate}
        fillColor="rgba(1, 136, 130, 0.10)"
        radius={school.radius}
        strokeColor={theme.colors.brand}
        strokeWidth={2}
      />
      <Marker coordinate={schoolCoordinate} pinColor={theme.colors.brand} title="Area sekolah" />
      {userCoordinate ? (
        <Marker coordinate={userCoordinate} pinColor={theme.colors.primary} title="Lokasi Anda" />
      ) : null}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    width: '100%',
    height: 280,
  },
});
