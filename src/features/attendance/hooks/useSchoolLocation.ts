import { useQuery } from '@tanstack/react-query';

import { useSession } from '@/core/providers/SessionProvider';

import { attendanceApi } from '../api/attendanceApi';

export function useSchoolLocation() {
  const { session } = useSession();
  const token = session?.accessToken;

  return useQuery({
    queryKey: ['schoolLocation', token],
    queryFn: () => attendanceApi.getSchoolLocation(token as string),
    enabled: Boolean(token),
  });
}
