import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/AppText';

import { homePalette } from '../homePalette';

type FeatureItem = {
  title: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  colors: [string, string];
  shadowColor: string;
  href?: Href;
};

const features: FeatureItem[] = [
  {
    title: 'Presensi',
    icon: 'fingerprint',
    colors: ['#12A99B', '#076B62'],
    shadowColor: '#076B62',
    href: '/presensi',
  },
  {
    title: 'Ujian Online',
    icon: 'file-document-edit',
    colors: ['#9B6DFF', '#6945AC'],
    shadowColor: '#6945AC',
  },
  {
    title: 'Mutabaah',
    icon: 'book-open-page-variant',
    colors: ['#F2B633', '#C58A00'],
    shadowColor: '#C58A00',
    href: '/mutabaah',
  },
  {
    title: 'Perpustakaan',
    icon: 'bookshelf',
    colors: ['#5693FF', '#2563EB'],
    shadowColor: '#2563EB',
    href: '/perpustakaan',
  },
];

function FeatureIcon({ feature, size }: { feature: FeatureItem; size: number }) {
  return (
    <View style={[styles.iconShadow, { shadowColor: feature.shadowColor }]}>
      <LinearGradient
        colors={feature.colors}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={[styles.iconCircle, { width: size, height: size, borderRadius: size / 2 }]}
      >
        <View style={styles.gloss} />
        <MaterialCommunityIcons color="#FFFFFF" name={feature.icon} size={size * 0.48} />
      </LinearGradient>
    </View>
  );
}

export function FeatureGrid({ wide }: { wide: boolean }) {
  const iconSize = wide ? 64 : 58;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppText accessibilityRole="header" style={styles.title}>
          Menu utama
        </AppText>
        <AppText style={styles.subtitle}>Akses layanan sekolah dari sini.</AppText>
      </View>

      <View style={[styles.grid, wide && styles.gridWide]}>
        {features.map((feature) => {
          const content = (
            <>
              <View>
                <FeatureIcon feature={feature} size={iconSize} />
                {!feature.href ? <View style={styles.soonDot} /> : null}
              </View>
              <AppText numberOfLines={2} style={styles.label}>
                {feature.title}
              </AppText>
              {!feature.href ? <AppText style={styles.soonLabel}>Segera hadir</AppText> : null}
            </>
          );

          return feature.href ? (
            <Link key={feature.title} href={feature.href} asChild>
              <Pressable
                accessibilityLabel={feature.title}
                style={({ pressed }) => [
                  styles.item,
                  wide && styles.itemWide,
                  pressed && styles.pressed,
                ]}
              >
                {content}
              </Pressable>
            </Link>
          ) : (
            <View
              key={feature.title}
              style={[styles.item, wide && styles.itemWide, styles.inactive]}
            >
              {content}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  header: {
    gap: 2,
  },
  title: {
    color: homePalette.ink,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '800',
    letterSpacing: -0.35,
  },
  subtitle: {
    color: homePalette.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  grid: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  gridWide: {
    justifyContent: 'flex-start',
    gap: 44,
    paddingHorizontal: 0,
  },
  item: {
    width: 76,
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  itemWide: {
    width: 92,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.94 }],
  },
  inactive: {
    opacity: 0.9,
  },
  iconShadow: {
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 7,
  },
  iconCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  gloss: {
    position: 'absolute',
    top: 5,
    left: 8,
    width: 30,
    height: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.32)',
    transform: [{ rotate: '-28deg' }],
  },
  soonDot: {
    position: 'absolute',
    top: 1,
    right: 1,
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: '#F04438',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  label: {
    width: '100%',
    color: homePalette.ink,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  soonLabel: {
    color: homePalette.muted,
    fontSize: 9,
    lineHeight: 12,
    fontWeight: '600',
    marginTop: -4,
  },
});
