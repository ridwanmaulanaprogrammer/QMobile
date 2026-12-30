import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, View } from 'react-native';

import { homePalette } from '@/features/home/homePalette';
import { AppText } from '@/shared/components/AppText';

type TabRoute = {
  key: string;
  name: string;
};

type AppTabBarProps = {
  state: {
    index: number;
    routes: TabRoute[];
  };
  navigateToTab: (routeKey: string) => void;
  insets: {
    bottom: number;
  };
};

type TabConfig = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconActive: keyof typeof Ionicons.glyphMap;
};

const TAB_CONFIG: Record<string, TabConfig> = {
  home: { label: 'Beranda', icon: 'home-outline', iconActive: 'home' },
  mutabaah: { label: 'Mutabaah', icon: 'book-outline', iconActive: 'book' },
  presensi: { label: 'Presensi', icon: 'finger-print-outline', iconActive: 'finger-print' },
  perpustakaan: { label: 'Pustaka', icon: 'library-outline', iconActive: 'library' },
  akun: { label: 'Akun', icon: 'person-outline', iconActive: 'person' },
};

const TAB_ORDER = ['home', 'mutabaah', 'presensi', 'perpustakaan', 'akun'];
const CENTER_TAB = 'presensi';

export function AppTabBar({ state, navigateToTab, insets }: AppTabBarProps) {
  const orderedRoutes = TAB_ORDER.map((name) =>
    state.routes.find((route) => route.name === name),
  ).filter((route): route is TabRoute => Boolean(route));

  const handlePress = (route: TabRoute) => {
    const isFocused = state.routes[state.index]?.key === route.key;

    if (!isFocused) {
      navigateToTab(route.key);
    }
  };

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {orderedRoutes.map((route) => {
        const config = TAB_CONFIG[route.name];
        if (!config) {
          return null;
        }

        const isFocused = state.routes[state.index]?.key === route.key;
        const color = isFocused ? homePalette.brand : homePalette.muted;

        if (route.name === CENTER_TAB) {
          return (
            <Pressable
              key={route.key}
              accessibilityLabel={config.label}
              accessibilityRole="button"
              accessibilityState={{ selected: isFocused }}
              onPress={() => handlePress(route)}
              style={({ pressed }) => [styles.centerTab, pressed && styles.pressed]}
            >
              <View style={styles.centerButtonWrap}>
                <LinearGradient
                  colors={isFocused ? ['#0E857A', '#0A3532'] : ['#15B3A3', '#08766D']}
                  end={{ x: 1, y: 1 }}
                  start={{ x: 0, y: 0 }}
                  style={styles.centerButton}
                >
                  <View style={styles.centerGloss} />
                  <Ionicons color="#FFFFFF" name="finger-print" size={30} />
                </LinearGradient>
              </View>
              <AppText style={[styles.label, { color }]}>{config.label}</AppText>
            </Pressable>
          );
        }

        return (
          <Pressable
            key={route.key}
            accessibilityLabel={config.label}
            accessibilityRole="button"
            accessibilityState={{ selected: isFocused }}
            onPress={() => handlePress(route)}
            style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
          >
            <Ionicons color={color} name={isFocused ? config.iconActive : config.icon} size={23} />
            <AppText style={[styles.label, { color }]}>{config.label}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: homePalette.border,
    paddingTop: 8,
    shadowColor: '#103D3A',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 12,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    paddingTop: 2,
  },
  centerTab: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  centerButtonWrap: {
    marginTop: -34,
    marginBottom: 2,
    borderRadius: 30,
    shadowColor: homePalette.brand,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 10,
  },
  centerButton: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 30,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    overflow: 'hidden',
  },
  centerGloss: {
    position: 'absolute',
    top: 5,
    left: 9,
    width: 28,
    height: 14,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.3)',
    transform: [{ rotate: '-28deg' }],
  },
  label: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.7,
  },
});
