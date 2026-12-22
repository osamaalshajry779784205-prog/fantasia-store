import { lazy, Suspense } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';
import { useTranslation } from 'react-i18next';
import { DemoBanner } from './DemoBanner';
import { Header } from './Header';
import { Footer } from './Footer';
import { MobileBottomNav } from './MobileBottomNav';
import { PageSkeleton } from '../ui/Skeleton';
import { ToastContainer } from '../ui/ToastContainer';
import { useAssistantStore } from '../../store/assistantStore';

const AssistantWidget = lazy(() => import('../../features/assistant/AssistantWidget'));

export function AppLayout() {
  const { t } = useTranslation();
  const assistantOpen = useAssistantStore((s) => s.open);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <a href="#main-content" className="skip-link">
        {t('nav.skipToContent')}
      </a>
      <DemoBanner />
      <Header />
      <main id="main-content" tabIndex={-1} style={{ flex: 1 }}>
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <MobileBottomNav />
      {assistantOpen && (
        <Suspense fallback={null}>
          <AssistantWidget />
        </Suspense>
      )}
      <ToastContainer />
      <ScrollRestoration />
    </div>
  );
}
