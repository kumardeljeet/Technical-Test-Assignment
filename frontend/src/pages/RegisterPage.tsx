import { Navigate } from 'react-router';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { useAuthStore } from '@/store/authStore';

export function RegisterPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  if (isAuthenticated) {
    return <Navigate to="/chat" replace />;
  }

  return (
    <div className="flex min-h-full items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold">Create an account</h1>
          <p className="mt-1 text-sm text-text-muted">Get started with real-time messaging</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface-raised p-6">
          <RegisterForm />
        </div>
      </div>
    </div>
  );
}
