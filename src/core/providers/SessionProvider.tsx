import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import { Platform } from 'react-native';

import { storageKeys } from '@/core/constants/storageKeys';
import { appStorage } from '@/core/storage/appStorage';
import { authSessionSchema, type AuthSession } from '@/features/auth/types/auth';
import { logger } from '@/shared/utils/logger';

type SessionContextValue = {
  session: AuthSession | null;
  isHydrated: boolean;
  signIn: (session: AuthSession) => Promise<void>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);
const base64Characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  let output = '';
  let buffer = 0;
  let bits = 0;

  for (const character of normalized) {
    const index = base64Characters.indexOf(character);
    if (index === -1) {
      break;
    }

    buffer = (buffer << 6) | index;
    bits += 6;

    if (bits >= 8) {
      bits -= 8;
      output += String.fromCharCode((buffer >> bits) & 0xff);
    }
  }

  return output;
}

function isAccessTokenExpired(token: string) {
  const payload = token.split('.')[1];

  if (!payload) {
    return true;
  }

  try {
    const claims = JSON.parse(decodeBase64Url(payload)) as { exp?: number };
    return typeof claims.exp !== 'number' || claims.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export function SessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let isMounted = true;

    appStorage
      .getItem(storageKeys.session)
      .then(async (value) => {
        if (!value || !isMounted) {
          return;
        }

        const storedSession = authSessionSchema.parse(JSON.parse(value));
        if (isAccessTokenExpired(storedSession.accessToken)) {
          await appStorage.removeItem(storageKeys.session);
          return;
        }

        setSession(storedSession);
      })
      .catch(async (error: unknown) => {
        logger.warn('Failed to restore session', error);
        await appStorage.removeItem(storageKeys.session);
      })
      .finally(() => {
        if (isMounted) {
          setIsHydrated(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const signIn = useCallback(async (nextSession: AuthSession) => {
    await appStorage.setItem(storageKeys.session, JSON.stringify(nextSession));
    if (Platform.OS !== 'web') {
      await appStorage.setItem(storageKeys.biometricRefreshToken, nextSession.refreshToken);
    }
    setSession(nextSession);
  }, []);

  const signOut = useCallback(async () => {
    await appStorage.removeItem(storageKeys.session);
    await appStorage.removeItem(storageKeys.biometricRefreshToken);
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({ session, isHydrated, signIn, signOut }),
    [isHydrated, session, signIn, signOut],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);

  if (!context) {
    throw new Error('useSession must be used inside SessionProvider');
  }

  return context;
}
