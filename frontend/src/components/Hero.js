import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useRef } from 'react';

const Hero = () => {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);

  const scrollToContact = () => {
    document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-24"
      data-testid="hero-section"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-900/20 via-background to-background" />
      
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-violet-600/30 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-500/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-24 md:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            style={{ opacity }}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-violet-950/50 border border-violet-500/20 mb-6"
              data-testid="hero-badge"
            >
              <Sparkles size={16} className="text-violet-400" />
              <span className="text-sm text-violet-300">Agencia de Marketing Digital</span>
            </motion.div>

            <h1 className="font-outfit font-bold text-5xl md:text-7xl tracking-tight leading-none mb-6" data-testid="hero-title">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400">
                Acelera tu Crecimiento Digital
              </span>
            </h1>

            <p className="text-lg md:text-xl leading-relaxed text-slate-300 mb-8 max-w-xl" data-testid="hero-subtitle">
              Transformamos tu presencia online en resultados reales. Email marketing, Google Ads, desarrollo web con IA y automatización para hacer crecer tu negocio.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={scrollToContact}
                className="group h-14 px-8 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white font-medium transition-all duration-300 shadow-[0_0_30px_-5px_rgba(124,58,237,0.6)] hover:shadow-[0_0_40px_-5px_rgba(124,58,237,0.8)] hover:-translate-y-1 flex items-center justify-center space-x-2"
                data-testid="hero-cta-primary"
              >
                <span>Agendar Llamada</span>
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <a
                href="https://wa.me/34611436663?text=Hola,%20me%20gustaría%20saber%20más%20sobre%20sus%20servicios"
                target="_blank"
                rel="noopener noreferrer"
                className="h-14 px-8 rounded-full bg-slate-800/50 hover:bg-slate-800 text-white border border-white/10 hover:border-violet-500/50 transition-all duration-300 backdrop-blur-sm flex items-center justify-center"
                data-testid="hero-cta-whatsapp"
              >
                WhatsApp Ahora
              </a>
            </div>
          </motion.div>

          <motion.div
            style={{ y, scale }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="relative hidden lg:flex justify-center items-center"
            data-testid="hero-mockup-container"
          >
            <div className="flex gap-6 items-center justify-center">
              <motion.figure
                initial={{ rotate: -8 }}
                whileHover={{ scale: 1.06, rotate: -8, y: -4, filter: 'saturate(1.05)' }}
                transition={{ duration: 0.24 }}
                className="relative w-[203px] h-[424px] rounded-2xl overflow-hidden cursor-pointer shadow-2xl"
                style={{ transformOrigin: 'center', zIndex: 1 }}
              >
                <img
                  src="https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/1-YBgjQr64eJFLqWok.png"
                  alt="Bebida roja en vaso con tapa"
                  className="w-full h-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </motion.figure>

              <motion.figure
                initial={{ rotate: 0 }}
                whileHover={{ scale: 1.06, rotate: 0, y: -4, filter: 'saturate(1.05)' }}
                transition={{ duration: 0.24 }}
                className="relative w-[203px] h-[424px] rounded-2xl overflow-hidden cursor-pointer shadow-2xl"
                style={{ transformOrigin: 'center', zIndex: 2 }}
              >
                <img
                  src="https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/2-Yle4avJyLpsVp7rG.png"
                  alt="Persona mostrando bebida"
                  className="w-full h-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </motion.figure>

              <motion.figure
                initial={{ rotate: 8 }}
                whileHover={{ scale: 1.06, rotate: 8, y: -4, filter: 'saturate(1.05)' }}
                transition={{ duration: 0.24 }}
                className="relative w-[203px] h-[424px] rounded-2xl overflow-hidden cursor-pointer shadow-2xl"
                style={{ transformOrigin: 'center', zIndex: 1 }}
              >
                <img
                  src="https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/3-A85Mvwx420UDKzD9.png"
                  alt="Preparación de smoothie en cocina"
                  className="w-full h-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </motion.figure>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;