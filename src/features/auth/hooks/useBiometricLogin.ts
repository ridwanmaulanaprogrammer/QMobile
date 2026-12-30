import { useMutation } from '@tanstack/react-query';

import { storageKeys } from '@/core/constants/storageKeys';
import { appStorage } from '@/core/storage/appStorage';

import { authApi } from '../api/authApi';

export function useBiometricLogin() {
  return useMutation({
    mutationFn: async () => {
      const refreshToken = await appStorage.getItem(storageKeys.biometricRefreshToken);

      if (!refreshToken) {
        throw new Error('Silakan login manual terlebih dahulu untuk mengaktifkan login biometric.');
      }

      return authApi.refreshSession(refreshToken);
    },
  });
}
