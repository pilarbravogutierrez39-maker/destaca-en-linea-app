import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import LogoCarousel from '@/components/LogoCarousel';
import Services from '@/components/Services';
import CasosExito from '@/components/CasosExito';
import Proceso from '@/components/Proceso';
import FAQ from '@/components/FAQ';
import ContactForm from '@/components/ContactForm';
import ElfsightReviews from '@/components/ElfsightReviews';
import Footer from '@/components/Footer';
import ChatBot from '@/components/ChatBot';
import { useSeo } from '@/lib/seo';

const HomePage = () => {
  const location = useLocation();
  useSeo({
    title: 'Agencia de Marketing Digital en Madrid | Destaca en Línea',
    description: 'Agencia de marketing digital en Madrid. Expertos en SEO, Google Ads, Email Marketing y Desarrollo Web. Aumenta tus ventas con estrategias probadas. ¡Auditoría gratis!',
    path: '/',
  });

  useEffect(() => {
    // Handle hash navigation (e.g., /#contacto)
    if (location.hash) {
      const elementId = location.hash.replace('#', '');
      // Small delay to ensure the page is loaded
      setTimeout(() => {
        const element = document.getElementById(elementId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  }, [location]);

  return (
    <div className="brand-view" data-testid="home-page">
      <Navbar />
      <main>
        <Hero />
        <LogoCarousel />
        <Services />
        <CasosExito />
        <Proceso />
        <FAQ />
        <ContactForm />
        <ElfsightReviews />
      </main>
      <Footer />
      <ChatBot />
    </div>
  );
};

export default HomePage;