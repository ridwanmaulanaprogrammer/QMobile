import { z } from 'zod';

import { ApiError } from '@/core/errors/ApiError';
import { apiRequest } from '@/core/http/apiClient';

import type { AuthSession, LoginPayload, User } from '../types/auth';

const loginPaths = ['/v1/user/login', '/v2/user/login'] as const;
const refreshPaths = [
  '/v1/user/refresh_token',
  '/v2/user/refresh_token',
  '/v1/user/refresh',
  '/v2/user/refresh',
] as const;

const apiEnvelopeSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    status: z.string(),
    message: z.string().optional(),
    data: dataSchema,
    code: z.number(),
  });

const backendLoginSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  username: z.string().optional(),
  email: z.string().optional(),
  nis: z.string().optional(),
  token: z.string().optional(),
  access_token: z.string().optional(),
  refresh_token: z.string().optional(),
});

const backendRefreshSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  token: z.string().optional(),
  access_token: z.string().optional(),
  refresh_token: z.string().optional(),
  expires_in: z.number().optional(),
});

const backendMeSchema = z.object({
  id: z.union([z.string(), z.number()]),
  name: z.string().optional(),
  email: z.string().optional(),
  nis: z.string().optional(),
  role: z.string().optional(),
  unit_id: z.number().optional(),
  unit_name: z.string().optional(),
  class_id: z.number().optional(),
  class_name: z.string().optional(),
  id_academic_years: z.number().optional(),
  academic_year_name: z.string().optional(),
  teacher_id: z.number().optional(),
  teacher_name: z.string().optional(),
  position_id: z.number().optional(),
  position_name: z.string().optional(),
  birth_date: z.string().optional(),
  phone: z.string().optional(),
});

type BackendLogin = z.infer<typeof backendLoginSchema>;
type BackendMe = z.infer<typeof backendMeSchema>;

async function postWithFallback<T>(
  paths: readonly string[],
  body: unknown,
  schema: z.ZodType<T>,
): Promise<T> {
  let lastError: unknown;

  for (const path of paths) {
    try {
      return await apiRequest(path, {
        method: 'POST',
        body,
        schema,
      });
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        lastError = error;
        continue;
      }

      throw error;
    }
  }

  throw lastError;
}

async function getMe(token: string): Promise<BackendMe> {
  const response = await apiRequest('/v2/user/me', {
    token,
    schema: apiEnvelopeSchema(backendMeSchema),
  });

  return response.data;
}

function mapUser(me: BackendMe, fallback: Partial<User>): User {
  return {
    id: me.id,
    name: me.name || fallback.name || fallback.email || 'Pengguna',
    email: me.email || fallback.email || '',
    nis: me.nis || fallback.nis,
    role: me.role || fallback.role,
    unitId: me.unit_id,
    unitName: me.unit_name,
    classId: me.class_id,
    className: me.class_name,
    academicYearId: me.id_academic_years,
    academicYearName: me.academic_year_name,
    teacherId: me.teacher_id,
    teacherName: me.teacher_name,
    positionId: me.position_id,
    positionName: me.position_name,
  };
}

async function createSession(
  accessToken: string,
  refreshToken: string,
  fallback: Partial<User>,
): Promise<AuthSession> {
  const me = await getMe(accessToken);

  return {
    accessToken,
    refreshToken,
    user: mapUser(me, fallback),
  };
}

export const authApi = {
  async login(payload: LoginPayload): Promise<AuthSession> {
    const response = await postWithFallback(
      loginPaths,
      payload,
      apiEnvelopeSchema(backendLoginSchema),
    );
    const data: BackendLogin = response.data;

    const accessToken = data.token ?? data.access_token;

    if (!data.success || !accessToken || !data.refresh_token) {
      throw new Error(data.message || 'Login gagal. Periksa kembali akun Anda.');
    }

    return createSession(accessToken, data.refresh_token, {
      name: data.username,
      email: data.email || payload.email,
      nis: data.nis,
    });
  },

  async refreshSession(refreshToken: string): Promise<AuthSession> {
    const response = await postWithFallback(
      refreshPaths,
      { refresh_token: refreshToken },
      apiEnvelopeSchema(backendRefreshSchema),
    );
    const data = response.data;

    const accessToken = data.access_token ?? data.token;

    if (!data.success || !accessToken || !data.refresh_token) {
      throw new Error(data.message || 'Sesi biometric sudah tidak valid. Silakan login manual.');
    }

    return createSession(accessToken, data.refresh_token, {});
  },

  async logout(session: Pick<AuthSession, 'accessToken' | 'refreshToken'>): Promise<void> {
    const responseSchema = apiEnvelopeSchema(z.unknown());

    try {
      await apiRequest('/v1/user/logout', {
        method: 'POST',
        token: session.accessToken,
        body: { refresh_token: session.refreshToken },
        schema: responseSchema,
      });
      return;
    } catch (error) {
      if (!(error instanceof ApiError) || ![401, 404, 405].includes(error.status)) {
        throw error;
      }
    }

    await apiRequest('/v2/user/logout', {
      method: 'POST',
      token: session.accessToken,
      schema: responseSchema,
    });
  },
};
