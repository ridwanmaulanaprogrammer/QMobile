export type MutabaahForm = {
  shalat_wajib: boolean;
  bangun_sebelum_subuh: boolean;
  subuh_di_mesjid: boolean;
  sholat_wajib_berjamaah: boolean;
  shalat_dhuha: boolean;
  shalat_tahajud: boolean;
  shalat_sunah_rawatib: boolean;
  saum_sunah: boolean;
  tilawah: boolean;
  lembar_tilawah: number;
  al_matsurat: boolean;
  membaca_buku: boolean;
};

export const EMPTY_MUTABAAH_FORM: MutabaahForm = {
  shalat_wajib: false,
  bangun_sebelum_subuh: false,
  subuh_di_mesjid: false,
  sholat_wajib_berjamaah: false,
  shalat_dhuha: false,
  shalat_tahajud: false,
  shalat_sunah_rawatib: false,
  saum_sunah: false,
  tilawah: false,
  lembar_tilawah: 0,
  al_matsurat: false,
  membaca_buku: false,
};

export const AMALAN_BOOLEAN_KEYS = [
  'shalat_wajib',
  'bangun_sebelum_subuh',
  'subuh_di_mesjid',
  'sholat_wajib_berjamaah',
  'shalat_dhuha',
  'shalat_tahajud',
  'shalat_sunah_rawatib',
  'saum_sunah',
  'tilawah',
  'al_matsurat',
  'membaca_buku',
] as const;

export type AmalanBooleanKey = (typeof AMALAN_BOOLEAN_KEYS)[number];

export const TOTAL_AMALAN = AMALAN_BOOLEAN_KEYS.length;
export const MAX_LEMBAR_TILAWAH = 30;

export function countFilledAmalan(form: MutabaahForm) {
  return AMALAN_BOOLEAN_KEYS.filter((key) => form[key]).length;
}
