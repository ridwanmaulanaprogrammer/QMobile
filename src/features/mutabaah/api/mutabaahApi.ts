import { z } from 'zod';

import { apiRequest } from '@/core/http/apiClient';

import type { MutabaahForm } from '../types/mutabaah';

const bitSchema = z.union([z.boolean(), z.number(), z.string()]).optional();

const mutabaahItemSchema = z
  .object({
    id: z.number().optional(),
    nis: z.string().optional(),
    tanggal_mutabaah: z.string().optional(),
    shalat_wajib: bitSchema,
    bangun_sebelum_subuh: bitSchema,
    subuh_di_mesjid: bitSchema,
    subuh_di_masjid: bitSchema,
    sholat_wajib_berjamaah: bitSchema,
    shalat_dhuha: bitSchema,
    shalat_tahajud: bitSchema,
    shalat_sunah_rawatib: bitSchema,
    shaum_sunah: bitSchema,
    tilawah: bitSchema,
    lembar_tilawah: z.union([z.number(), z.string()]).optional(),
    al_matsurat: bitSchema,
    membaca_buku: bitSchema,
  })
  .passthrough();

const mutabaahListSchema = z.object({
  status: z.string(),
  message: z.string().optional(),
  data: z.union([
    z.array(mutabaahItemSchema),
    z.object({ data: z.array(mutabaahItemSchema) }).passthrough(),
  ]),
  code: z.number(),
});

function bit(value: boolean | number | string | undefined) {
  return value === true || value === 1 || value === '1';
}

function bitOut(value: boolean): 0 | 1 {
  return value ? 1 : 0;
}

function normalizeDate(value: string | undefined) {
  return value?.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? null;
}

export type MutabaahStorePayload = {
  nis: string;
  nama_siswa: string;
  id_academic_years: number;
  tanggal_mutabaah: string;
} & { [K in Exclude<keyof MutabaahForm, 'lembar_tilawah'>]?: 0 | 1 } & {
  subuh_di_masjid?: 0 | 1;
  shaum_sunah: 0 | 1;
  lembar_tilawah: number;
};

export const mutabaahApi = {
  async getDailyForm(token: string, nis: string, tanggal: string): Promise<MutabaahForm | null> {
    const params = new URLSearchParams({
      nis,
      start_date: tanggal,
      end_date: tanggal,
      limit: '10',
    });
    const response = await apiRequest(`/v2/mutabaah-yaumiyah-sma?${params.toString()}`, {
      token,
      schema: mutabaahListSchema,
    });

    const items = Array.isArray(response.data) ? response.data : response.data.data;
    const item = items.find((entry) => normalizeDate(entry.tanggal_mutabaah) === tanggal);

    if (!item) {
      return null;
    }

    return {
      shalat_wajib: bit(item.shalat_wajib),
      bangun_sebelum_subuh: bit(item.bangun_sebelum_subuh),
      subuh_di_mesjid: bit(item.subuh_di_mesjid) || bit(item.subuh_di_masjid),
      sholat_wajib_berjamaah: bit(item.sholat_wajib_berjamaah),
      shalat_dhuha: bit(item.shalat_dhuha),
      shalat_tahajud: bit(item.shalat_tahajud),
      shalat_sunah_rawatib: bit(item.shalat_sunah_rawatib),
      saum_sunah: bit(item.shaum_sunah),
      tilawah: bit(item.tilawah),
      lembar_tilawah: Number(item.lembar_tilawah) || 0,
      al_matsurat: bit(item.al_matsurat),
      membaca_buku: bit(item.membaca_buku),
    };
  },

  async store(token: string, payload: MutabaahStorePayload) {
    return apiRequest('/v2/mutabaah-yaumiyah-sma/store', {
      method: 'POST',
      token,
      body: payload,
    });
  },
};

export function buildMutabaahPayload(
  form: MutabaahForm,
  meta: { nis: string; namaSiswa: string; academicYearId: number; tanggal: string },
): MutabaahStorePayload {
  return {
    nis: meta.nis,
    nama_siswa: meta.namaSiswa,
    id_academic_years: meta.academicYearId,
    tanggal_mutabaah: meta.tanggal,
    shalat_wajib: bitOut(form.shalat_wajib),
    bangun_sebelum_subuh: bitOut(form.bangun_sebelum_subuh),
    subuh_di_mesjid: bitOut(form.subuh_di_mesjid),
    subuh_di_masjid: bitOut(form.subuh_di_mesjid),
    sholat_wajib_berjamaah: bitOut(form.sholat_wajib_berjamaah),
    shalat_dhuha: bitOut(form.shalat_dhuha),
    shalat_tahajud: bitOut(form.shalat_tahajud),
    shalat_sunah_rawatib: bitOut(form.shalat_sunah_rawatib),
    shaum_sunah: bitOut(form.saum_sunah),
    tilawah: bitOut(form.tilawah),
    lembar_tilawah: Math.max(0, Math.min(30, Math.round(form.lembar_tilawah))),
    al_matsurat: bitOut(form.al_matsurat),
    membaca_buku: bitOut(form.membaca_buku),
  };
}
