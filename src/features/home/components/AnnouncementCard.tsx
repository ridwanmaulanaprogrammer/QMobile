import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/AppText';

import { homePalette } from '../homePalette';

export function AnnouncementCard() {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.heading}>
          <View style={styles.icon}>
            <Ionicons color={homePalette.amber} name="megaphone-outline" size={21} />
          </View>
          <AppText accessibilityRole="header" style={styles.title}>
            Pengumuman
          </AppText>
        </View>
        <View style={styles.badge}>
          <View style={styles.badgeDot} />
          <AppText style={styles.badgeText}>Baru</AppText>
        </View>
      </View>
      <View style={styles.content}>
        <AppText style={styles.noticeTitle}>Ujian Tengah Semester</AppText>
        <AppText style={styles.description}>
          Persiapkan jadwal dan materi ujian melalui menu Ujian Online.
        </AppText>
        <AppText style={styles.date}>5 Januari 2027 · 08.00 WIB</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    borderRadius: 20,
    backgroundColor: homePalette.surface,
    borderWidth: 1,
    borderColor: homePalette.border,
    padding: 18,
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    gap: 10,
  },
  title: {
    flexShrink: 1,
    color: homePalette.ink,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '800',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    backgroundColor: homePalette.brandTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: homePalette.brand,
  },
  badgeText: {
    color: homePalette.brand,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
  },
  icon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: homePalette.amberTint,
  },
  content: {
    gap: 3,
  },
  noticeTitle: {
    color: homePalette.ink,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
  },
  description: {
    color: homePalette.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  date: {
    marginTop: 3,
    color: homePalette.brand,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '700',
  },
});
