import { Navigate, Outlet } from 'react-router';
import { useAuthStore } from '@/store/authStore';
import { useProfile } from '@/hooks/useProfile';
import { useSocketConnection } from '@/socket/useSocketConnection';

export function ProtectedRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { isLoading, isError } = useProfile();

  useSocketConnection();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  if (isError) {
    useAuthStore.getState().logout();
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
