import '@/App.css';
import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import ScrollToTop from '@/components/ScrollToTop';
import PageTracker from '@/components/PageTracker';
import CookieBanner, { CookieSettingsButton } from '@/components/CookieBanner';
import PromoPopup from '@/components/PromoPopup';
import HomePage from '@/pages/HomePage';
import EmailMarketingPage from '@/pages/EmailMarketingPage';
import ServiceDetailPage from '@/pages/ServiceDetailPage';
import PoliticaPrivacidadPage from '@/pages/PoliticaPrivacidadPage';
import TerminosCondicionesPage from '@/pages/TerminosCondicionesPage';
import BlogsPage from '@/pages/BlogsPage';
import BlogDetailPage from '@/pages/BlogDetailPage';
import AdminDashboard from '@/pages/AdminDashboard';
import { ClientAuthProvider } from '@/context/ClientAuthContext';
import PortalProtectedRoute from '@/components/portal/PortalProtectedRoute';
import ClientLoginPage from '@/pages/portal/ClientLoginPage';
import ClientRegisterPage from '@/pages/portal/ClientRegisterPage';
import ClientDashboardPage from '@/pages/portal/ClientDashboardPage';
import PaymentResultPage from '@/pages/portal/PaymentResultPage';
import GoogleAuthCallback from '@/components/portal/GoogleAuthCallback';
import { isPrerender } from '@/lib/seo';

const PublicOverlays = () => {
  const location = useLocation();
  const isPrivate = location.pathname.startsWith('/admin') || location.pathname.startsWith('/portal');
  useEffect(() => {
    if (isPrivate) document.querySelector('meta[name="robots"]')?.setAttribute('content', 'noindex, nofollow');
  }, [isPrivate]);
  if (isPrivate || isPrerender()) return null;
  return (
    <>
      <CookieBanner />
      <CookieSettingsButton />
      <PromoPopup />
    </>
  );
};

function AppRoutes() {
  const location = useLocation();
  // Google sign-in return ({redirect}#session_id=...) must be handled before any protected route runs
  if (location.hash?.includes('session_id=')) return <GoogleAuthCallback />;
  return (
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/servicios/email-marketing" element={<EmailMarketingPage />} />
            <Route path="/servicios/:slug" element={<ServiceDetailPage />} />
            <Route path="/politica-privacidad" element={<PoliticaPrivacidadPage />} />
            <Route path="/terminos-condiciones" element={<TerminosCondicionesPage />} />
            <Route path="/blog" element={<BlogsPage />} />
            <Route path="/blog/:slug" element={<BlogDetailPage />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/portal/login" element={<ClientLoginPage />} />
            <Route path="/portal/registro" element={<ClientRegisterPage />} />
            <Route
              path="/portal/dashboard"
              element={
                <PortalProtectedRoute>
                  <ClientDashboardPage />
                </PortalProtectedRoute>
              }
            />
            <Route
              path="/portal/pago/exito"
              element={
                <PortalProtectedRoute>
                  <PaymentResultPage status="success" />
                </PortalProtectedRoute>
              }
            />
            <Route path="/portal/pago/cancelado" element={<PaymentResultPage status="cancel" />} />
          </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ClientAuthProvider>
        <ScrollToTop />
        <PageTracker />
        <div className="App min-h-screen bg-background text-foreground">
          <AppRoutes />
          <Toaster richColors />
          <PublicOverlays />
        </div>
      </ClientAuthProvider>
    </BrowserRouter>
  );
}

export default App;
