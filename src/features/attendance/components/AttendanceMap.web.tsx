import type { GeoFix, SchoolLocation } from '../types/attendance';
import { AttendanceMapFallback } from './AttendanceMapFallback';

type AttendanceMapProps = {
  school: SchoolLocation;
  userLocation: GeoFix | null;
};

export function AttendanceMap({ school, userLocation }: AttendanceMapProps) {
  return (
    <AttendanceMapFallback
      school={school}
      userLocation={userLocation}
      note="Peta interaktif tersedia di Android/iOS."
    />
  );
}
