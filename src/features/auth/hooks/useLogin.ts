import { useMutation } from '@tanstack/react-query';

import { authApi } from '../api/authApi';
import type { LoginPayload } from '../types/auth';

export function useLogin() {
  return useMutation({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
  });
}
