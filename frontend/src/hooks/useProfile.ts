import { useQuery } from '@tanstack/react-query';
import { authApi } from '@/api/auth.api';
import { queryKeys } from './queryKeys';
import { useAuthStore } from '@/store/authStore';

export function useProfile() {
  const setUser = useAuthStore((s) => s.setUser);

  return useQuery({
    queryKey: queryKeys.profile,
    queryFn: async () => {
      const { data } = await authApi.me();
      setUser(data.user);
      return data.user;
    },
    retry: false,
  });
}
