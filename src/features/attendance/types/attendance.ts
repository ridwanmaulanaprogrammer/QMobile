export type GeoFix = {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
};

export type SchoolLocation = {
  id: number;
  code: string;
  latitude: number;
  longitude: number;
  checkInTime: string;
  checkOutTime: string;
  distance: number;
  radius: number;
};

export type TodayAttendance = {
  checkInTime: string | null;
  checkOutTime: string | null;
};
