import { Redirect } from 'expo-router';

import { useSession } from '@/core/providers/SessionProvider';
import { SplashScreen } from '@/features/splash/screens/SplashScreen';

export default function IndexRoute() {
  const { isHydrated, session } = useSession();

  if (!isHydrated) {
    return <SplashScreen />;
  }

  return <Redirect href={session ? '/home' : '/login'} />;
}
