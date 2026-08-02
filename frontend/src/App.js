import '@/App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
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

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <PageTracker />
      <div className="App min-h-screen bg-background text-foreground">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/servicios/email-marketing" element={<EmailMarketingPage />} />
          <Route path="/servicios/:slug" element={<ServiceDetailPage />} />
          <Route path="/politica-privacidad" element={<PoliticaPrivacidadPage />} />
          <Route path="/terminos-condiciones" element={<TerminosCondicionesPage />} />
          <Route path="/blog" element={<BlogsPage />} />
          <Route path="/blog/:slug" element={<BlogDetailPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
        <Toaster richColors />
        <CookieBanner />
        <CookieSettingsButton />
        <PromoPopup />
      </div>
    </BrowserRouter>
  );
}

export default App;
