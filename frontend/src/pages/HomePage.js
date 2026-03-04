import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import LogoCarousel from '@/components/LogoCarousel';
import GoogleReviews from '@/components/GoogleReviews';
import Services from '@/components/Services';
import CasosExito from '@/components/CasosExito';
import Proceso from '@/components/Proceso';
import FAQ from '@/components/FAQ';
import ContactForm from '@/components/ContactForm';
import Footer from '@/components/Footer';
import ChatBot from '@/components/ChatBot';

const HomePage = () => {
  return (
    <div>
      <Navbar />
      <main>
        <Hero />
        <LogoCarousel />
        <GoogleReviews />
        <Services />
        <CasosExito />
        <Proceso />
        <FAQ />
        <ContactForm />
      </main>
      <Footer />
      <ChatBot />
    </div>
  );
};

export default HomePage;