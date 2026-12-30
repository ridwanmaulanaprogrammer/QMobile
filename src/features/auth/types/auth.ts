import { z } from 'zod';

export const userSchema = z.object({
  id: z.union([z.string(), z.number()]),
  name: z.string(),
  email: z.string(),
  nis: z.string().optional(),
  role: z.string().optional(),
  unitId: z.number().optional(),
  unitName: z.string().optional(),
  classId: z.number().optional(),
  className: z.string().optional(),
  academicYearId: z.number().optional(),
  academicYearName: z.string().optional(),
  teacherId: z.number().optional(),
  teacherName: z.string().optional(),
  positionId: z.number().optional(),
  positionName: z.string().optional(),
});

export const authSessionSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  user: userSchema,
});

export type User = z.infer<typeof userSchema>;
export type AuthSession = z.infer<typeof authSessionSchema>;
export type LoginPayload = {
  email: string;
  password: string;
};
