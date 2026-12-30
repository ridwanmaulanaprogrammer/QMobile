import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ApiError } from '@/core/errors/ApiError';
import { useSession } from '@/core/providers/SessionProvider';
import { homePalette } from '@/features/home/homePalette';
import { AppText } from '@/shared/components/AppText';
import { Screen } from '@/shared/components/Screen';
import { logger } from '@/shared/utils/logger';

import { buildMutabaahPayload, mutabaahApi } from '../api/mutabaahApi';
import { AmalanToggleRow } from '../components/AmalanToggleRow';
import {
  EMPTY_MUTABAAH_FORM,
  MAX_LEMBAR_TILAWAH,
  TOTAL_AMALAN,
  countFilledAmalan,
  type AmalanBooleanKey,
  type MutabaahForm,
} from '../types/mutabaah';

type AmalanItem = {
  key: AmalanBooleanKey;
  label: string;
  ionIcon?: keyof typeof Ionicons.glyphMap;
  mcIcon?: keyof typeof MaterialCommunityIcons.glyphMap;
};

type Section = {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  items: AmalanItem[];
};

const SECTIONS: Section[] = [
  {
    title: 'Shalat Fardhu',
    icon: 'time-outline',
    color: homePalette.brand,
    items: [
      { key: 'shalat_wajib', label: 'Shalat Wajib', ionIcon: 'time-outline' },
      { key: 'bangun_sebelum_subuh', label: 'Bangun Sebelum Subuh', ionIcon: 'alarm-outline' },
      { key: 'subuh_di_mesjid', label: 'Subuh di Masjid (Ikhwan)', mcIcon: 'mosque' },
      {
        key: 'sholat_wajib_berjamaah',
        label: "Shalat Wajib Berjama'ah",
        ionIcon: 'people-outline',
      },
    ],
  },
  {
    title: 'Ibadah Sunnah',
    icon: 'sparkles-outline',
    color: '#C58A00',
    items: [
      { key: 'shalat_dhuha', label: 'Shalat Dhuha', ionIcon: 'sunny-outline' },
      { key: 'shalat_tahajud', label: 'Shalat Tahajud', ionIcon: 'moon-outline' },
      { key: 'shalat_sunah_rawatib', label: 'Shalat Sunah Rawatib', ionIcon: 'repeat-outline' },
      { key: 'saum_sunah', label: 'Saum Sunah', mcIcon: 'food-off' },
    ],
  },
  {
    title: 'Dzikir & Doa',
    icon: 'heart-outline',
    color: '#C2410C',
    items: [{ key: 'al_matsurat', label: "Al-Ma'tsurat", ionIcon: 'heart-outline' }],
  },
  {
    title: 'Pengembangan Diri',
    icon: 'trending-up-outline',
    color: '#2563EB',
    items: [{ key: 'membaca_buku', label: 'Membaca Buku', ionIcon: 'book-outline' }],
  },
];

const DAY_MS = 86_400_000;
const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

function pad(value: number) {
  return String(value).padStart(2, '0');
}

function toDateString(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function toDisplayDate(date: Date) {
  return `${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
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

export function MutabaahScreen() {
  const { session } = useSession();
  const [tanggal, setTanggal] = useState(() => new Date());
  const [form, setForm] = useState<MutabaahForm>(EMPTY_MUTABAAH_FORM);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const token = session?.accessToken;
  const nis = session?.user.nis;
  const tanggalString = toDateString(tanggal);
  const isToday = tanggalString === toDateString(new Date());

  const filledCount = countFilledAmalan(form);
  const effectiveness = Math.round((filledCount / TOTAL_AMALAN) * 100);
  const badgeLabel = effectiveness >= 80 ? 'ISTIQOMAH' : effectiveness >= 40 ? 'BAGUS' : 'SEMANGAT';

  const loadForm = useCallback(
    async (targetDate: string) => {
      if (!token || !nis) {
        return null;
      }

      try {
        return await mutabaahApi.getDailyForm(token, nis, targetDate);
      } catch (error) {
        logger.warn('Failed to load mutabaah record', error);
        return null;
      }
    },
    [nis, token],
  );

  useEffect(() => {
    let cancelled = false;

    loadForm(tanggalString)
      .then((result) => {
        if (!cancelled) {
          setForm(result ?? EMPTY_MUTABAAH_FORM);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [loadForm, tanggalString]);

  const setField = (key: AmalanBooleanKey, value: boolean) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const shiftDay = (offset: number) => {
    setErrorMessage(null);
    setIsLoading(true);
    setTanggal((current) => new Date(current.getTime() + offset * DAY_MS));
  };

  const handleReset = () => {
    setForm(EMPTY_MUTABAAH_FORM);
    setErrorMessage(null);
  };

  const handleSave = async () => {
    if (!token || !nis) {
      setErrorMessage('Data siswa tidak lengkap. Silakan login ulang.');
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    try {
      await mutabaahApi.store(
        token,
        buildMutabaahPayload(form, {
          nis,
          namaSiswa: session?.user.name ?? '',
          academicYearId: session?.user.academicYearId ?? 0,
          tanggal: tanggalString,
        }),
      );
      Alert.alert('Berhasil', 'Amalan hari ini berhasil disimpan.');
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Screen style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={['#12A99B', '#076B62']}
          end={{ x: 1, y: 1 }}
          start={{ x: 0, y: 0 }}
          style={styles.hero}
        >
          <View style={styles.heroText}>
            <View style={styles.unitBadge}>
              <Ionicons color="#9FE3DB" name="sparkles" size={10} />
              <AppText style={styles.unitText}>
                {(session?.user.unitName ?? 'SMA').toUpperCase()} UNIT
              </AppText>
            </View>
            <AppText style={styles.heroTitle}>Mutabaah Yaumiyah</AppText>
            <AppText style={styles.heroSubtitle}>
              Monitoring amalan harian untuk membentuk pribadi unggul
            </AppText>
          </View>
          <View style={styles.heroCounter}>
            <View style={styles.counterCircle}>
              <AppText style={styles.counterValue}>
                {filledCount}
                <AppText style={styles.counterTotal}>/{TOTAL_AMALAN}</AppText>
              </AppText>
            </View>
            <AppText style={styles.counterLabel}>AMALAN</AppText>
            <AppText style={styles.counterHint}>Telah Terisi</AppText>
          </View>
        </LinearGradient>

        <View style={styles.card}>
          <View style={styles.metaRow}>
            <View style={styles.metaColumn}>
              <View style={styles.metaLabelRow}>
                <Ionicons color={homePalette.brand} name="calendar-outline" size={12} />
                <AppText style={styles.metaLabel}>PERIODE AMALAN</AppText>
              </View>
              <View style={styles.dateStepper}>
                <Pressable
                  accessibilityLabel="Hari sebelumnya"
                  accessibilityRole="button"
                  hitSlop={6}
                  onPress={() => shiftDay(-1)}
                  style={({ pressed }) => [styles.stepperButton, pressed && styles.pressed]}
                >
                  <Ionicons color={homePalette.brand} name="chevron-back" size={15} />
                </Pressable>
                <AppText style={styles.dateText}>{toDisplayDate(tanggal)}</AppText>
                <Pressable
                  accessibilityLabel="Hari berikutnya"
                  accessibilityRole="button"
                  disabled={isToday}
                  hitSlop={6}
                  onPress={() => shiftDay(1)}
                  style={({ pressed }) => [
                    styles.stepperButton,
                    pressed && styles.pressed,
                    isToday && styles.stepperDisabled,
                  ]}
                >
                  <Ionicons
                    color={isToday ? '#C3CDD2' : homePalette.brand}
                    name="chevron-forward"
                    size={15}
                  />
                </Pressable>
              </View>
            </View>

            <View style={styles.metaDivider} />

            <View style={[styles.metaColumn, styles.metaRight]}>
              <AppText style={styles.metaLabel}>EFEKTIVITAS IBADAH</AppText>
              <View style={styles.effectivenessRow}>
                <AppText style={styles.effectivenessValue}>{effectiveness}%</AppText>
                <View
                  style={[
                    styles.effectivenessBadge,
                    effectiveness >= 40 ? styles.badgeGood : styles.badgeStart,
                  ]}
                >
                  <AppText
                    style={[
                      styles.effectivenessBadgeText,
                      effectiveness >= 40 ? styles.badgeGoodText : styles.badgeStartText,
                    ]}
                  >
                    {badgeLabel}
                  </AppText>
                </View>
              </View>
            </View>
          </View>

          {errorMessage ? (
            <View style={styles.errorBanner}>
              <Ionicons color="#D92D20" name="alert-circle-outline" size={16} />
              <AppText style={styles.errorText}>{errorMessage}</AppText>
            </View>
          ) : null}

          {SECTIONS.slice(0, 2).map((section) => (
            <MutabaahSection
              form={form}
              isLoading={isLoading}
              key={section.title}
              section={section}
              setField={setField}
            />
          ))}

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons color="#0E7490" name="book-outline" size={14} />
              <AppText style={[styles.sectionTitle, { color: '#0E7490' }]}>
                Tilawah Qur&apos;an
              </AppText>
            </View>
            <AmalanToggleRow
              disabled={isLoading}
              ionIcon="book-outline"
              label="Tilawah"
              onChange={(value) => setField('tilawah', value)}
              value={form.tilawah}
            />
            <View style={[styles.lembarRow, form.lembar_tilawah > 0 && styles.lembarRowActive]}>
              <MaterialCommunityIcons color="#0E7490" name="book-open-page-variant" size={16} />
              <AppText style={styles.lembarLabel}>Jumlah Lembar</AppText>
              <View style={styles.lembarStepper}>
                <Pressable
                  accessibilityLabel="Kurangi lembar"
                  accessibilityRole="button"
                  disabled={isLoading || form.lembar_tilawah <= 0}
                  hitSlop={4}
                  onPress={() =>
                    setForm((current) => ({
                      ...current,
                      lembar_tilawah: Math.max(0, current.lembar_tilawah - 1),
                    }))
                  }
                  style={({ pressed }) => [styles.lembarButton, pressed && styles.pressed]}
                >
                  <Ionicons color={homePalette.brand} name="remove" size={15} />
                </Pressable>
                <AppText style={styles.lembarValue}>{form.lembar_tilawah} lembar</AppText>
                <Pressable
                  accessibilityLabel="Tambah lembar"
                  accessibilityRole="button"
                  disabled={isLoading || form.lembar_tilawah >= MAX_LEMBAR_TILAWAH}
                  hitSlop={4}
                  onPress={() =>
                    setForm((current) => ({
                      ...current,
                      lembar_tilawah: Math.min(MAX_LEMBAR_TILAWAH, current.lembar_tilawah + 1),
                    }))
                  }
                  style={({ pressed }) => [styles.lembarButton, pressed && styles.pressed]}
                >
                  <Ionicons color={homePalette.brand} name="add" size={15} />
                </Pressable>
              </View>
            </View>
          </View>

          {SECTIONS.slice(2).map((section) => (
            <MutabaahSection
              form={form}
              isLoading={isLoading}
              key={section.title}
              section={section}
              setField={setField}
            />
          ))}

          <View style={styles.totalSection}>
            <View style={styles.totalRow}>
              <AppText style={styles.totalLabel}>TOTAL PENCAPAIAN HARI INI</AppText>
              <AppText style={styles.totalValue}>
                {filledCount} dari {TOTAL_AMALAN} Amalan
              </AppText>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${effectiveness}%` }]} />
            </View>
          </View>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              disabled={isSaving}
              onPress={handleReset}
              style={({ pressed }) => [styles.resetButton, pressed && styles.pressed]}
            >
              <AppText style={styles.resetText}>Reset Form</AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={isSaving || isLoading}
              onPress={() => void handleSave()}
              style={({ pressed }) => [
                styles.saveButton,
                pressed && styles.pressed,
                (isSaving || isLoading) && styles.saveDisabled,
              ]}
            >
              <Ionicons color="#FFFFFF" name="checkmark-circle-outline" size={17} />
              <AppText style={styles.saveText}>
                {isSaving ? 'Menyimpan...' : 'Simpan Amalan'}
              </AppText>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

function MutabaahSection({
  section,
  form,
  isLoading,
  setField,
}: {
  section: Section;
  form: MutabaahForm;
  isLoading: boolean;
  setField: (key: AmalanBooleanKey, value: boolean) => void;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Ionicons color={section.color} name={section.icon} size={14} />
        <AppText style={[styles.sectionTitle, { color: section.color }]}>{section.title}</AppText>
      </View>
      {section.items.map((item) => (
        <AmalanToggleRow
          disabled={isLoading}
          ionIcon={item.ionIcon}
          key={item.key}
          label={item.label}
          mcIcon={item.mcIcon}
          onChange={(value) => setField(item.key, value)}
          value={form[item.key]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: '#F4F7F9',
  },
  content: {
    paddingBottom: 32,
    gap: 16,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    marginTop: 12,
    paddingHorizontal: 18,
    paddingVertical: 18,
    gap: 12,
  },
  heroText: {
    flex: 1,
    gap: 4,
  },
  unitBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    marginBottom: 2,
  },
  unitText: {
    color: '#CFF5F0',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 11,
    lineHeight: 16,
  },
  heroCounter: {
    alignItems: 'center',
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 2,
  },
  counterCircle: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 23,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.45)',
    marginBottom: 4,
  },
  counterValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  counterTotal: {
    fontSize: 10,
    fontWeight: '700',
  },
  counterLabel: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  counterHint: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 8,
  },
  card: {
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: homePalette.border,
    padding: 16,
    gap: 16,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  metaColumn: {
    flex: 1,
    gap: 8,
  },
  metaRight: {
    alignItems: 'flex-end',
  },
  metaDivider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: homePalette.border,
  },
  metaLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaLabel: {
    color: '#98A2AB',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  dateStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: homePalette.border,
    backgroundColor: '#F8FAFB',
    paddingHorizontal: 6,
    paddingVertical: 5,
  },
  stepperButton: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 7,
    backgroundColor: homePalette.brandTint,
  },
  stepperDisabled: {
    backgroundColor: '#F1F3F4',
  },
  dateText: {
    color: homePalette.ink,
    fontSize: 12,
    fontWeight: '700',
  },
  effectivenessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  effectivenessValue: {
    color: homePalette.ink,
    fontSize: 20,
    fontWeight: '800',
  },
  effectivenessBadge: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeStart: {
    backgroundColor: '#FFF1DE',
  },
  badgeGood: {
    backgroundColor: homePalette.brandTint,
  },
  effectivenessBadgeText: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  badgeStartText: {
    color: '#B54708',
  },
  badgeGoodText: {
    color: homePalette.brand,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderRadius: 12,
    backgroundColor: '#FEE4E2',
    padding: 10,
  },
  errorText: {
    flex: 1,
    color: '#B42318',
    fontSize: 12,
    lineHeight: 17,
  },
  section: {
    gap: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  lembarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#EEF1F3',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  lembarRowActive: {
    borderColor: '#B7E0DA',
    backgroundColor: '#F2FAF8',
  },
  lembarLabel: {
    flex: 1,
    color: homePalette.ink,
    fontSize: 12.5,
    fontWeight: '700',
  },
  lembarStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  lembarButton: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: homePalette.brandTint,
  },
  lembarValue: {
    minWidth: 58,
    color: homePalette.ink,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  totalSection: {
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: homePalette.border,
    paddingTop: 14,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    color: '#98A2AB',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  totalValue: {
    color: homePalette.brand,
    fontSize: 11,
    fontWeight: '800',
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EEF1F3',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: homePalette.brand,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: homePalette.border,
    paddingTop: 14,
  },
  resetButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    borderWidth: 1,
    borderColor: homePalette.border,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  resetText: {
    color: homePalette.muted,
    fontSize: 12.5,
    fontWeight: '700',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderRadius: 11,
    backgroundColor: homePalette.brand,
    paddingHorizontal: 18,
    paddingVertical: 11,
    shadowColor: homePalette.brand,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  saveDisabled: {
    opacity: 0.55,
  },
  saveText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.7,
  },
});
