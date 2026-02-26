import '@/App.css';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Services from '@/components/Services';
import CasosExito from '@/components/CasosExito';
import Proceso from '@/components/Proceso';
import FAQ from '@/components/FAQ';
import ContactForm from '@/components/ContactForm';
import Footer from '@/components/Footer';

function App() {
  return (
    <BrowserRouter>
      <div className="App min-h-screen bg-background text-foreground">
        <Navbar />
        <main>
          <Hero />
          <Services />
          <CasosExito />
          <Proceso />
          <FAQ />
          <ContactForm />
        </main>
        <Footer />
        <Toaster position="top-right" richColors />
      </div>
    </BrowserRouter>
  );
}

export default App;