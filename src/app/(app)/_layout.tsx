import { Redirect, Tabs } from 'expo-router';

import { AppTabBar } from '@/core/navigation/AppTabBar';
import { useSession } from '@/core/providers/SessionProvider';
import { SplashScreen } from '@/features/splash/screens/SplashScreen';

export default function AppLayout() {
  const { isHydrated, session } = useSession();

  if (!isHydrated) {
    return <SplashScreen />;
  }

  if (!session) {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <AppTabBar {...props} />}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="mutabaah" />
      <Tabs.Screen name="presensi" />
      <Tabs.Screen name="perpustakaan" />
      <Tabs.Screen name="akun" />
    </Tabs>
  );
}
