import { navigate } from '@/lib/router';
import { AuthFormShell, describeAuthError, useAuthFormState, validateAuthFields } from '@/components/auth/AuthFormShell';
import { api, saveTokens } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function LoginPage() {
  const [state, setState] = useAuthFormState();
  const { refreshUser } = useAuth();

  async function handleSubmit() {
    const errors = validateAuthFields(state.email, state.password);
    if (Object.keys(errors).length > 0) {
      setState((prev) => ({ ...prev, errors }));
      return;
    }

    setState((prev) => ({ ...prev, errors: {}, submitting: true, serverError: '' }));

    try {
      const tokens = await api<{access:string;refresh:string}>('/auth/login/', { method:'POST', body:JSON.stringify({email:state.email.trim(),password:state.password}) });
      saveTokens(tokens.access,tokens.refresh);
      await refreshUser();
      navigate('/account');
    } catch (error) {
      setState((prev) => ({ ...prev, submitting: false, serverError: describeAuthError(error instanceof Error ? error.message : 'Sign in failed') }));
    }
  }

  return (
    <AuthFormShell
      title="Welcome back"
      subtitle="Sign in to your Game Reserve Hub account to manage briefs, enquiries and saved work."
      state={state}
      setState={setState}
      onSubmit={handleSubmit}
      submitLabel="Sign in"
      alternateLink={{ href: '#/signup', text: "Don't have an account?", label: 'Create one' }}
      footer="By signing in you agree to keep your account details to yourself."
    />
  );
}
