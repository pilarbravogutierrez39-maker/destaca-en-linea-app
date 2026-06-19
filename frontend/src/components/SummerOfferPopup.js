import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Gift, Instagram, FileText, Clock, Sparkles, Zap, CheckCircle } from 'lucide-react';

const SummerOfferPopup = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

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

  // Show popup after 3 seconds, only once per session
  useEffect(() => {
    const hasSeenPopup = sessionStorage.getItem('summerOfferSeen');
    const cookieConsent = localStorage.getItem('cookieConsent');
    
    // Only show popup after user has dealt with cookies
    if (!hasSeenPopup && cookieConsent) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        sessionStorage.setItem('summerOfferSeen', 'true');
      }, 2000);
      return () => clearTimeout(timer);
    } else if (!hasSeenPopup && !cookieConsent) {
      // If no cookie consent yet, wait for it
      const checkConsent = setInterval(() => {
        if (localStorage.getItem('cookieConsent')) {
          clearInterval(checkConsent);
          setTimeout(() => {
            setIsOpen(true);
            sessionStorage.setItem('summerOfferSeen', 'true');
          }, 1500);
        }
      }, 1000);
      return () => clearInterval(checkConsent);
    }
  }, []);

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
        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/30">
          <span className="text-2xl sm:text-3xl font-bold text-white">{String(value).padStart(2, '0')}</span>
        </div>
        <div className="absolute -inset-1 bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-xl blur opacity-30 -z-10"></div>
      </div>
      <span className="text-xs sm:text-sm text-slate-400 mt-2 uppercase tracking-wider">{label}</span>
    </div>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4"
          onClick={() => setIsOpen(false)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
          
          {/* Popup */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl"
          >
            {/* Glow effects */}
            <div className="absolute -inset-4 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-400 rounded-3xl blur-2xl opacity-30 animate-pulse" />
            <div className="absolute -inset-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-2xl blur opacity-40" />
            
            {/* Main content */}
            <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl border border-violet-500/30 overflow-hidden">
              {/* Decorative elements */}
              <div className="absolute top-0 left-0 w-40 h-40 bg-violet-500/20 rounded-full blur-3xl" />
              <div className="absolute bottom-0 right-0 w-40 h-40 bg-fuchsia-500/20 rounded-full blur-3xl" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-cyan-500/10 rounded-full blur-3xl" />
              
              {/* Close button */}
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 z-10 w-8 h-8 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors"
              >
                <X size={18} className="text-white" />
              </button>

              {/* Header badge */}
              <div className="relative pt-6 pb-2 text-center">
                <motion.div
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full text-sm font-bold text-white shadow-lg shadow-amber-500/30"
                >
                  <Sparkles size={16} />
                  OFERTA EXCLUSIVA DE VERANO
                  <Sparkles size={16} />
                </motion.div>
              </div>

              {/* Content */}
              <div className="relative px-6 sm:px-10 py-6 text-center">
                {/* Main title */}
                <h2 className="text-2xl sm:text-4xl font-bold text-white mb-2">
                  <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                    WEB GRATIS
                  </span>
                </h2>
                <h3 className="text-lg sm:text-xl text-slate-300 mb-6">
                  para tu negocio
                </h3>

                {/* Gift icon animated */}
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="flex justify-center mb-6"
                >
                  <div className="w-20 h-20 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-2xl flex items-center justify-center shadow-2xl shadow-violet-500/40">
                    <Gift size={40} className="text-white" />
                  </div>
                </motion.div>

                {/* Description */}
                <p className="text-slate-300 mb-6 text-sm sm:text-base leading-relaxed max-w-lg mx-auto">
                  Desarrollamos un <span className="text-violet-400 font-semibold">prototipo de web a medida</span> con 
                  la tecnología más moderna para un rápido posicionamiento en Google y mayor conversión de clientes.
                </p>

                {/* Steps */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
                  <div className="flex items-center gap-3 bg-white/5 rounded-xl p-3 border border-white/10">
                    <div className="w-10 h-10 bg-violet-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FileText size={20} className="text-violet-400" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs text-slate-400">Paso 1</p>
                      <p className="text-sm text-white font-medium">Rellena el formulario</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-white/5 rounded-xl p-3 border border-white/10">
                    <div className="w-10 h-10 bg-fuchsia-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Instagram size={20} className="text-fuchsia-400" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs text-slate-400">Paso 2</p>
                      <p className="text-sm text-white font-medium">Síguenos en Instagram</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-white/5 rounded-xl p-3 border border-white/10">
                    <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <CheckCircle size={20} className="text-cyan-400" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs text-slate-400">Paso 3</p>
                      <p className="text-sm text-white font-medium">Envía captura</p>
                    </div>
                  </div>
                </div>

                {/* Countdown */}
                <div className="mb-8">
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Clock size={18} className="text-amber-400" />
                    <span className="text-amber-400 font-semibold text-sm uppercase tracking-wider">
                      Oferta válida solo hasta fin de Junio
                    </span>
                  </div>
                  <div className="flex justify-center gap-3 sm:gap-4">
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
                  className="relative group w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-violet-600 bg-[length:200%_100%] animate-gradient-x rounded-xl font-bold text-white text-lg shadow-xl shadow-violet-500/30 hover:shadow-2xl hover:shadow-violet-500/40 transition-all"
                >
                  <span className="flex items-center justify-center gap-2">
                    <Zap size={20} />
                    ¡QUIERO MI WEB GRATIS!
                    <Zap size={20} />
                  </span>
                  <div className="absolute inset-0 bg-white/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.button>

                {/* Fine print */}
                <p className="mt-4 text-xs text-slate-500">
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
