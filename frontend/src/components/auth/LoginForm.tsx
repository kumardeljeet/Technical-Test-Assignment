import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { Link } from 'react-router';
import { useLogin } from '@/hooks/useAuth';
import { getErrorMessage } from '@/api/client';

const schema = Yup.object({
  email: Yup.string().email('Invalid email').required('Required'),
  password: Yup.string().required('Required'),
});

export function LoginForm() {
  const login = useLogin();

  return (
    <Formik
      initialValues={{ email: '', password: '' }}
      validationSchema={schema}
      onSubmit={async (values, { setStatus }) => {
        try {
          await login.mutateAsync(values);
        } catch (err) {
          setStatus(getErrorMessage(err));
        }
      }}
    >
      {({ isSubmitting, status }) => (
        <Form className="space-y-4">
          {status && (
            <div className="rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">{status}</div>
          )}

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm text-text-muted">
              Email
            </label>
            <Field
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              className="w-full rounded-lg border border-border bg-surface-raised px-4 py-2.5 text-text outline-none focus:border-accent"
            />
            <ErrorMessage name="email" component="p" className="mt-1 text-xs text-danger" />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm text-text-muted">
              Password
            </label>
            <Field
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              className="w-full rounded-lg border border-border bg-surface-raised px-4 py-2.5 text-text outline-none focus:border-accent"
            />
            <ErrorMessage name="password" component="p" className="mt-1 text-xs text-danger" />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || login.isPending}
            className="w-full rounded-lg bg-accent py-2.5 font-medium text-white transition hover:bg-accent-hover disabled:opacity-50"
          >
            {login.isPending ? 'Signing in...' : 'Sign in'}
          </button>

          <p className="text-center text-sm text-text-muted">
            No account?{' '}
            <Link to="/register" className="text-accent hover:underline">
              Create one
            </Link>
          </p>
        </Form>
      )}
    </Formik>
  );
}
