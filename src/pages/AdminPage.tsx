import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Inbox,
  Package,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { formatPrice } from '@/components/shop/ProductCard';
import { PageHero } from '@/components/ui/PageSections';
import { useAuth } from '@/lib/auth';
import { hrefTo } from '@/lib/router';

import {
  fetchAllCraftsForAdmin,
  fetchAllOrdersForAdmin,
  fetchContactSubmissionsForAdmin,
  toggleCraftApproval,
  updateOrderStatus,
  type ContactSubmissionRecord,
  type CraftSubmission,
  type MarketplaceOrder,
} from '@/lib/store';

export default function AdminPage() {
  const { user, loading } = useAuth();
  const [tab, setTab] = useState<'crafts' | 'orders' | 'enquiries'>('crafts');
  const [crafts, setCrafts] = useState<CraftSubmission[]>([]);
  const [orders, setOrders] = useState<MarketplaceOrder[]>([]);
  const [enquiries, setEnquiries] = useState<ContactSubmissionRecord[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [dashboardError, setDashboardError] = useState('');

  async function refreshDashboard() {
    setLoadingData(true);
    setDashboardError('');
    try {
      const [allCrafts, allOrders, allEnquiries] = await Promise.all([
        fetchAllCraftsForAdmin(), fetchAllOrdersForAdmin(), fetchContactSubmissionsForAdmin(),
      ]);
      setCrafts(allCrafts);
      setOrders(allOrders);
      setEnquiries(allEnquiries);
    } catch (error) {
      setDashboardError(error instanceof Error ? error.message : 'Unable to load administrative data.');
    } finally {
      setLoadingData(false);
    }
  }

  const authorized = Boolean(user && (user.role === 'admin' || user.is_staff));

  useEffect(() => {
    if (authorized) void refreshDashboard();
    // refreshDashboard is intentionally invoked when the verified user role changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authorized]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center font-sans">
        <p className="text-neutral-500">Checking administrator permissions…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <PageHero
        eyebrow="Administrator Portal"
        title="Sign in with your admin account"
        description="Sign in with a Django administrator account to review creator uploads, manage GH₵ orders and read client briefs."
      >
        <a
          href={hrefTo('/login')}
          className="inline-flex items-center gap-2 rounded-full bg-primary-500 px-6 py-3 font-semibold text-neutral-950 transition-colors hover:bg-primary-400"
        >
          Sign in as Admin
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </PageHero>
    );
  }

  if (!authorized) {
    return (
      <PageHero
        eyebrow="Restricted Access"
        title="Administrator access required"
        description={`You are signed in as ${user.email}, Your account does not have the Django administrator role. Ask an administrator to grant the role in Django Admin.`}
      >
        <div className="flex items-center gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-5 py-3 text-sm text-amber-200">
          <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>Ask a Django superuser to set your account role to admin in Django Admin.</span>
        </div>
      </PageHero>
    );
  }

  const pendingCraftsCount = crafts.filter((c) => !c.is_active).length;
  const totalRevenueGhs = orders
    .filter((o) => o.payment_status === 'successful')
    .reduce((sum, o) => sum + o.amount_ghs, 0);

  async function handleToggleCraft(item: CraftSubmission) {
    setBusyId(item.id);
    const nextState = !item.is_active;
    setDashboardError('');
    try {
      await toggleCraftApproval(item.id, nextState);
      setCrafts((prev) => prev.map((c) => (c.id === item.id ? { ...c, is_active: nextState } : c)));
    } catch (error) {
      setDashboardError(error instanceof Error ? error.message : 'Could not update this listing.');
    } finally { setBusyId(null); }
  }

  async function handleOrderStatus(orderId: string, nextStatus: MarketplaceOrder['status']) {
    setBusyId(orderId);
    setDashboardError('');
    try {
      await updateOrderStatus(orderId, nextStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)));
    } catch (error) {
      setDashboardError(error instanceof Error ? error.message : 'Could not update this order.');
    } finally { setBusyId(null); }
  }

  return (
    <>
      <PageHero
        eyebrow="Administrator Portal"
        title="Game Reserve Hub Control Centre"
        description="Approve community craft submissions, fulfil Ghana Cedis (GH₵) orders, and review partner briefs."
      />

      <section className="bg-white py-16 font-sans lg:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mb-8 flex flex-wrap gap-3">
            <a href={hrefTo('/admin/onboarding')} className="rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700">Manage customer & talent onboarding</a>
            <a href={hrefTo('/onboarding')} className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-neutral-800 hover:border-neutral-900">Open registration form</a>
          </div>

          {dashboardError && <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"><span>{dashboardError}</span><button type="button" onClick={() => void refreshDashboard()} className="rounded-full border border-red-300 px-4 py-2 font-semibold">Retry</button></div>}
          {loadingData && <p role="status" className="mb-4 text-sm text-neutral-500">Loading company records…</p>}

          {/* KPI Summary */}
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="rounded-3xl border border-neutral-200 bg-neutral-50 p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Pending Craft Approvals</p>
              <p className="mt-2 text-3xl font-bold text-neutral-950">{pendingCraftsCount}</p>
              <p className="mt-1 text-xs text-neutral-600">{crafts.length} total catalogue items</p>
            </div>
            <div className="rounded-3xl border border-neutral-200 bg-neutral-50 p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Verified Revenue (GH₵)</p>
              <p className="mt-2 text-3xl font-bold text-neutral-950">{formatPrice(totalRevenueGhs)}</p>
              <p className="mt-1 text-xs text-neutral-600">{orders.filter((o) => o.payment_status === 'successful').length} successfully paid orders</p>
            </div>
            <div className="rounded-3xl border border-neutral-200 bg-neutral-50 p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Briefs & Applications</p>
              <p className="mt-2 text-3xl font-bold text-neutral-950">{enquiries.length}</p>
              <p className="mt-1 text-xs text-neutral-600">Submitted via Contact page</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-10 flex flex-wrap gap-2 border-b border-neutral-200 pb-4">
            <button
              type="button"
              onClick={() => setTab('crafts')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                tab === 'crafts' ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Creator Uploads ({crafts.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('orders')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                tab === 'orders' ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              <Package className="h-4 w-4" aria-hidden="true" />
              GH₵ Orders ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('enquiries')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                tab === 'enquiries' ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              <Inbox className="h-4 w-4" aria-hidden="true" />
              Briefs & Enquiries ({enquiries.length})
            </button>
          </div>

          {/* Tab 1: Creator Uploads */}
          {tab === 'crafts' && (
            <div className="mt-8 space-y-4">
              {crafts.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-5 rounded-3xl border border-neutral-200 bg-white p-6 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="h-20 w-20 shrink-0 rounded-2xl object-cover"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold text-neutral-700">
                          {item.category}
                        </span>
                        {item.is_active ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-success-100 px-2.5 py-0.5 text-xs font-semibold text-success-800">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Approved & Live
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            Awaiting Approval
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 text-lg font-semibold text-neutral-950">{item.name}</h3>
                      <p className="text-xs text-neutral-500">
                        By {item.creator_name || 'Community Creator'} ·{' '}
                        <span className="font-bold text-neutral-900">{formatPrice(item.price_ghs)}</span>
                      </p>
                      <p className="mt-1 max-w-2xl text-sm text-neutral-600">{item.summary}</p>
                      {item.craft_file_url && (
                        <a
                          href={item.craft_file_url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary-700 hover:underline"
                        >
                          Inspect attached master file
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleToggleCraft(item)}
                    className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                      item.is_active
                        ? 'border border-neutral-300 text-neutral-800 hover:border-neutral-900'
                        : 'bg-primary-500 text-neutral-950 hover:bg-primary-400'
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    {item.is_active ? 'Unpublish from Shop' : 'Approve & Publish'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Tab 2: GH₵ Orders */}
          {tab === 'orders' && (
            <div className="mt-8 space-y-4">
              {orders.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-neutral-300 p-10 text-center text-sm text-neutral-600">
                  No orders have been placed yet.
                </p>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-col justify-between gap-4 rounded-3xl border border-neutral-200 bg-white p-6 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-neutral-500">
                          #{order.id.slice(0, 10).toUpperCase()}
                        </span>
                        <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold text-neutral-700">
                          {order.category}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-lg font-semibold text-neutral-950">{order.product_name}</h3>
                      <p className="text-xs text-neutral-600">
                        Customer: <span className="font-semibold">{order.customer_email}</span> · {order.payment_method}
                      </p>
                      <p className="mt-1 text-xs text-neutral-500">Payment verification: <span className="font-semibold">{order.payment_status ?? 'legacy / not recorded'}</span></p>
                      {order.notes && <p className="mt-1 text-xs text-neutral-500">Brief/Note: {order.notes}</p>}
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <span className="text-lg font-bold text-neutral-950">{formatPrice(order.amount_ghs)}</span>
                      <select
                        aria-label={`Order status for ${order.product_name}`}
                        disabled={busyId === order.id}
                        value={order.status}
                        onChange={(e) =>
                          handleOrderStatus(order.id, e.target.value as MarketplaceOrder['status'])
                        }
                        className="rounded-full border border-neutral-300 bg-neutral-50 px-4 py-2 text-xs font-semibold text-neutral-900"
                      >
                        <option value="pending">Pending</option>
                        {(!order.payment_status || order.payment_status === 'successful') && <option value="confirmed">Confirmed</option>}
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Tab 3: Contact Submissions */}
          {tab === 'enquiries' && (
            <div className="mt-8 space-y-4">
              {enquiries.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-neutral-300 p-10 text-center text-sm text-neutral-600">
                  No contact submissions found yet (or check that the Django API is running and enquiries exist).
                </p>
              ) : (
                enquiries.map((item) => (
                  <div key={item.id} className="rounded-3xl border border-neutral-200 bg-white p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-primary-100 px-3 py-0.5 text-xs font-semibold uppercase text-primary-900">
                          {item.request_type}
                        </span>
                        <h3 className="text-base font-semibold text-neutral-950">{item.name}</h3>
                        <span className="text-xs text-neutral-500">({item.email})</span>
                      </div>
                      <span className="text-xs text-neutral-400">
                        {new Date(item.created_at).toLocaleDateString('en-GH', { dateStyle: 'medium' })}
                      </span>
                    </div>
                    {(item.discipline || item.budget) && (
                      <p className="mt-2 text-xs font-medium text-neutral-600">
                        {item.discipline ? `Discipline: ${item.discipline}` : ''}
                        {item.discipline && item.budget ? ' · ' : ''}
                        {item.budget ? `Budget: ${item.budget}` : ''}
                      </p>
                    )}
                    <p className="mt-3 text-sm leading-relaxed text-neutral-700">{item.message}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
