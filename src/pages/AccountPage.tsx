import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileAudio,
  ImagePlus,
  LogOut,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { formatPrice } from '@/components/shop/ProductCard';
import { PageHero } from '@/components/ui/PageSections';
import { PRODUCT_CATEGORIES, type ProductCategory } from '@/data/site';
import { useAuth } from '@/lib/auth';
import { hrefTo } from '@/lib/router';
import { api } from '@/lib/api';

import {
  fetchUserCrafts,
  fetchUserOrders,
  submitCreatorCraft,
  type CraftSubmission,
  type MarketplaceOrder,
} from '@/lib/store';

const UPLOAD_CATEGORIES = PRODUCT_CATEGORIES.filter((c): c is ProductCategory => c !== 'All');

export default function AccountPage() {
  const { user, loading, signOut } = useAuth();
  const [orders, setOrders] = useState<MarketplaceOrder[]>([]);
  const [myCrafts, setMyCrafts] = useState<CraftSubmission[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [paymentNotice, setPaymentNotice] = useState('');

  useEffect(() => {
    const query = window.location.search.replace(/^\\?/, '') || window.location.hash.split('?')[1] || '';
    const params = new URLSearchParams(query);
    const reference = params.get('reference');
    if (!reference || !user) return;
    api(`/payments/verify/?reference=${encodeURIComponent(reference)}`)
      .then(() => { setPaymentNotice('Payment verified successfully. Your order is confirmed.'); return fetchUserOrders(user.id); })
      .then(setOrders)
      .catch(() => setPaymentNotice('We could not verify this payment yet. Please refresh your account later or contact support.'));
  }, [user]);

  // Craft upload form state
  const [craftTitle, setCraftTitle] = useState('');
  const [craftCategory, setCraftCategory] = useState<ProductCategory>('Beats');
  const [craftPrice, setCraftPrice] = useState('');
  const [creatorName, setCreatorName] = useState('');
  const [craftSummary, setCraftSummary] = useState('');
  const [deliverablesText, setDeliverablesText] = useState('High-resolution master file\nCommercial release rights');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [craftFile, setCraftFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      setMyCrafts([]);
      return;
    }
    let active = true;
    setLoadingOrders(true);
    setCreatorName((prev) => prev || (user.email ? user.email.split('@')[0] : ''));

    Promise.all([fetchUserOrders(user.id), fetchUserCrafts(user.id)]).then(([orderItems, craftItems]) => {
      if (!active) return;
      setOrders(orderItems);
      setMyCrafts(craftItems);
      setLoadingOrders(false);
    });

    return () => {
      active = false;
    };
  }, [user]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center font-sans">
        <p className="text-neutral-500">Loading your account…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <PageHero
        eyebrow="My account"
        title="Sign in to see your account"
        description="Create an account or sign in to upload your craft, buy beats, packages and artwork in Ghana Cedis (GH₵), and track your orders."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <a
            href={hrefTo('/login')}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary-500 px-6 py-3 font-semibold text-neutral-950 transition-colors hover:bg-primary-400"
          >
            Sign in
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={hrefTo('/signup')}
            className="inline-flex items-center justify-center rounded-full border border-white/30 px-6 py-3 font-semibold text-white transition-colors hover:bg-white hover:text-neutral-950"
          >
            Create an account
          </a>
        </div>
      </PageHero>
    );
  }

  const email = user.email ?? 'your account';
  const userIsAdmin = (user.role === 'admin' || user.is_staff);
  const totalSpentGhs = orders.reduce((sum, order) => sum + order.amount_ghs, 0);

  async function handleCraftSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setUploadNotice(null);

    const parsedPrice = Number(craftPrice);
    if (!craftTitle.trim() || !craftSummary.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setUploadNotice({
        type: 'error',
        text: 'Please provide a title, description, and a valid price in Ghana Cedis (GH₵).',
      });
      return;
    }

    setUploading(true);
    try {
      const deliverables = deliverablesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const { craft } = await submitCreatorCraft({
        userId: user.id,
        creatorName: creatorName.trim() || email.split('@')[0],
        name: craftTitle,
        category: craftCategory,
        priceGhs: parsedPrice,
        summary: craftSummary,
        deliverables,
        coverFile,
        craftFile,
        publishImmediately: userIsAdmin,
      });

      setMyCrafts((prev) => [craft, ...prev]);
      setCraftTitle('');
      setCraftPrice('');
      setCraftSummary('');
      setCoverFile(null);
      setCraftFile(null);
      setUploadNotice({
        type: 'success',
        text: userIsAdmin
          ? `"${craft.name}" is now live in the GH₵ Shop!`
          : `"${craft.name}" has been uploaded and sent for Admin review.`,
      });
    } catch (err) {
      setUploadNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to upload craft right now.',
      });
    } finally {
      setUploading(false);
    }
  }

  return (
    <>
      {paymentNotice && <div className="mx-auto max-w-7xl px-5 pt-6"><p role="status" className="rounded-xl bg-neutral-100 p-4 text-sm">{paymentNotice}</p></div>}
      <PageHero
        eyebrow="Creator & Client Account"
        title={`Welcome, ${email.split('@')[0]}`}
        description="Upload your beats, artwork, merch or packages priced in Ghana Cedis (GH₵), and manage your marketplace orders."
      />

      <section className="bg-white py-20 font-sans lg:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          {/* Top Account Bar */}
          <div className="flex flex-col justify-between gap-6 rounded-3xl border border-neutral-200 bg-neutral-50 p-8 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-semibold tracking-tight text-neutral-950">Account details</h2>
                {userIsAdmin && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-neutral-900 px-3 py-1 text-xs font-semibold text-primary-400">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Administrator
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm text-neutral-600">
                Signed in as <span className="font-semibold text-neutral-900">{email}</span>
              </p>
              {orders.length > 0 && (
                <p className="mt-1 text-xs text-neutral-500">
                  {orders.length} {orders.length === 1 ? 'order' : 'orders'} · Total spent:{' '}
                  <span className="font-semibold text-neutral-800">{formatPrice(totalSpentGhs)}</span>
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {userIsAdmin && (
                <a
                  href={hrefTo('/admin')}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-neutral-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Open Admin Dashboard
                </a>
              )}
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  window.location.hash = '/';
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-neutral-300 px-6 py-3 text-sm font-semibold text-neutral-900 transition-colors hover:border-neutral-900"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            </div>
          </div>

          {/* Client / Creator Craft Upload Studio */}
          <div className="mt-12 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <form
              onSubmit={handleCraftSubmit}
              className="rounded-3xl border border-neutral-200 bg-white p-8 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-500 text-neutral-950">
                  <UploadCloud className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-neutral-950">Upload your craft (GH₵)</h2>
                  <p className="text-sm text-neutral-600">
                    List a beat, artwork, merch item, sample pack or artist package on the marketplace.
                  </p>
                </div>
              </div>

              {uploadNotice && (
                <div
                  role="alert"
                  className={`mt-6 rounded-2xl border p-4 text-sm font-medium ${
                    uploadNotice.type === 'success'
                      ? 'border-success-200 bg-success-50 text-success-900'
                      : 'border-red-200 bg-red-50 text-red-900'
                  }`}
                >
                  {uploadNotice.text}
                </div>
              )}

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="craft-title" className="block text-sm font-semibold text-neutral-900">
                    Title of work *
                  </label>
                  <input
                    id="craft-title"
                    type="text"
                    required
                    value={craftTitle}
                    onChange={(e) => setCraftTitle(e.target.value)}
                    placeholder="e.g. Osu Sunset Afrobeats Instrumental"
                    className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                  />
                </div>

                <div>
                  <label htmlFor="craft-category" className="block text-sm font-semibold text-neutral-900">
                    Category *
                  </label>
                  <select
                    id="craft-category"
                    value={craftCategory}
                    onChange={(e) => setCraftCategory(e.target.value as ProductCategory)}
                    className="mt-2 w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                  >
                    {UPLOAD_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="craft-price" className="block text-sm font-semibold text-neutral-900">
                    Price in Ghana Cedis (GH₵) *
                  </label>
                  <input
                    id="craft-price"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={craftPrice}
                    onChange={(e) => setCraftPrice(e.target.value)}
                    placeholder="e.g. 650"
                    className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                  />
                </div>

                <div>
                  <label htmlFor="creator-name" className="block text-sm font-semibold text-neutral-900">
                    Creator / Brand name *
                  </label>
                  <input
                    id="creator-name"
                    type="text"
                    required
                    value={creatorName}
                    onChange={(e) => setCreatorName(e.target.value)}
                    placeholder="e.g. Kwame Beats (Accra)"
                    className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                  />
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="craft-summary" className="block text-sm font-semibold text-neutral-900">
                  Description & licensing details *
                </label>
                <textarea
                  id="craft-summary"
                  rows={3}
                  required
                  value={craftSummary}
                  onChange={(e) => setCraftSummary(e.target.value)}
                  placeholder="Describe your beat, artwork, package scope or merchandise sizing..."
                  className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                />
              </div>

              <div className="mt-5">
                <label htmlFor="craft-deliverables" className="block text-sm font-semibold text-neutral-900">
                  What buyers receive (one deliverable per line)
                </label>
                <textarea
                  id="craft-deliverables"
                  rows={2}
                  value={deliverablesText}
                  onChange={(e) => setDeliverablesText(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                />
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-4 text-center transition-colors hover:border-primary-500">
                  <ImagePlus className="h-5 w-5 text-primary-700" aria-hidden="true" />
                  <span className="mt-1.5 text-xs font-semibold text-neutral-900">
                    {coverFile ? coverFile.name : 'Upload cover image (JPG/PNG)'}
                  </span>
                  <span className="mt-0.5 text-[11px] text-neutral-500">Displayed on the shop card</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
                  />
                </label>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-4 text-center transition-colors hover:border-primary-500">
                  <FileAudio className="h-5 w-5 text-primary-700" aria-hidden="true" />
                  <span className="mt-1.5 text-xs font-semibold text-neutral-900">
                    {craftFile ? craftFile.name : 'Attach master / preview file'}
                  </span>
                  <span className="mt-0.5 text-[11px] text-neutral-500">WAV, MP3, ZIP, PDF or image</span>
                  <input
                    type="file"
                    className="sr-only"
                    onChange={(e) => setCraftFile(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>

              <div className="mt-6 flex flex-col justify-between gap-4 border-t border-neutral-100 pt-5 sm:flex-row sm:items-center">
                <p className="text-xs text-neutral-500">
                  {userIsAdmin
                    ? 'Admin uploads publish immediately to the Shop.'
                    : 'Submissions are reviewed by our team before going live in the Shop.'}
                </p>
                <button
                  type="submit"
                  disabled={uploading}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-neutral-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-600 disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  {uploading ? 'Uploading craft…' : 'Submit craft'}
                </button>
              </div>
            </form>

            {/* Creator's Uploaded Craft Status Panel */}
            <div className="rounded-3xl border border-neutral-200 bg-neutral-50 p-8">
              <h2 className="text-xl font-semibold tracking-tight text-neutral-950">My uploaded craft</h2>
              <p className="mt-1 text-sm text-neutral-600">
                Track approval status and live GH₵ pricing for works you have submitted.
              </p>

              {myCrafts.length === 0 ? (
                <div className="mt-8 rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center">
                  <p className="text-sm font-semibold text-neutral-900">No craft uploaded yet</p>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                    Use the upload studio on the left to submit your first beat, design, merch item or package.
                  </p>
                </div>
              ) : (
                <ul className="mt-6 space-y-4">
                  {myCrafts.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-4"
                    >
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="h-16 w-16 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-neutral-500">{item.category}</span>
                          {item.is_active ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-success-100 px-2 py-0.5 text-[11px] font-semibold text-success-800">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              Live in Shop
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              Pending Admin Review
                            </span>
                          )}
                        </div>
                        <p className="mt-1 truncate text-sm font-semibold text-neutral-950">{item.name}</p>
                        <p className="mt-0.5 text-xs font-bold text-primary-800">{formatPrice(item.price_ghs)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Orders & Licences in Ghana Cedis */}
          <div className="mt-12 rounded-3xl border border-neutral-200 bg-white p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-100 text-primary-800">
                  <Package className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-neutral-950">My orders and licences (GH₵)</h2>
                  <p className="text-sm text-neutral-600">Items you have purchased from the Game Reserve Hub marketplace.</p>
                </div>
              </div>
              <a
                href={hrefTo('/shop')}
                className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Browse shop
              </a>
            </div>

            {loadingOrders ? (
              <p className="mt-8 text-sm text-neutral-500">Loading your orders…</p>
            ) : orders.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-8 text-center">
                <p className="text-base font-semibold text-neutral-900">No orders yet</p>
                <p className="mt-1 text-sm text-neutral-600">
                  Head to the shop to purchase beats, artwork, merchandise or packages in Ghana Cedis.
                </p>
                <a
                  href={hrefTo('/shop')}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-primary-400"
                >
                  Explore products in GH₵
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            ) : (
              <div className="mt-8 divide-y divide-neutral-100">
                {orders.map((order) => (
                  <div key={order.id} className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold text-neutral-700">
                          {order.category}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-success-100 px-2.5 py-0.5 text-xs font-semibold text-success-800">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          {order.status}
                        </span>
                        <span className="font-mono text-xs text-neutral-400">#{order.id.slice(0, 10).toUpperCase()}</span>
                      </div>
                      <h3 className="mt-2 text-lg font-semibold text-neutral-950">{order.product_name}</h3>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        {order.payment_method} · {new Date(order.created_at).toLocaleDateString('en-GH', { dateStyle: 'medium' })}
                      </p>
                      {order.notes && <p className="mt-1 text-xs text-neutral-600">Note: {order.notes}</p>}
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-lg font-bold text-neutral-950">{formatPrice(order.amount_ghs)}</p>
                      <p className="text-xs text-neutral-500">Paid in GHS</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}