import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, Shield, BarChart3, Target, Settings, X, ChevronDown, ChevronUp } from 'lucide-react';

// Cookie categories with descriptions
const cookieCategories = [
  {
    id: 'necessary',
    name: 'Necesarias',
    icon: Shield,
    description: 'Cookies esenciales para el funcionamiento del sitio web. No se pueden desactivar.',
    examples: 'Sesión de usuario, preferencias de cookies, seguridad',
    required: true,
    defaultEnabled: true
  },
  {
    id: 'analytics',
    name: 'Analíticas',
    icon: BarChart3,
    description: 'Nos ayudan a entender cómo interactúas con el sitio para mejorarlo.',
    examples: 'Google Analytics, tiempo en página, páginas visitadas',
    required: false,
    defaultEnabled: false
  },
  {
    id: 'marketing',
    name: 'Marketing',
    icon: Target,
    description: 'Utilizadas para mostrarte anuncios relevantes y medir su efectividad.',
    examples: 'Google Ads, Facebook Pixel, remarketing',
    required: false,
    defaultEnabled: false
  }
];

// Cookie utility functions
const CookieUtils = {
  set: (name, value, days = 365) => {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${JSON.stringify(value)};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
  },
  get: (name) => {
    const nameEQ = `${name}=`;
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) {
        try {
          return JSON.parse(c.substring(nameEQ.length, c.length));
        } catch {
          return null;
        }
      }
    }
    return null;
  },
  remove: (name) => {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
  }
};

const CookieBanner = () => {
  const location = useLocation();
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [preferences, setPreferences] = useState({
    necessary: true,
    analytics: false,
    marketing: false
  });

  // Don't show cookie banner on admin pages
  const isAdminPage = location.pathname.startsWith('/admin');

  useEffect(() => {
    // Don't show on admin pages
    if (isAdminPage) {
      setIsVisible(false);
      return;
    }
    
    // Check if user has already made a choice
    const savedConsent = CookieUtils.get('cookie_consent');
    if (!savedConsent) {
      // Small delay for better UX
      const timer = setTimeout(() => setIsVisible(true), 1000);
      return () => clearTimeout(timer);
    } else {
      setPreferences(savedConsent);
    }
  }, [isAdminPage]);

  const handleAcceptAll = () => {
    const allAccepted = {
      necessary: true,
      analytics: true,
      marketing: true,
      timestamp: new Date().toISOString()
    };
    CookieUtils.set('cookie_consent', allAccepted);
    setPreferences(allAccepted);
    setIsVisible(false);
  };

  const handleRejectAll = () => {
    const onlyNecessary = {
      necessary: true,
      analytics: false,
      marketing: false,
      timestamp: new Date().toISOString()
    };
    CookieUtils.set('cookie_consent', onlyNecessary);
    setPreferences(onlyNecessary);
    setIsVisible(false);
  };

  const handleSavePreferences = () => {
    const savedPrefs = {
      ...preferences,
      timestamp: new Date().toISOString()
    };
    CookieUtils.set('cookie_consent', savedPrefs);
    setIsVisible(false);
  };

  const toggleCategory = (categoryId) => {
    if (categoryId === 'necessary') return; // Can't toggle necessary cookies
    setPreferences(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }));
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 100 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="brand-view brand-cookie fixed bottom-0 left-0 right-0 p-4 md:p-6 bg-transparent"
        data-testid="cookie-banner"
      >
        <div className="max-w-4xl mx-auto">
          <div className="brand-cookie-panel">
            {/* Header */}
            <div className="p-5 md:p-6 border-b border-white/5">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center flex-shrink-0">
                  <Cookie size={24} className="text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-white mb-1" data-testid="cookie-banner-title">
                    {t('cookies.title')}
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    {t('cookies.description')}
                  </p>
                </div>
              </div>
            </div>

            {/* Expandable Details */}
            <AnimatePresence>
              {showDetails && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="p-5 md:p-6 border-b border-white/5 space-y-4">
                    <h4 className="text-sm font-medium text-white mb-3">{t('cookies.configure')}</h4>
                    
                    {cookieCategories.map((category) => (
                      <div 
                        key={category.id}
                        className={`p-4 rounded-xl border transition-all ${
                          preferences[category.id] 
                            ? 'bg-violet-500/10 border-violet-500/30' 
                            : 'bg-white/5 border-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                              preferences[category.id] ? 'bg-violet-500/20' : 'bg-white/10'
                            }`}>
                              <category.icon size={16} className={preferences[category.id] ? 'text-violet-400' : 'text-slate-400'} />
                            </div>
                            <span className="text-white font-medium text-sm">{category.name}</span>
                            {category.required && (
                              <span className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">
                                Siempre activas
                              </span>
                            )}
                          </div>
                          
                          {/* Toggle Switch */}
                          <button
                            data-testid={`cookie-toggle-${category.id}`}
                            aria-label={category.name}
                            aria-pressed={preferences[category.id]}
                            onClick={() => toggleCategory(category.id)}
                            disabled={category.required}
                            className={`relative w-11 h-6 rounded-full transition-all ${
                              category.required 
                                ? 'bg-violet-600 cursor-not-allowed' 
                                : preferences[category.id] 
                                  ? 'bg-violet-600 cursor-pointer' 
                                  : 'bg-slate-600 cursor-pointer hover:bg-slate-500'
                            }`}
                          >
                            <motion.div
                              animate={{ x: preferences[category.id] ? 20 : 2 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                              className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-md"
                            />
                          </button>
                        </div>
                        
                        <p className="text-slate-400 text-xs mb-1">{category.description}</p>
                        <p className="text-slate-500 text-xs">
                          <span className="text-slate-400">Ejemplos:</span> {category.examples}
                        </p>
                      </div>
                    ))}
                    
                    {/* Legal Links */}
                    <div className="flex flex-wrap gap-3 pt-2">
                      <a href="/politica-privacidad" className="text-xs text-violet-400 hover:text-violet-300 transition-colors" data-testid="cookie-privacy-link">
                        {t('footer.privacy')}
                      </a>
                      <a href="/terminos-condiciones" className="text-xs text-violet-400 hover:text-violet-300 transition-colors" data-testid="cookie-terms-link">
                        {t('footer.terms')}
                      </a>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Actions */}
            <div className="p-5 md:p-6 bg-slate-950/50">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {/* Configure Button */}
                <button
                  data-testid="cookie-configure-button"
                  onClick={() => setShowDetails(!showDetails)}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white transition-all text-sm font-medium"
                >
                  <Settings size={16} />
                  <span>{t('cookies.configure')}</span>
                  {showDetails ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                
                <div className="flex-1" />
                
                {/* Main Action Buttons - Equal styling per GDPR requirements */}
                <div className="flex gap-3 w-full sm:w-auto">
                  {showDetails ? (
                    <button
                      data-testid="cookie-save-button"
                      onClick={handleSavePreferences}
                      className="brand-button flex-1 sm:flex-none"
                    >
                      {t('cookies.acceptSelected')}
                    </button>
                  ) : (
                    <>
                      <button
                        data-testid="cookie-reject-button"
                        onClick={handleRejectAll}
                        className="brand-cookie-choice flex-1 sm:flex-none px-6 py-2.5 font-medium transition-colors text-sm"
                      >
                        {t('cookies.reject')}
                      </button>
                      <button
                        data-testid="cookie-accept-button"
                        onClick={handleAcceptAll}
                        className="brand-cookie-choice flex-1 sm:flex-none px-6 py-2.5 font-medium transition-colors text-sm"
                      >
                        {t('cookies.acceptAll')}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

// Floating button to reopen cookie settings
export const CookieSettingsButton = () => {
  const location = useLocation();
  
  // Don't show on admin pages
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const openSettings = () => {
    // Remove consent to show banner again
    CookieUtils.remove('cookie_consent');
    window.location.reload();
  };

  return (
    <button
      onClick={openSettings}
      className="brand-dark fixed bottom-4 left-4 z-40 w-11 h-11 rounded-lg border border-white/10 flex items-center justify-center transition-colors"
      title="Configurar cookies"
      data-testid="cookie-settings-button"
    >
      <Cookie size={18} />
    </button>
  );
};

export default CookieBanner;
