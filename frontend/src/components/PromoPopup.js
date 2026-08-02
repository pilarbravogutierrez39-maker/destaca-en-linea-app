import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, Sparkles, Zap, Ticket } from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const resolveImg = (url) => (url && url.startsWith('/') ? `${API_URL}${url}` : url);

const TimeBlock = ({ value, label }) => (
  <div className="flex flex-col items-center">
    <div className="w-11 h-11 sm:w-14 sm:h-14 bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-lg flex items-center justify-center shadow-lg">
      <span className="text-base sm:text-xl font-bold text-white">{String(value).padStart(2, '0')}</span>
    </div>
    <span className="text-[9px] sm:text-[10px] text-slate-400 mt-1 uppercase">{label}</span>
  </div>
);

const PromoPopup = () => {
  const [promo, setPromo] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const location = useLocation();

  useEffect(() => {
    fetch(`${API_URL}/api/promotions/active`)
      .then((r) => r.json())
      .then((data) => setPromo(data.promotion))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!promo || location.pathname !== '/') {
      setIsOpen(false);
      return;
    }
    if (sessionStorage.getItem(`promo_seen_${promo.id}`)) return;
    const timer = setTimeout(() => setIsOpen(true), 1500);
    return () => clearTimeout(timer);
  }, [promo, location.pathname]);

  useEffect(() => {
    if (!promo || !promo.show_countdown || !promo.end_date) {
      setTimeLeft(null);
      return;
    }
    const tick = () => {
      const diff = new Date(promo.end_date) - new Date();
      if (diff > 0) {
        setTimeLeft({
          days: Math.floor(diff / 86400000),
          hours: Math.floor((diff / 3600000) % 24),
          minutes: Math.floor((diff / 60000) % 60),
          seconds: Math.floor((diff / 1000) % 60),
        });
      } else {
        setTimeLeft(null);
        setIsOpen(false);
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [promo]);

  const close = () => {
    setIsOpen(false);
    if (promo) sessionStorage.setItem(`promo_seen_${promo.id}`, '1');
  };

  const handleCta = () => {
    close();
    const link = promo.cta_link || '#contacto';
    if (link.startsWith('#')) {
      const el = document.getElementById(link.slice(1));
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.open(link, '_blank', 'noopener');
    }
  };

  const copyCoupon = () => {
    navigator.clipboard.writeText(promo.coupon_code).then(() => toast.success('Cupón copiado'));
  };

  if (!promo) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[10000] flex items-center justify-center p-3 sm:p-4"
          onClick={close}
          data-testid="promo-popup"
        >
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[340px] sm:max-w-md md:max-w-lg lg:max-w-xl"
          >
            <div className="hidden lg:block absolute -inset-3 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-400 rounded-2xl blur-xl opacity-30" />
            <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-xl sm:rounded-2xl border border-violet-500/30 overflow-hidden">
              <button
                onClick={close}
                className="absolute top-2 right-2 sm:top-3 sm:right-3 z-10 w-7 h-7 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors"
                data-testid="promo-close-btn"
              >
                <X size={14} className="text-white" />
              </button>

              {promo.image_url && (
                <div className="w-full h-36 sm:h-44 overflow-hidden">
                  <img src={resolveImg(promo.image_url)} alt={promo.title} className="w-full h-full object-cover" />
                </div>
              )}

              <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 text-center">
                {promo.badge_text && (
                  <motion.div
                    animate={{ scale: [1, 1.02, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full text-[10px] sm:text-xs font-bold text-white mb-3"
                  >
                    <Sparkles size={10} />
                    {promo.badge_text}
                    <Sparkles size={10} />
                  </motion.div>
                )}

                <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-1" data-testid="promo-title">
                  <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                    {promo.title}
                  </span>
                </h2>

                {promo.description && (
                  <p className="text-slate-300 text-xs sm:text-sm mb-3 max-w-md mx-auto">{promo.description}</p>
                )}

                {promo.discount_text && (
                  <p className="text-amber-400 font-bold text-lg sm:text-xl mb-3">{promo.discount_text}</p>
                )}

                {promo.coupon_code && (
                  <button
                    onClick={copyCoupon}
                    className="inline-flex items-center gap-2 px-4 py-2 mb-3 bg-white/5 border border-dashed border-violet-400/50 rounded-lg text-violet-300 font-mono text-sm hover:bg-white/10 transition-colors"
                    title="Copiar cupón"
                    data-testid="promo-coupon-btn"
                  >
                    <Ticket size={14} />
                    {promo.coupon_code}
                  </button>
                )}

                {timeLeft && (
                  <div className="mb-4">
                    <div className="flex items-center justify-center gap-1 mb-2">
                      <Clock size={12} className="text-amber-400" />
                      <span className="text-amber-400 font-semibold text-[10px] uppercase">La oferta termina en</span>
                    </div>
                    <div className="flex justify-center gap-2 sm:gap-3">
                      <TimeBlock value={timeLeft.days} label="Días" />
                      <TimeBlock value={timeLeft.hours} label="Horas" />
                      <TimeBlock value={timeLeft.minutes} label="Min" />
                      <TimeBlock value={timeLeft.seconds} label="Seg" />
                    </div>
                  </div>
                )}

                <motion.button
                  onClick={handleCta}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-2.5 sm:py-3 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-violet-600 bg-[length:200%_100%] animate-gradient-x rounded-lg sm:rounded-xl font-bold text-white text-sm sm:text-base shadow-xl shadow-violet-500/30 transition-all"
                  data-testid="promo-cta-btn"
                >
                  <span className="flex items-center justify-center gap-1.5">
                    <Zap size={14} />
                    {promo.cta_text || 'Ver oferta'}
                    <Zap size={14} />
                  </span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PromoPopup;
