import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Gift, Instagram, FileText, Clock, Sparkles, Zap, Camera } from 'lucide-react';

const SummerOfferPopup = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const location = useLocation();
  const { t } = useTranslation();

  // Calculate time until end of current month (dynamic - rolls over each month)
  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      
      // Get the last day of the current month at 23:59:59
      const year = now.getFullYear();
      const month = now.getMonth();
      const lastDayOfMonth = new Date(year, month + 1, 0, 23, 59, 59);
      
      const difference = lastDayOfMonth - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      } else {
        // If we've passed the end of the month, reset to next month
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, []);

  // Show popup EVERY TIME user opens the main page
  useEffect(() => {
    if (location.pathname !== '/') {
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 1500);
    
    return () => clearTimeout(timer);
  }, [location.pathname]);

  const handleAccessOffer = () => {
    setIsOpen(false);
    const contactSection = document.getElementById('contacto');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const TimeBlock = ({ value, label }) => (
    <div className="flex flex-col items-center">
      <div className="w-11 h-11 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-lg flex items-center justify-center shadow-lg">
        <span className="text-base sm:text-xl lg:text-2xl font-bold text-white">{String(value).padStart(2, '0')}</span>
      </div>
      <span className="text-[9px] sm:text-[10px] lg:text-xs text-slate-400 mt-1 uppercase">{label}</span>
    </div>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[10000] flex items-center justify-center p-3 sm:p-4"
          onClick={() => setIsOpen(false)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
          
          {/* Popup Container */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[340px] sm:max-w-md md:max-w-lg lg:max-w-2xl xl:max-w-3xl"
          >
            {/* Glow effect - desktop only */}
            <div className="hidden lg:block absolute -inset-3 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-400 rounded-2xl blur-xl opacity-30" />
            
            {/* Main Card */}
            <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-xl sm:rounded-2xl border border-violet-500/30 overflow-hidden">
              
              {/* Close button */}
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-2 right-2 sm:top-3 sm:right-3 z-10 w-7 h-7 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors"
                data-testid="close-popup-btn"
              >
                <X size={14} className="text-white" />
              </button>

              {/* Content */}
              <div className="px-4 sm:px-6 lg:px-10 py-4 sm:py-5 lg:py-6 text-center">
                
                {/* Badge */}
                <motion.div
                  animate={{ scale: [1, 1.02, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full text-[10px] sm:text-xs font-bold text-white mb-3 sm:mb-4"
                >
                  <Sparkles size={10} className="sm:w-3 sm:h-3" />
                  {t('summerOffer.badge')}
                  <Sparkles size={10} className="sm:w-3 sm:h-3" />
                </motion.div>

                {/* Title */}
                <h2 className="text-xl sm:text-2xl lg:text-4xl font-bold mb-0.5 sm:mb-1">
                  <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                    {t('summerOffer.title')}
                  </span>
                </h2>
                <p className="text-sm sm:text-base lg:text-lg text-slate-300 mb-2 sm:mb-3">{t('summerOffer.subtitle')}</p>

                {/* Gift Icon */}
                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="flex justify-center mb-2 sm:mb-3"
                >
                  <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-xl flex items-center justify-center shadow-xl">
                    <Gift size={24} className="text-white sm:w-7 sm:h-7 lg:w-8 lg:h-8" />
                  </div>
                </motion.div>

                {/* Description - Hidden on very small screens */}
                <p className="hidden sm:block text-slate-300 text-xs sm:text-sm lg:text-base mb-3 lg:mb-4 max-w-md mx-auto">
                  {t('summerOffer.description')}
                </p>

                {/* Steps - Horizontal on all screens */}
                <div className="flex justify-center gap-2 sm:gap-3 lg:gap-4 mb-3 sm:mb-4">
                  <div className="flex flex-col items-center gap-1 px-2 py-1.5 sm:px-3 sm:py-2 bg-white/5 rounded-lg border border-white/10 flex-1 max-w-[100px] sm:max-w-[120px] lg:max-w-[150px]">
                    <FileText size={16} className="text-violet-400 sm:w-5 sm:h-5" />
                    <span className="text-[9px] sm:text-[10px] lg:text-xs text-white font-medium text-center leading-tight">{t('summerOffer.step1')}</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 px-2 py-1.5 sm:px-3 sm:py-2 bg-white/5 rounded-lg border border-white/10 flex-1 max-w-[100px] sm:max-w-[120px] lg:max-w-[150px]">
                    <Instagram size={16} className="text-fuchsia-400 sm:w-5 sm:h-5" />
                    <span className="text-[9px] sm:text-[10px] lg:text-xs text-white font-medium text-center leading-tight">{t('summerOffer.step2')}</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 px-2 py-1.5 sm:px-3 sm:py-2 bg-white/5 rounded-lg border border-white/10 flex-1 max-w-[100px] sm:max-w-[120px] lg:max-w-[150px]">
                    <Camera size={16} className="text-cyan-400 sm:w-5 sm:h-5" />
                    <span className="text-[9px] sm:text-[10px] lg:text-xs text-white font-medium text-center leading-tight">{t('summerOffer.step3')}</span>
                  </div>
                </div>

                {/* Countdown */}
                <div className="mb-3 sm:mb-4">
                  <div className="flex items-center justify-center gap-1 mb-2">
                    <Clock size={12} className="text-amber-400 sm:w-3.5 sm:h-3.5" />
                    <span className="text-amber-400 font-semibold text-[9px] sm:text-[10px] lg:text-xs uppercase">
                      {t('summerOffer.countdown')}
                    </span>
                  </div>
                  <div className="flex justify-center gap-2 sm:gap-3">
                    <TimeBlock value={timeLeft.days} label={t('common.loading').includes('Loading') ? 'Days' : 'Días'} />
                    <TimeBlock value={timeLeft.hours} label={t('common.loading').includes('Loading') ? 'Hours' : 'Horas'} />
                    <TimeBlock value={timeLeft.minutes} label="Min" />
                    <TimeBlock value={timeLeft.seconds} label="Seg" />
                  </div>
                </div>

                {/* CTA Button */}
                <motion.button
                  onClick={handleAccessOffer}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-2.5 sm:py-3 lg:py-4 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-violet-600 bg-[length:200%_100%] animate-gradient-x rounded-lg sm:rounded-xl font-bold text-white text-sm sm:text-base lg:text-lg shadow-xl shadow-violet-500/30 transition-all"
                  data-testid="cta-web-gratis-btn"
                >
                  <span className="flex items-center justify-center gap-1.5">
                    <Zap size={14} className="sm:w-4 sm:h-4 lg:w-5 lg:h-5" />
                    {t('summerOffer.cta')}
                    <Zap size={14} className="sm:w-4 sm:h-4 lg:w-5 lg:h-5" />
                  </span>
                </motion.button>

                {/* Fine print */}
                <p className="mt-2 text-[8px] sm:text-[9px] lg:text-xs text-slate-500">
                  {t('summerOffer.finePrint')}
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
