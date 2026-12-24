import { useState, type FormEvent, type ReactNode } from 'react';
import { AlertCircle, ArrowRight, Loader2, Lock } from 'lucide-react';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INPUT_CLASS =
  'w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-500 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200';

interface AuthFormState {
  email: string;
  password: string;
  errors: { email?: string; password?: string };
  submitting: boolean;
  serverError: string;
}

function describeAuthError(message: string): string {
  if (message.includes('Invalid login credentials')) return 'That email or password is not correct.';
  if (message.includes('already registered') || message.includes('already in use'))
    return 'That email is already registered. Try signing in instead.';
  if (message.includes('Password should be at least')) return 'Password must be at least 6 characters.';
  return 'Something went wrong. Please try again in a moment.';
}

export function useAuthFormState(initialError = '') {
  return useState<AuthFormState>({
    email: '',
    password: '',
    errors: {},
    submitting: false,
    serverError: initialError,
  });
}

export function validateAuthFields(email: string, password: string) {
  const errors: { email?: string; password?: string } = {};
  if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter a valid email address.';
  if (password.length < 6) errors.password = 'Password must be at least 6 characters.';
  return errors;
}

interface AuthFormShellProps {
  title: string;
  subtitle: string;
  state: AuthFormState;
  setState: React.Dispatch<React.SetStateAction<AuthFormState>>;
  onSubmit: () => Promise<void>;
  submitLabel: string;
  footer: ReactNode;
  alternateLink: { href: string; text: string; label: string };
}

export function AuthFormShell({
  title,
  subtitle,
  state,
  setState,
  onSubmit,
  submitLabel,
  footer,
  alternateLink,
}: AuthFormShellProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-5 py-20">
      <div className="rounded-3xl border border-neutral-200 bg-white p-8 shadow-sm sm:p-10">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-950 text-primary-400">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1 className="mt-6 font-display text-3xl font-semibold text-neutral-950">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-neutral-600">{subtitle}</p>

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-neutral-900">Email address</span>
            <input
              type="email"
              autoComplete="email"
              value={state.email}
              onChange={(event) => setState((prev) => ({ ...prev, email: event.target.value }))}
              className={INPUT_CLASS}
              placeholder="you@example.com"
              aria-invalid={Boolean(state.errors.email)}
            />
            {state.errors.email && <span className="mt-2 block text-xs font-medium text-error-700">{state.errors.email}</span>}
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-neutral-900">Password</span>
            <input
              type="password"
              autoComplete="current-password"
              value={state.password}
              onChange={(event) => setState((prev) => ({ ...prev, password: event.target.value }))}
              className={INPUT_CLASS}
              placeholder="At least 6 characters"
              aria-invalid={Boolean(state.errors.password)}
            />
            {state.errors.password && (
              <span className="mt-2 block text-xs font-medium text-error-700">{state.errors.password}</span>
            )}
          </label>

          {state.serverError && (
            <div role="alert" className="flex items-start gap-3 rounded-xl border border-error-200 bg-error-50 p-4 text-sm text-error-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>{state.serverError}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={state.submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-neutral-900 px-6 py-3.5 text-base font-semibold text-white transition-all duration-200 hover:bg-primary-600 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-70"
          >
            {state.submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Please wait
              </>
            ) : (
              <>
                {submitLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-600">
          {alternateLink.text}{' '}
          <a href={alternateLink.href} className="font-semibold text-neutral-900 underline-offset-4 hover:text-primary-700 hover:underline">
            {alternateLink.label}
          </a>
        </p>
      </div>

      <p className="mt-6 text-center text-xs text-neutral-500">{footer}</p>
    </div>
  );
}

export { describeAuthError };
