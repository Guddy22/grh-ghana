import { useEffect, type ReactNode } from 'react';
import SiteLayout from '@/components/layout/SiteLayout';
import { PageHero } from '@/components/ui/PageSections';
import { AuthProvider } from '@/lib/auth';
import { DIRECTORIES } from '@/data/site';
import { hrefTo, useRoute } from '@/lib/router';
import AboutPage from '@/pages/AboutPage';
import AccountPage from '@/pages/AccountPage';
import AdminPage from '@/pages/AdminPage';
import ContactPage from '@/pages/ContactPage';
import DirectoryPage from '@/pages/DirectoryPage';
import HomePage from '@/pages/HomePage';
import LoginPage from '@/pages/LoginPage';
import NewsPage from '@/pages/NewsPage';
import ShopPage from '@/pages/ShopPage';
import SignupPage from '@/pages/SignupPage';
import OnboardingPage from '@/pages/OnboardingPage';
import OnboardingAdminPage from '@/pages/OnboardingAdminPage';

function NotFoundPage() {
  return (
    <>
      <PageHero
        eyebrow="Page not found"
        title="This page has moved or never existed"
        description="Head back to the home page or explore the creative directories and shop."
      >
        <a
          href={hrefTo('/')}
          className="inline-flex items-center rounded-full bg-primary-500 px-6 py-3 font-sans font-semibold tracking-tight text-neutral-950 transition-colors hover:bg-primary-400"
        >
          Back to home
        </a>
      </PageHero>
      <section className="bg-white py-16 font-sans">
        <div className="mx-auto flex max-w-7xl flex-wrap gap-3 px-5 lg:px-8">
          {DIRECTORIES.map((dir) => (
            <a
              key={dir.slug}
              href={hrefTo(dir.path)}
              className="rounded-full border border-neutral-300 px-5 py-2 text-sm font-medium tracking-tight text-neutral-800 transition-colors hover:border-neutral-900"
            >
              {dir.eyebrow}
            </a>
          ))}
        </div>
      </section>
    </>
  );
}

export default function App() {
  const route = useRoute();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route.path]);

  const directory = DIRECTORIES.find((dir) => dir.path === route.path);

  let page: ReactNode;
  if (route.path === '/') page = <HomePage />;
  else if (route.path === '/about') page = <AboutPage />;
  else if (route.path === '/news') page = <NewsPage />;
  else if (route.path === '/shop') page = <ShopPage />;
  else if (route.path === '/contact') page = <ContactPage route={route} />;
  else if (route.path === '/login') page = <LoginPage />;
  else if (route.path === '/signup') page = <SignupPage />;
  else if (route.path === '/account') page = <AccountPage />;
  else if (route.path === '/admin') page = <AdminPage />;
  else if (route.path === '/onboarding') page = <OnboardingPage />;
  else if (route.path === '/admin/onboarding') page = <OnboardingAdminPage />;
  else if (directory) page = <DirectoryPage key={directory.slug} config={directory} />;
  else page = <NotFoundPage />;

  return (
    <AuthProvider>
      <SiteLayout currentPath={route.path}>{page}</SiteLayout>
    </AuthProvider>
  );
}
