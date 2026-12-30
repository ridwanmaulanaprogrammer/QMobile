import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/AppText';
import { QLogoMark } from '@/shared/components/QLogo';

import { homePalette } from '../homePalette';

type DashboardHeaderProps = {
  name: string;
  wide: boolean;
  onAnnouncement: () => void;
  onSignOut: () => void;
};

function getInitials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function DashboardHeader({ name, wide, onAnnouncement, onSignOut }: DashboardHeaderProps) {
  return (
    <View style={styles.bar}>
      <View style={[styles.container, wide && styles.containerWide]}>
        <View style={styles.brand}>
          <View style={styles.mark}>
            <QLogoMark size={22} />
          </View>
          <View>
            <AppText style={styles.brandName}>Q-Connect</AppText>
            <AppText style={styles.brandCaption}>SIT Qordova</AppText>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Lihat pengumuman"
            onPress={onAnnouncement}
            style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
          >
            <Ionicons name="notifications-outline" color={homePalette.ink} size={21} />
            <View style={styles.notificationDot} />
          </Pressable>
          <View style={styles.separator} />
          <View style={styles.profile}>
            <View style={styles.avatar}>
              <AppText style={styles.initials}>{getInitials(name)}</AppText>
            </View>
            {wide && (
              <AppText numberOfLines={1} style={styles.profileName}>
                {name}
              </AppText>
            )}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Keluar"
            onPress={onSignOut}
            style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
          >
            <Ionicons name="log-out-outline" color={homePalette.muted} size={21} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: homePalette.surface,
    borderBottomColor: homePalette.border,
    borderBottomWidth: 1,
  },
  container: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 1200,
    minHeight: 60,
    paddingHorizontal: 18,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  containerWide: {
    paddingHorizontal: 32,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mark: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: homePalette.brand,
  },
  brandName: {
    color: homePalette.ink,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 21,
    letterSpacing: -0.35,
  },
  brandCaption: {
    color: homePalette.muted,
    fontSize: 12,
    lineHeight: 16,
  },
  actions: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  action: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionPressed: {
    backgroundColor: homePalette.brandTint,
  },
  notificationDot: {
    position: 'absolute',
    right: 11,
    top: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: homePalette.surface,
    backgroundColor: '#EE965F',
  },
  separator: {
    width: 1,
    height: 24,
    marginRight: 4,
    backgroundColor: homePalette.border,
  },
  profile: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: homePalette.brandTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: homePalette.brand,
    fontSize: 12,
    fontWeight: '800',
  },
  profileName: {
    flexShrink: 1,
    maxWidth: 160,
    color: homePalette.ink,
    fontSize: 13,
    fontWeight: '700',
  },
});
