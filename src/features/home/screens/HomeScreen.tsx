import { useRef } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSession } from '@/core/providers/SessionProvider';
import { authApi } from '@/features/auth/api/authApi';
import { Screen } from '@/shared/components/Screen';
import { formatDisplayName } from '@/shared/utils/formatDisplayName';
import { logger } from '@/shared/utils/logger';

import { AnnouncementCard } from '../components/AnnouncementCard';
import { AttendanceCard } from '../components/AttendanceCard';
import { DashboardHeader } from '../components/DashboardHeader';
import { FeatureGrid } from '../components/FeatureGrid';
import { WelcomeBanner } from '../components/WelcomeBanner';
import { homePalette } from '../homePalette';

export function HomeScreen() {
  const { session, signOut } = useSession();
  const { width } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  const wide = width >= 840;
  const displayName = formatDisplayName(session?.user.name ?? '') || 'Pengguna';
  const scroll = useRef<ScrollViewInstance>(null);
  const announcementOffset = useRef(0);

  const handleSignOut = async () => {
    if (session) {
      try {
        await authApi.logout(session);
      } catch (error) {
        logger.warn('Failed to revoke session', error);
      }
    }

    await signOut();
  };

  const trackAnnouncement = (event: LayoutChangeEvent) => {
    announcementOffset.current = event.nativeEvent.layout.y;
  };

  return (
    <Screen style={styles.screen}>
      <DashboardHeader
        name={displayName}
        wide={wide}
        onAnnouncement={() =>
          scroll.current?.scrollTo({ y: Math.max(0, announcementOffset.current - 16) })
        }
        onSignOut={() => void handleSignOut()}
      />
      <ScrollView ref={scroll} contentContainerStyle={styles.scrollContent}>
        <View style={[styles.content, wide && styles.contentWide, { paddingBottom: bottom + 32 }]}>
          <WelcomeBanner name={displayName} wide={wide} />
          {wide ? (
            <View onLayout={trackAnnouncement} style={styles.summaryRow}>
              <View style={styles.attendanceColumn}>
                <AttendanceCard />
              </View>
              <View style={styles.announcementColumn}>
                <AnnouncementCard />
              </View>
            </View>
          ) : (
            <AttendanceCard />
          )}
          <FeatureGrid wide={wide} />
          {!wide && (
            <View onLayout={trackAnnouncement}>
              <AnnouncementCard />
            </View>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: homePalette.surface,
    paddingHorizontal: 0,
    paddingBottom: 0,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: homePalette.canvas,
  },
  content: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 1200,
    paddingHorizontal: 18,
    paddingTop: 20,
    gap: 20,
  },
  contentWide: {
    paddingHorizontal: 32,
    paddingTop: 28,
    gap: 24,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 20,
  },
  attendanceColumn: {
    flex: 6,
    minWidth: 0,
  },
  announcementColumn: {
    flex: 4,
    minWidth: 0,
  },
});
