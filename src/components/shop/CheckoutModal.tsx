import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, CreditCard, Loader2, Lock, ShieldCheck, Smartphone, X } from 'lucide-react';
import { formatPrice } from '@/components/shop/ProductCard';
import type { Product } from '@/data/site';
import { useAuth } from '@/lib/auth';
import { hrefTo } from '@/lib/router';
import type { MarketplaceOrder, PaymentMethod } from '@/lib/store';
import { api } from '@/lib/api';

interface CheckoutModalProps {
  product: Product;
  onClose: () => void;
  onOrderSuccess?: (order: MarketplaceOrder) => void;
}

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; hint: string; icon: typeof Smartphone }[] = [
  {
    value: 'Mobile Money (MTN / Telecel / AT)',
    label: 'Mobile Money (MTN MoMo / Telecel / AT)',
    hint: 'Pay securely using supported Ghana mobile-money networks, including MTN MoMo',
    icon: Smartphone,
  },
  {
    value: 'Bank Card (Visa / Mastercard)',
    label: 'Bank Card (Visa / Mastercard)',
    hint: 'Secure card checkout in Ghana Cedis (GH₵)',
    icon: CreditCard,
  },
];

export default function CheckoutModal({ product, onClose, onOrderSuccess }: CheckoutModalProps) {
  const { user, loading } = useAuth();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Mobile Money (MTN / Telecel / AT)');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<MarketplaceOrder | null>(null);
  const [paymentError, setPaymentError] = useState('');

  async function handleConfirmPurchase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || submitting) return;

    setSubmitting(true);
    setPaymentError('');
    try {
      const data = await api<{authorization_url:string}>('/payments/initialize/', { method:'POST', body:JSON.stringify({
        product_id:product.id,
        payment_method:paymentMethod === 'Mobile Money (MTN / Telecel / AT)' ? 'momo' : 'card',
        notes,
      })});
      if (!data?.authorization_url) throw new Error('The payment provider did not return a checkout link.');
      window.location.assign(data.authorization_url);
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : 'Unable to start payment. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/75 p-4 font-sans backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close checkout"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {completedOrder ? (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-100 text-success-700">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-primary-800">Order confirmed</p>
            <h2 id="checkout-modal-title" className="mt-2 text-2xl font-semibold tracking-tight text-neutral-950">
              Purchased in Ghana Cedis
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              Order details saved for <span className="font-semibold text-neutral-900">{completedOrder.customer_email}</span>
            </p>

            <div className="mt-6 rounded-2xl border border-neutral-200 bg-neutral-50 p-5 text-left text-sm">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                <span className="text-neutral-500">Order reference</span>
                <span className="font-mono text-xs font-semibold text-neutral-900">{completedOrder.id.slice(0, 14).toUpperCase()}</span>
              </div>
              <div className="flex items-center justify-between border-b border-neutral-200 py-3">
                <span className="text-neutral-500">Item</span>
                <span className="font-semibold text-neutral-950">{completedOrder.product_name}</span>
              </div>
              <div className="flex items-center justify-between border-b border-neutral-200 py-3">
                <span className="text-neutral-500">Payment method</span>
                <span className="font-medium text-neutral-800">{completedOrder.payment_method}</span>
              </div>
              <div className="flex items-center justify-between pt-3">
                <span className="font-semibold text-neutral-900">Order total (GHS)</span>
                <span className="text-lg font-bold text-neutral-950">{formatPrice(completedOrder.amount_ghs)}</span>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <a
                href={hrefTo('/account')}
                onClick={onClose}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-neutral-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
              >
                View in My Account
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-neutral-300 px-6 py-3 text-sm font-semibold text-neutral-800 transition-colors hover:border-neutral-900"
              >
                Continue shopping
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-800">Ghana Cedis Checkout (GHS)</p>
            <h2 id="checkout-modal-title" className="mt-2 pr-8 text-2xl font-semibold tracking-tight text-neutral-950">
              {product.name}
            </h2>
            {product.creatorName && (
              <p className="mt-1 text-xs font-medium text-neutral-500">By {product.creatorName}</p>
            )}

            <div className="mt-5 flex items-center gap-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
              <img
                src={product.image}
                alt=""
                className="h-16 w-20 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary-800">{product.category}</span>
                <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-neutral-600">{product.summary}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-neutral-500">Total</p>
                <p className="text-xl font-bold tracking-tight text-neutral-950">{formatPrice(product.price)}</p>
              </div>
            </div>

            {product.deliverables && product.deliverables.length > 0 && (
              <div className="mt-4 rounded-2xl border border-neutral-100 bg-white px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Included deliverables</p>
                <ul className="mt-2 space-y-1 text-xs text-neutral-700">
                  {product.deliverables.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-primary-700" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {loading ? (
              <div className="py-10 text-center text-sm text-neutral-500">Checking account session…</div>
            ) : !user ? (
              <div className="mt-6 rounded-2xl border border-primary-200 bg-primary-50/70 p-6 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-neutral-950 text-primary-400">
                  <Lock className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-neutral-950">Sign up or sign in to buy in GH₵</h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-700">
                  Create a free Game Reserve Hub account so your order, licence, and Ghana Cedis receipt are saved to your dashboard.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <a
                    href={hrefTo('/signup')}
                    onClick={onClose}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-neutral-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
                  >
                    Create free account
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href={hrefTo('/login')}
                    onClick={onClose}
                    className="inline-flex items-center justify-center rounded-full border border-neutral-300 bg-white px-6 py-3 text-sm font-semibold text-neutral-900 transition-colors hover:border-neutral-900"
                  >
                    Sign in
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmPurchase} className="mt-6 space-y-5">
                <div className="rounded-xl bg-neutral-100 px-4 py-2.5 text-xs text-neutral-700">
                  Buying as <span className="font-semibold text-neutral-950">{user.email}</span>
                </div>

                {paymentError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{paymentError}</p>}
                <fieldset>
                  <legend className="text-xs font-semibold uppercase tracking-wider text-neutral-700">
                    Choose payment method (GHS)
                  </legend>
                  <div className="mt-2.5 space-y-2">
                    {PAYMENT_OPTIONS.map((option) => {
                      const active = paymentMethod === option.value;
                      return (
                        <label
                          key={option.value}
                          className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors ${
                            active
                              ? 'border-primary-500 bg-primary-50/70 ring-2 ring-primary-200'
                              : 'border-neutral-200 hover:border-neutral-400'
                          }`}
                        >
                          <input
                            type="radio"
                            name="payment-method"
                            value={option.value}
                            checked={active}
                            onChange={() => setPaymentMethod(option.value)}
                            className="sr-only"
                          />
                          <option.icon className="h-4 w-4 shrink-0 text-primary-700" aria-hidden="true" />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-neutral-950">{option.label}</p>
                            <p className="text-xs text-neutral-600">{option.hint}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-wider text-neutral-700">
                    Delivery / project note (optional)
                  </span>
                  <input
                    type="text"
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="e.g. Artist name for licence or preferred delivery contact"
                    className="mt-2 w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-500 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                  />
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary-500 px-6 py-3.5 text-base font-semibold text-neutral-950 transition-all hover:bg-primary-400 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Processing order…
                    </>
                  ) : (
                    <>
                      Continue to secure payment · {formatPrice(product.price)}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
