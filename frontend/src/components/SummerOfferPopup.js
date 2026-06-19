import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Gift, Instagram, FileText, Clock, Sparkles, Zap, Camera } from 'lucide-react';

const SummerOfferPopup = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const location = useLocation();

  // Calculate time until end of June 2026
  useEffect(() => {
    const calculateTimeLeft = () => {
      const endOfJune = new Date('2026-06-30T23:59:59');
      const now = new Date();
      const difference = endOfJune - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, []);

  // Show popup EVERY TIME user opens the main page
  useEffect(() => {
    // Only show on homepage
    if (location.pathname !== '/') return;

    const cookieConsent = localStorage.getItem('cookieConsent');
    
    if (cookieConsent) {
      // If cookies already accepted, show popup after 1.5 seconds
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 1500);
      return () => clearTimeout(timer);
    } else {
      // Wait for cookie consent, then show popup
      const checkConsent = setInterval(() => {
        if (localStorage.getItem('cookieConsent')) {
          clearInterval(checkConsent);
          setTimeout(() => {
            setIsOpen(true);
          }, 1000);
        }
      }, 500);
      return () => clearInterval(checkConsent);
    }
  }, [location.pathname]);

  const handleAccessOffer = () => {
    setIsOpen(false);
    // Scroll to contact form
    const contactSection = document.getElementById('contacto');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const TimeBlock = ({ value, label }) => (
    <div className="flex flex-col items-center">
      <div className="relative">
        <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/30">
          <span className="text-lg sm:text-xl md:text-2xl font-bold text-white">{String(value).padStart(2, '0')}</span>
        </div>
        <div className="absolute -inset-1 bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-lg sm:rounded-xl blur opacity-30 -z-10"></div>
      </div>
      <span className="text-[10px] sm:text-xs text-slate-400 mt-1 sm:mt-2 uppercase tracking-wider">{label}</span>
    </div>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[10000] flex items-center justify-center p-2 sm:p-4"
          onClick={() => setIsOpen(false)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
          
          {/* Popup - Responsive container */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[95vw] sm:max-w-lg md:max-w-xl lg:max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            {/* Glow effects - hidden on small screens for performance */}
            <div className="hidden sm:block absolute -inset-4 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-400 rounded-3xl blur-2xl opacity-30 animate-pulse" />
            <div className="hidden sm:block absolute -inset-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-2xl blur opacity-40" />
            
            {/* Main content */}
            <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-xl sm:rounded-2xl border border-violet-500/30 overflow-hidden">
              {/* Decorative elements - smaller on mobile */}
              <div className="absolute top-0 left-0 w-20 sm:w-40 h-20 sm:h-40 bg-violet-500/20 rounded-full blur-2xl sm:blur-3xl" />
              <div className="absolute bottom-0 right-0 w-20 sm:w-40 h-20 sm:h-40 bg-fuchsia-500/20 rounded-full blur-2xl sm:blur-3xl" />
              
              {/* Close button */}
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-2 right-2 sm:top-4 sm:right-4 z-10 w-7 h-7 sm:w-8 sm:h-8 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors"
                data-testid="close-popup-btn"
              >
                <X size={16} className="text-white" />
              </button>

              {/* Header badge */}
              <div className="relative pt-4 sm:pt-6 pb-1 sm:pb-2 text-center px-2">
                <motion.div
                  animate={{ rotate: [0, 3, -3, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="inline-flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full text-xs sm:text-sm font-bold text-white shadow-lg shadow-amber-500/30"
                >
                  <Sparkles size={12} className="sm:w-4 sm:h-4" />
                  <span className="whitespace-nowrap">OFERTA EXCLUSIVA DE VERANO</span>
                  <Sparkles size={12} className="sm:w-4 sm:h-4" />
                </motion.div>
              </div>

              {/* Content */}
              <div className="relative px-4 sm:px-6 md:px-10 py-4 sm:py-6 text-center">
                {/* Main title */}
                <h2 className="text-xl sm:text-2xl md:text-4xl font-bold text-white mb-1 sm:mb-2">
                  <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                    WEB GRATIS
                  </span>
                </h2>
                <h3 className="text-base sm:text-lg md:text-xl text-slate-300 mb-3 sm:mb-4">
                  para tu negocio
                </h3>

                {/* Gift icon animated - smaller on mobile */}
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="flex justify-center mb-3 sm:mb-4"
                >
                  <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-2xl shadow-violet-500/40">
                    <Gift size={28} className="text-white sm:w-8 sm:h-8 md:w-10 md:h-10" />
                  </div>
                </motion.div>

                {/* Description - shorter on mobile */}
                <p className="text-slate-300 mb-4 sm:mb-6 text-xs sm:text-sm md:text-base leading-relaxed max-w-lg mx-auto px-2">
                  Desarrollamos un <span className="text-violet-400 font-semibold">prototipo de web a medida</span> con 
                  tecnología moderna para posicionamiento en Google y mayor conversión.
                </p>

                {/* Steps - Stack on mobile, row on larger screens */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 mb-4 sm:mb-6">
                  <div className="flex items-center gap-2 sm:gap-3 bg-white/5 rounded-lg sm:rounded-xl p-2 sm:p-3 border border-white/10">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-violet-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FileText size={16} className="text-violet-400 sm:w-5 sm:h-5" />
                    </div>
                    <div className="text-left flex-1">
                      <p className="text-[10px] sm:text-xs text-slate-400">Paso 1</p>
                      <p className="text-xs sm:text-sm text-white font-medium">Rellena el formulario</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3 bg-white/5 rounded-lg sm:rounded-xl p-2 sm:p-3 border border-white/10">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-fuchsia-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Instagram size={16} className="text-fuchsia-400 sm:w-5 sm:h-5" />
                    </div>
                    <div className="text-left flex-1">
                      <p className="text-[10px] sm:text-xs text-slate-400">Paso 2</p>
                      <p className="text-xs sm:text-sm text-white font-medium">Síguenos en Instagram</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3 bg-white/5 rounded-lg sm:rounded-xl p-2 sm:p-3 border border-white/10">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Camera size={16} className="text-cyan-400 sm:w-5 sm:h-5" />
                    </div>
                    <div className="text-left flex-1">
                      <p className="text-[10px] sm:text-xs text-slate-400">Paso 3</p>
                      <p className="text-xs sm:text-sm text-white font-medium">Envía captura a nuestro Instagram</p>
                    </div>
                  </div>
                </div>

                {/* Countdown */}
                <div className="mb-4 sm:mb-6">
                  <div className="flex items-center justify-center gap-1 sm:gap-2 mb-2 sm:mb-3">
                    <Clock size={14} className="text-amber-400 sm:w-4 sm:h-4" />
                    <span className="text-amber-400 font-semibold text-[10px] sm:text-xs md:text-sm uppercase tracking-wider">
                      Oferta válida solo hasta fin de Junio
                    </span>
                  </div>
                  <div className="flex justify-center gap-2 sm:gap-3 md:gap-4">
                    <TimeBlock value={timeLeft.days} label="Días" />
                    <TimeBlock value={timeLeft.hours} label="Horas" />
                    <TimeBlock value={timeLeft.minutes} label="Min" />
                    <TimeBlock value={timeLeft.seconds} label="Seg" />
                  </div>
                </div>

                {/* CTA Button */}
                <motion.button
                  onClick={handleAccessOffer}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative group w-full px-4 sm:px-10 py-3 sm:py-4 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-violet-600 bg-[length:200%_100%] animate-gradient-x rounded-lg sm:rounded-xl font-bold text-white text-sm sm:text-base md:text-lg shadow-xl shadow-violet-500/30 hover:shadow-2xl hover:shadow-violet-500/40 transition-all"
                  data-testid="cta-web-gratis-btn"
                >
                  <span className="flex items-center justify-center gap-1 sm:gap-2">
                    <Zap size={16} className="sm:w-5 sm:h-5" />
                    ¡QUIERO MI WEB GRATIS!
                    <Zap size={16} className="sm:w-5 sm:h-5" />
                  </span>
                  <div className="absolute inset-0 bg-white/20 rounded-lg sm:rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.button>

                {/* Fine print */}
                <p className="mt-2 sm:mt-4 text-[10px] sm:text-xs text-slate-500">
                  *Promoción limitada. Sin compromiso. Te contactaremos en 24-48h.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SummerOfferPopup;
