import { useEffect, useMemo, useState } from 'react';
import { ClipboardCheck, PackageCheck, Send } from 'lucide-react';
import CheckoutModal from '@/components/shop/CheckoutModal';
import ProductCard from '@/components/shop/ProductCard';
import { PageHero, SectionHeading } from '@/components/ui/PageSections';
import { PRODUCT_CATEGORIES, PRODUCTS, type Product } from '@/data/site';
import { fetchProducts } from '@/lib/store';

type CategoryFilter = (typeof PRODUCT_CATEGORIES)[number];

const STEPS = [
  {
    icon: Send,
    title: 'Sign up and select an item',
    description: 'Create a free account and choose any beat, artwork, merchandise or artist package priced in GH₵.',
  },
  {
    icon: ClipboardCheck,
    title: 'Confirm in Ghana Cedis',
    description: 'Review your deliverables and complete your order using Mobile Money, card or bank transfer.',
  },
  {
    icon: PackageCheck,
    title: 'Receive your work',
    description: 'Track your confirmed order in your account dashboard while the creator delivers your files.',
  },
];

export default function ShopPage() {
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    let active = true;
    fetchProducts().then((items) => {
      if (active) setProducts(items);
    });
    return () => {
      active = false;
    };
  }, []);

  const visibleProducts = useMemo(
    () => (category === 'All' ? products : products.filter((product) => product.category === category)),
    [category, products],
  );

  return (
    <>
      <PageHero
        eyebrow="Shop · Priced in Ghana Cedis (GH₵)"
        title="Buy beats, merchandise, artwork and artist packages"
        description="Original work from the Game Reserve community. Sign up to purchase directly in Ghana Cedis or send a custom enquiry."
        image="/images/IMG_3772.jpg"
        imageAlt="Creatives packing original merchandise, vinyl records and CDs"
      />

      <section className="bg-neutral-50 py-20 font-sans lg:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading eyebrow="Catalogue" title="Browse by category" />
            <div role="tablist" aria-label="Filter products" className="flex flex-wrap gap-2">
              {PRODUCT_CATEGORIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={category === item}
                  onClick={() => setCategory(item)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    category === item
                      ? 'bg-neutral-900 text-white'
                      : 'bg-white text-neutral-700 ring-1 ring-neutral-200 hover:ring-neutral-900'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} onBuy={setSelectedProduct} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-20 font-sans lg:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading eyebrow="How ordering works" title="From sign up to delivery in three steps" />
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="rounded-2xl border border-neutral-200 p-8">
                <div className="flex items-center justify-between">
                  <step.icon className="h-6 w-6 text-primary-700" aria-hidden="true" />
                  <span className="text-3xl font-semibold text-neutral-300">0{index + 1}</span>
                </div>
                <h3 className="mt-6 text-xl font-semibold tracking-tight text-neutral-950">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {selectedProduct && (
        <CheckoutModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </>
  );
}