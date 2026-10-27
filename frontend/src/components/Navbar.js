import { useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSelector from './LanguageSelector';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { scrollY } = useScroll();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const backgroundColor = useTransform(
    scrollY,
    [0, 100],
    ['rgba(2, 6, 23, 0)', 'rgba(2, 6, 23, 0.95)']
  );
  const backdropBlur = useTransform(scrollY, [0, 100], ['blur(0px)', 'blur(12px)']);

  const scrollToSection = (sectionId) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 300);
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
    setIsOpen(false);
  };

  return (
    <motion.nav
      style={{ backgroundColor, backdropFilter: backdropBlur }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-white/5"
      data-testid="navbar"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex items-center justify-between h-24">
          <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center space-x-2"
            >
              <img
                src="https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/q28vbdrh_logo_blanco_2000x800.png"
                alt="Destaca en Línea"
                className="h-20 w-auto"
                data-testid="logo"
              />
            </motion.div>
          </Link>

          <div className="hidden xl:flex items-center space-x-6 2xl:space-x-8">
            <button
              onClick={() => scrollToSection('servicios')}
              className="text-white hover:text-violet-400 transition-colors duration-300 font-medium"
              data-testid="nav-servicios-btn"
            >
              {t('nav.services')}
            </button>
            <button
              onClick={() => scrollToSection('casos-exito')}
              className="text-white hover:text-violet-400 transition-colors duration-300 font-medium"
              data-testid="nav-casos-btn"
            >
              {t('nav.cases')}
            </button>
            <button
              onClick={() => scrollToSection('proceso')}
              className="text-white hover:text-violet-400 transition-colors duration-300 font-medium"
              data-testid="nav-proceso-btn"
            >
              {t('nav.process')}
            </button>
            <button
              onClick={() => scrollToSection('faq')}
              className="text-white hover:text-violet-400 transition-colors duration-300 font-medium"
              data-testid="nav-faq-btn"
            >
              {t('nav.faq')}
            </button>
            <Link
              to="/blog"
              className="text-white hover:text-violet-400 transition-colors duration-300 font-medium"
              data-testid="nav-blog-btn"
            >
              {t('nav.blog')}
            </Link>
            <button
              onClick={() => scrollToSection('contacto')}
              className="text-white hover:text-violet-400 transition-colors duration-300 font-medium"
              data-testid="nav-contacto-btn"
            >
              {t('nav.contact')}
            </button>
            <LanguageSelector />
            <button
              onClick={() => navigate('/portal/login')}
              className="h-12 px-8 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white font-medium transition-all duration-300 shadow-[0_0_20px_-5px_rgba(124,58,237,0.5)] hover:shadow-[0_0_30px_-5px_rgba(124,58,237,0.6)] hover:-translate-y-1"
              data-testid="nav-portal-btn"
            >
              {t('nav.clientArea', 'Área de Clientes')}
            </button>
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="xl:hidden p-2 rounded-lg hover:bg-white/5 transition-colors text-white"
            data-testid="mobile-menu-toggle"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="xl:hidden bg-slate-950/95 backdrop-blur-xl border-t border-white/10 max-h-[calc(100dvh-6rem)] overflow-y-auto"
          data-testid="mobile-menu"
        >
          <div className="px-6 py-4 space-y-3">
            <button
              onClick={() => scrollToSection('servicios')}
              className="block w-full text-left px-4 py-3 text-white hover:text-violet-400 hover:bg-white/5 rounded-lg transition-colors"
              data-testid="mobile-nav-servicios-btn"
            >
              {t('nav.services')}
            </button>
            <button
              onClick={() => scrollToSection('casos-exito')}
              className="block w-full text-left px-4 py-3 text-white hover:text-violet-400 hover:bg-white/5 rounded-lg transition-colors"
              data-testid="mobile-nav-casos-btn"
            >
              {t('nav.cases')}
            </button>
            <button
              onClick={() => scrollToSection('proceso')}
              className="block w-full text-left px-4 py-3 text-white hover:text-violet-400 hover:bg-white/5 rounded-lg transition-colors"
              data-testid="mobile-nav-proceso-btn"
            >
              {t('nav.process')}
            </button>
            <button
              onClick={() => scrollToSection('faq')}
              className="block w-full text-left px-4 py-3 text-white hover:text-violet-400 hover:bg-white/5 rounded-lg transition-colors"
              data-testid="mobile-nav-faq-btn"
            >
              {t('nav.faq')}
            </button>
            <Link
              to="/blog"
              onClick={() => setIsOpen(false)}
              className="block w-full text-left px-4 py-3 text-white hover:text-violet-400 hover:bg-white/5 rounded-lg transition-colors"
              data-testid="mobile-nav-blog-btn"
            >
              {t('nav.blog')}
            </Link>
            <button
              onClick={() => scrollToSection('contacto')}
              className="block w-full text-left px-4 py-3 text-white hover:text-violet-400 hover:bg-white/5 rounded-lg transition-colors"
              data-testid="mobile-nav-contacto-btn"
            >
              {t('nav.contact')}
            </button>
            <div className="px-4 py-3">
              <LanguageSelector />
            </div>
            <button
              onClick={() => { setIsOpen(false); navigate('/portal/login'); }}
              className="block w-full px-4 py-3 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-medium text-center"
              data-testid="mobile-nav-portal-btn"
            >
              {t('nav.clientArea', 'Área de Clientes')}
            </button>
          </div>
        </motion.div>
      )}
    </motion.nav>
  );
};

export default Navbar;