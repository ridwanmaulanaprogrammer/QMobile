import { StyleSheet, View } from 'react-native';

import { theme } from '@/core/theme';
import { AppText } from '@/shared/components/AppText';

const guides = [
  'Aktifkan GPS mode akurasi tinggi, lalu klik "Deteksi Lokasi" dan tunggu akurasi membaik.',
  'Pastikan Anda berada dalam radius sekolah yang ditentukan.',
  'Klik tombol Absen Masuk atau Absen Pulang.',
];

export function AttendanceGuideCard() {
  return (
    <View style={styles.card}>
      <AppText color="brand" variant="button" style={styles.title}>
        Petunjuk Presensi
      </AppText>
      {guides.map((guide, index) => (
        <View key={guide} style={styles.row}>
          <View style={styles.number}>
            <AppText color="brand" style={styles.numberText}>
              {index + 1}
            </AppText>
          </View>
          <AppText color="muted" style={styles.text}>
            {guide}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    backgroundColor: '#E9F4F2',
    padding: theme.spacing.lg,
    gap: 12,
  },
  title: {
    fontSize: 13,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  number: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  numberText: {
    fontSize: 11,
    fontWeight: '800',
  },
  text: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
});
