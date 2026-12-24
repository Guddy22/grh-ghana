import { useState, type FormEvent } from 'react';
import { CheckCircle2, UserPlus } from 'lucide-react';
import { PageHero } from '@/components/ui/PageSections';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { hrefTo } from '@/lib/router';

const TYPES = ['Customer', 'Artist', 'DJ', 'Music Producer', 'Sound Engineer', 'Photographer', 'Promoter', 'Event Organiser', 'Other'];

export default function OnboardingPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({ full_name: '', email: user?.email ?? '', phone: '', account_type: 'Artist', stage_name: '', genre: '', location: '', social_links: '', bio: '' });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; message: string } | null>(null);

  function update(key: keyof typeof form, value: string) { setForm((old) => ({ ...old, [key]: value })); }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);

    setBusy(true);
    try {
      await api('/onboarding/', { method:'POST', body:JSON.stringify({
        full_name:form.full_name.trim(), email:form.email.trim().toLowerCase(), phone:form.phone.trim(),
        account_type:form.account_type, stage_name:form.stage_name.trim(), genre:form.genre.trim(),
        location:form.location.trim(), social_links:form.social_links.trim(), bio:form.bio.trim()
      })});
      setBusy(false);
      setNotice({ ok: true, message: 'Your application has been received. Our team will review it and contact you.' });
      setForm((old) => ({ ...old, full_name: '', phone: '', stage_name: '', genre: '', location: '', social_links: '', bio: '' }));
    } catch (error) {
      setBusy(false); setNotice({ ok:false, message:error instanceof Error ? error.message : 'Could not submit application.' });
    }
  }

  const field = (label: string, key: keyof typeof form, required = false, placeholder = '') => (
    <label className="block text-sm font-semibold text-neutral-800">{label}{required ? ' *' : ''}
      <input required={required} value={form[key]} onChange={(e) => update(key, e.target.value)} placeholder={placeholder} className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 font-normal outline-none focus:border-neutral-900" />
    </label>
  );

  return <>
    <PageHero eyebrow="Join the network" title="Create your Game Reserve Hub profile" description="Register as a customer, artist, DJ or creative professional. Applications are reviewed by our team before profile verification." />
    <section className="bg-white py-16 font-sans">
      <div className="mx-auto max-w-4xl px-5 lg:px-8">
        <form onSubmit={submit} className="rounded-3xl border border-neutral-200 p-6 shadow-sm sm:p-9">
          <div className="mb-7 flex items-center gap-3"><span className="rounded-2xl bg-primary-100 p-3"><UserPlus className="h-6 w-6" /></span><div><h2 className="text-xl font-bold">Onboarding application</h2><p className="text-sm text-neutral-500">Fields marked * are required.</p></div></div>
          {notice && <div role="status" className={`mb-6 rounded-xl p-4 text-sm ${notice.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>{notice.ok && <CheckCircle2 className="mr-2 inline h-4 w-4" />}{notice.message}</div>}
          <div className="grid gap-5 sm:grid-cols-2">
            {field('Full name', 'full_name', true, 'Your legal or professional name')}
            {field('Email address', 'email', true, 'name@example.com')}
            {field('Phone / WhatsApp', 'phone', true, '+233...')}
            <label className="block text-sm font-semibold text-neutral-800">I am registering as *
              <select value={form.account_type} onChange={(e) => update('account_type', e.target.value)} className="mt-2 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 font-normal">{TYPES.map((type) => <option key={type}>{type}</option>)}</select>
            </label>
            {field('Artist / professional / brand name', 'stage_name', false, 'Stage or business name')}
            {field('Genre / specialisation', 'genre', false, 'Afrobeats, Gospel, DJ, mixing...')}
            {field('City / location', 'location', false, 'Accra, Kumasi...')}
            {field('Social media / portfolio links', 'social_links', false, 'Instagram, TikTok, website...')}
          </div>
          <label className="mt-5 block text-sm font-semibold text-neutral-800">Short biography / what services do you offer?
            <textarea value={form.bio} onChange={(e) => update('bio', e.target.value)} rows={5} placeholder="Tell customers and our team about your work..." className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 font-normal outline-none focus:border-neutral-900" />
          </label>
          <div className="mt-7 flex flex-wrap items-center gap-4"><button disabled={busy} className="rounded-full bg-neutral-900 px-7 py-3 font-semibold text-white hover:bg-neutral-700 disabled:opacity-50">{busy ? 'Submitting…' : 'Submit application'}</button><a href={hrefTo('/account')} className="text-sm font-semibold text-neutral-600 underline">Already registered? Go to account</a></div>
          <p className="mt-5 text-xs leading-relaxed text-neutral-500">By submitting, you confirm that the information is accurate and consent to Game Reserve Hub using it to process your registration and contact you about your application.</p>
        </form>
      </div>
    </section>
  </>;
}
