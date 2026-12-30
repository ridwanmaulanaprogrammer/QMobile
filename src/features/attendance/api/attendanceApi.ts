import { z } from 'zod';

import { apiRequest } from '@/core/http/apiClient';

import type { SchoolLocation, TodayAttendance } from '../types/attendance';

const nullableStringSchema = z.union([
  z.string(),
  z.null(),
  z.object({
    String: z.string(),
    Valid: z.boolean(),
  }),
]);

const apiEnvelopeSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    status: z.string(),
    message: z.string().optional(),
    data: dataSchema,
    code: z.number(),
  });

const schoolLocationSchema = z.object({
  id: z.number(),
  kode_unik: z.string().optional(),
  longitude: z.union([z.string(), z.number()]),
  latitude: z.union([z.string(), z.number()]),
  jam_masuk: z.string().optional(),
  jam_pulang: z.string().optional(),
  jarak: z.union([z.string(), z.number()]).optional(),
  radius: z.union([z.string(), z.number()]),
});

const schoolLocationListSchema = apiEnvelopeSchema(
  z.object({
    data: z.array(schoolLocationSchema),
  }),
);

const attendanceItemSchema = z.object({
  attendance_date: z.string().optional(),
  jam_masuk: nullableStringSchema.optional(),
  jam_pulang: nullableStringSchema.optional(),
  jenis: z.string().optional(),
  keterangan: z.string().optional(),
});

const attendanceListSchema = apiEnvelopeSchema(
  z.object({
    data: z.array(attendanceItemSchema),
  }),
);

const checkInSchema = apiEnvelopeSchema(
  z.object({
    message: z.string(),
    attendance_date: z.string(),
    jam_masuk: z.string(),
    already_present: z.boolean().optional(),
    is_late: z.boolean().optional(),
  }),
);

const checkOutSchema = apiEnvelopeSchema(
  z.object({
    message: z.string(),
    attendance_date: z.string(),
    jam_masuk: z.string().optional(),
    jam_pulang: z.string(),
    is_early: z.boolean().optional(),
  }),
);

function resolveNullableString(value: z.infer<typeof nullableStringSchema> | undefined) {
  if (!value) {
    return null;
  }

  if (typeof value === 'string') {
    return value || null;
  }

  return value.Valid ? value.String : null;
}

export type CheckInPayload = {
  attendance_date: string;
  check_in_time: string;
  location?: string;
  notes?: string;
  class_id?: number;
  unit_id?: number;
  unit?: string;
  jenis: 'hadir' | 'izin' | 'sakit';
  keterangan: string;
};

export type CheckOutPayload = {
  attendance_date: string;
  check_out_time: string;
  location?: string;
  notes?: string;
};

export const attendanceApi = {
  async getSchoolLocation(token: string): Promise<SchoolLocation | null> {
    const response = await apiRequest('/v2/presensi-lokasi?limit=1', {
      token,
      schema: schoolLocationListSchema,
    });
    const item = response.data.data[0];

    if (!item) {
      return null;
    }

    const latitude = Number(item.latitude);
    const longitude = Number(item.longitude);
    const radius = Number(item.radius);

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return null;
    }

    return {
      id: item.id,
      code: item.kode_unik ?? '',
      latitude,
      longitude,
      checkInTime: item.jam_masuk ?? '',
      checkOutTime: item.jam_pulang ?? '',
      distance: Number(item.jarak ?? 0),
      radius: Number.isFinite(radius) && radius > 0 ? radius : 500,
    };
  },

  async getTodayAttendance(
    token: string,
    attendanceDate: string,
    nis?: string,
  ): Promise<TodayAttendance> {
    const params = new URLSearchParams({
      start_date: attendanceDate,
      end_date: attendanceDate,
      limit: '1',
    });

    if (nis) {
      params.set('nis', nis);
    }

    const response = await apiRequest(`/v2/presensi-siswa?${params.toString()}`, {
      token,
      schema: attendanceListSchema,
    });
    const today = response.data.data.find(
      (item) => item.attendance_date?.slice(0, 10) === attendanceDate,
    );

    return {
      checkInTime: resolveNullableString(today?.jam_masuk),
      checkOutTime: resolveNullableString(today?.jam_pulang),
    };
  },

  async checkIn(token: string, payload: CheckInPayload) {
    const response = await apiRequest('/v2/presensi-siswa/check-in', {
      method: 'POST',
      token,
      body: payload,
      schema: checkInSchema,
    });

    return response.data;
  },

  async checkOut(token: string, payload: CheckOutPayload) {
    const response = await apiRequest('/v2/presensi-siswa/check-out', {
      method: 'POST',
      token,
      body: payload,
      schema: checkOutSchema,
    });

    return response.data;
  },
};
