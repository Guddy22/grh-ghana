import { navigate } from '@/lib/router';
import { AuthFormShell, describeAuthError, useAuthFormState, validateAuthFields } from '@/components/auth/AuthFormShell';
import { api, saveTokens } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function SignupPage() {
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
      await api('/auth/register/', { method: 'POST', body: JSON.stringify({ email: state.email.trim(), password: state.password }) });
      const tokens = await api<{access:string;refresh:string}>('/auth/login/', { method:'POST', body:JSON.stringify({email:state.email.trim(),password:state.password}) });
      saveTokens(tokens.access,tokens.refresh);
      await refreshUser();
      navigate('/account');
    } catch (error) {
      setState((prev) => ({ ...prev, submitting: false, serverError: describeAuthError(error instanceof Error ? error.message : 'Registration failed') }));
    }
  }

  return (
    <AuthFormShell
      title="Create your account"
      subtitle="Join Game Reserve Hub to submit briefs, enquire about work and save the creatives you love."
      state={state}
      setState={setState}
      onSubmit={handleSubmit}
      submitLabel="Create account"
      alternateLink={{ href: '#/login', text: 'Already have an account?', label: 'Sign in' }}
      footer="No membership fee. Discovery and participation are free; you only pay when you buy or book."
    />
  );
}
