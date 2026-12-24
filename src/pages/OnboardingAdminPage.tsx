import { useEffect, useState } from 'react';
import { PageHero } from '@/components/ui/PageSections';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { hrefTo } from '@/lib/router';

type Profile = { id: string; full_name: string; email: string; phone: string; account_type: string; stage_name: string | null; genre: string | null; location: string | null; status: string; created_at: string };
export default function OnboardingAdminPage() {
  const { user, loading } = useAuth();
  const [rows, setRows] = useState<Profile[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const allowed = Boolean(user && (user.role === 'admin' || user.is_staff));
  async function refresh() {
    try { const data = await api<Profile[]>('/onboarding/'); setRows(data); } catch (err) { setError(err instanceof Error ? err.message : 'Could not load applications'); }
  }
  useEffect(() => { if (allowed) void refresh(); }, [allowed]);
  async function setStatus(id: string, status: string) {
    setBusy(id);
    try { await api(`/admin/onboarding/${id}/`, { method:'PATCH', body:JSON.stringify({status}) }); await refresh(); } catch (err) { setError(err instanceof Error ? err.message : 'Could not update application'); }
    setBusy('');
  }
  if (loading) return <div className="p-16 text-center">Loading…</div>;
  if (!allowed) return <PageHero eyebrow="Restricted" title="Administrator access required" description="Sign in with an administrator account to review onboarding applications." />;
  return <><PageHero eyebrow="Administration" title="Customer & talent onboarding" description="Review applications, verify profiles and manage registration status." />
    <section className="bg-white py-12 font-sans"><div className="mx-auto max-w-7xl px-5 lg:px-8">
      <div className="mb-6 flex flex-wrap gap-3"><div className="rounded-2xl bg-neutral-100 px-5 py-3"><span className="text-xs text-neutral-500">Total applications</span><p className="text-2xl font-bold">{rows.length}</p></div><div className="rounded-2xl bg-amber-50 px-5 py-3"><span className="text-xs text-amber-700">Pending review</span><p className="text-2xl font-bold">{rows.filter((r) => r.status === 'pending').length}</p></div></div>
      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
      <div className="overflow-x-auto rounded-2xl border border-neutral-200"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-neutral-50 text-xs uppercase text-neutral-500"><tr>{['Applicant','Type','Contact','Profile','Submitted','Status','Action'].map((h) => <th key={h} className="px-4 py-4">{h}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={r.id} className="border-t border-neutral-100 align-top"><td className="px-4 py-4 font-semibold">{r.full_name}<p className="font-normal text-neutral-500">{r.email}</p></td><td className="px-4 py-4">{r.account_type}</td><td className="px-4 py-4">{r.phone}<p className="text-neutral-500">{r.location ?? ''}</p></td><td className="px-4 py-4">{r.stage_name ?? '—'}<p className="text-neutral-500">{r.genre ?? ''}</p></td><td className="px-4 py-4">{new Date(r.created_at).toLocaleDateString()}</td><td className="px-4 py-4"><span className="rounded-full bg-neutral-100 px-3 py-1 text-xs">{r.status}</span></td><td className="px-4 py-4"><div className="flex gap-2">{r.status !== 'approved' && <button disabled={busy === r.id} onClick={() => void setStatus(r.id, 'approved')} className="rounded-lg bg-green-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">Approve</button>}{r.status !== 'rejected' && <button disabled={busy === r.id} onClick={() => void setStatus(r.id, 'rejected')} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50">Reject</button>}</div></td></tr>)}</tbody></table>{rows.length === 0 && <p className="p-8 text-center text-neutral-500">No applications found. <a href={hrefTo('/onboarding')} className="underline">Open registration form</a>.</p>}</div>
    </div></section></>;
}
