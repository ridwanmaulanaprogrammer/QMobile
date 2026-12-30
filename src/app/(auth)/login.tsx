import { Redirect } from 'expo-router';

import { useSession } from '@/core/providers/SessionProvider';
import { LoginScreen } from '@/features/auth/screens/LoginScreen';
import { SplashScreen } from '@/features/splash/screens/SplashScreen';

export default function LoginRoute() {
  const { isHydrated, session } = useSession();

  if (!isHydrated) {
    return <SplashScreen />;
  }

  if (session) {
    return <Redirect href="/home" />;
  }

  return <LoginScreen />;
}
