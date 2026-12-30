import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/AppText';

import { homePalette } from '../homePalette';

export function WelcomeBanner({ name, wide }: { name: string; wide: boolean }) {
  return (
    <View style={[styles.banner, wide && styles.bannerWide]}>
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.art, !wide && styles.artCompact]}
      >
        <View style={[styles.orbit, styles.orbitOuter]} />
        <View style={[styles.orbit, styles.orbitMiddle]} />
        <View style={[styles.orbit, styles.orbitInner]} />
        {wide && (
          <>
            <View style={styles.artTile}>
              <Ionicons name="school-outline" size={50} color="#DBF9EC" />
            </View>
            <View style={styles.sparkle}>
              <Ionicons name="sparkles" size={18} color="#133E37" />
            </View>
            <View style={styles.artDot} />
          </>
        )}
      </View>
      <View style={[styles.copy, wide && styles.copyWide]}>
        <View style={styles.eyebrow}>
          <View style={styles.eyebrowDot} />
          <AppText style={styles.eyebrowText}>PORTAL SEKOLAH</AppText>
        </View>
        <AppText style={styles.greeting}>Assalamu&apos;alaikum,</AppText>
        <AppText accessibilityRole="header" style={[styles.title, wide && styles.titleWide]}>
          {name}
        </AppText>
        <AppText style={styles.description}>
          Akses presensi, pembelajaran, dan informasi sekolah dari satu tempat.
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: homePalette.hero,
    borderRadius: 22,
    padding: 22,
    overflow: 'hidden',
  },
  bannerWide: {
    minHeight: 222,
    justifyContent: 'center',
    paddingVertical: 27,
    paddingHorizontal: 34,
    borderRadius: 26,
  },
  copy: {
    maxWidth: 540,
    alignItems: 'flex-start',
  },
  copyWide: {
    width: '68%',
  },
  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 13,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(176,238,215,0.25)',
    backgroundColor: 'rgba(176,238,215,0.08)',
  },
  eyebrowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#8BE2BE',
  },
  eyebrowText: {
    color: '#DAF7EC',
    fontSize: 10,
    lineHeight: 16,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  greeting: {
    color: homePalette.heroMuted,
    fontSize: 15,
    lineHeight: 21,
  },
  title: {
    color: homePalette.heroText,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -0.85,
  },
  titleWide: {
    fontSize: 43,
    lineHeight: 50,
    letterSpacing: -1.4,
  },
  description: {
    marginTop: 7,
    color: homePalette.heroMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  art: {
    position: 'absolute',
    right: -12,
    top: '50%',
    width: 352,
    height: 352,
    marginTop: -176,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artCompact: {
    top: -48,
    right: -180,
    marginTop: 0,
    opacity: 0.45,
  },
  orbit: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: 'rgba(172,239,215,0.22)',
    borderRadius: 200,
    backgroundColor: 'rgba(117,222,185,0.035)',
  },
  orbitOuter: {
    width: 340,
    height: 340,
  },
  orbitMiddle: {
    width: 267,
    height: 267,
  },
  orbitInner: {
    width: 197,
    height: 197,
  },
  artTile: {
    width: 105,
    height: 105,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#538B7F',
    backgroundColor: '#286156',
    transform: [{ rotate: '-8deg' }],
  },
  sparkle: {
    position: 'absolute',
    top: 100,
    right: 91,
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#9FDFBE',
    transform: [{ rotate: '12deg' }],
  },
  artDot: {
    position: 'absolute',
    bottom: 112,
    left: 73,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#F2AB76',
  },
});
