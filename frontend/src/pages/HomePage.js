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

const HomePage = () => {
  return (
    <div>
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