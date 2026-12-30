import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useSession } from '@/core/providers/SessionProvider';
import { authApi } from '@/features/auth/api/authApi';
import { homePalette } from '@/features/home/homePalette';
import { AppText } from '@/shared/components/AppText';
import { Screen } from '@/shared/components/Screen';
import { formatDisplayName } from '@/shared/utils/formatDisplayName';
import { logger } from '@/shared/utils/logger';

type InfoRowProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
};

function InfoRow({ icon, label, value }: InfoRowProps) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons color={homePalette.brand} name={icon} size={17} />
      </View>
      <View style={styles.infoText}>
        <AppText color="muted" style={styles.infoLabel}>
          {label}
        </AppText>
        <AppText style={styles.infoValue}>{value}</AppText>
      </View>
    </View>
  );
}

export function AccountScreen() {
  const { session, signOut } = useSession();
  const user = session?.user;
  const displayName = formatDisplayName(user?.name ?? '') || 'Pengguna';
  const initial = displayName.charAt(0).toUpperCase();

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

  const infoRows: InfoRowProps[] = [
    user?.nis ? { icon: 'card-outline', label: 'Nomor Induk Siswa', value: user.nis } : null,
    user?.email ? { icon: 'mail-outline', label: 'Email', value: user.email } : null,
    user?.className ? { icon: 'people-outline', label: 'Kelas', value: user.className } : null,
    user?.unitName ? { icon: 'business-outline', label: 'Unit', value: user.unitName } : null,
    user?.positionName
      ? { icon: 'briefcase-outline', label: 'Posisi', value: user.positionName }
      : null,
    user?.academicYearName
      ? { icon: 'calendar-outline', label: 'Tahun Ajaran', value: user.academicYearName }
      : null,
  ].filter((row): row is InfoRowProps => Boolean(row));

  return (
    <Screen style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.avatar}>
            <AppText style={styles.avatarText}>{initial}</AppText>
          </View>
          <AppText style={styles.name}>{displayName}</AppText>
          {user?.role ? (
            <View style={styles.roleBadge}>
              <AppText style={styles.roleText}>{user.role}</AppText>
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <AppText style={styles.cardTitle}>Informasi Akun</AppText>
          {infoRows.length > 0 ? (
            infoRows.map((row, index) => (
              <View key={row.label} style={index > 0 && styles.infoBorder}>
                <InfoRow {...row} />
              </View>
            ))
          ) : (
            <AppText color="muted" style={styles.emptyInfo}>
              Informasi akun belum tersedia.
            </AppText>
          )}
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => void handleSignOut()}
          style={({ pressed }) => [styles.signOutButton, pressed && styles.pressed]}
        >
          <Ionicons color="#D92D20" name="log-out-outline" size={19} />
          <AppText style={styles.signOutText}>Keluar</AppText>
        </Pressable>

        <AppText color="muted" style={styles.version}>
          QMobile v1.0.0 — Q-Connect LMS
        </AppText>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: '#F4F7F9',
  },
  content: {
    flexGrow: 1,
    paddingTop: 24,
    paddingBottom: 32,
    gap: 18,
  },
  hero: {
    alignItems: 'center',
    gap: 8,
  },
  avatar: {
    width: 88,
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 44,
    backgroundColor: homePalette.brand,
    marginBottom: 4,
    shadowColor: homePalette.brand,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '800',
  },
  name: {
    color: homePalette.ink,
    fontSize: 20,
    fontWeight: '800',
  },
  roleBadge: {
    borderRadius: 999,
    backgroundColor: homePalette.brandTint,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  roleText: {
    color: homePalette.brand,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  card: {
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: homePalette.border,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  cardTitle: {
    color: homePalette.ink,
    fontSize: 14,
    fontWeight: '800',
    paddingVertical: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
  },
  infoBorder: {
    borderTopWidth: 1,
    borderTopColor: homePalette.border,
  },
  infoIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: homePalette.brandTint,
  },
  infoText: {
    flex: 1,
    gap: 1,
  },
  infoLabel: {
    fontSize: 11,
  },
  infoValue: {
    color: homePalette.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  emptyInfo: {
    paddingVertical: 12,
    fontSize: 13,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F5B5AE',
  },
  pressed: {
    opacity: 0.75,
  },
  signOutText: {
    color: '#D92D20',
    fontSize: 15,
    fontWeight: '800',
  },
  version: {
    textAlign: 'center',
    fontSize: 11,
  },
});
