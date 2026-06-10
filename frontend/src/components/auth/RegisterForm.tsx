import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { Link } from 'react-router';
import { useRegister } from '@/hooks/useAuth';
import { getErrorMessage } from '@/api/client';

const schema = Yup.object({
  name: Yup.string().min(2, 'At least 2 characters').required('Required'),
  email: Yup.string().email('Invalid email').required('Required'),
  password: Yup.string().min(8, 'At least 8 characters').required('Required'),
});

export function RegisterForm() {
  const register = useRegister();

  return (
    <Formik
      initialValues={{ name: '', email: '', password: '' }}
      validationSchema={schema}
      onSubmit={async (values, { setStatus }) => {
        try {
          await register.mutateAsync(values);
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
            <label htmlFor="name" className="mb-1.5 block text-sm text-text-muted">
              Name
            </label>
            <Field
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              className="w-full rounded-lg border border-border bg-surface-raised px-4 py-2.5 text-text outline-none focus:border-accent"
            />
            <ErrorMessage name="name" component="p" className="mt-1 text-xs text-danger" />
          </div>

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
              autoComplete="new-password"
              className="w-full rounded-lg border border-border bg-surface-raised px-4 py-2.5 text-text outline-none focus:border-accent"
            />
            <ErrorMessage name="password" component="p" className="mt-1 text-xs text-danger" />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || register.isPending}
            className="w-full rounded-lg bg-accent py-2.5 font-medium text-white transition hover:bg-accent-hover disabled:opacity-50"
          >
            {register.isPending ? 'Creating account...' : 'Create account'}
          </button>

          <p className="text-center text-sm text-text-muted">
            Already have an account?{' '}
            <Link to="/login" className="text-accent hover:underline">
              Sign in
            </Link>
          </p>
        </Form>
      )}
    </Formik>
  );
}
