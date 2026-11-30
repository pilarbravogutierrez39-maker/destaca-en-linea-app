import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSelector from './LanguageSelector';
import { BRAND_LOGO } from '@/lib/brand';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const menuToggle = useRef(null);
  const { scrollY } = useScroll();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const backgroundColor = useTransform(
    scrollY,
    [0, 100],
    ['#071827', '#071827']
  );
  const backdropBlur = useTransform(scrollY, [0, 100], ['none', 'none']);

  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        menuToggle.current?.focus();
      }
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [isOpen]);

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
      className="brand-nav brand-dark"
      data-testid="navbar"
    >
      <div className="brand-nav-inner">
        <div className="brand-nav-row">
          <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center shrink-0" data-testid="nav-home-link">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center space-x-2"
            >
              <img
                src={BRAND_LOGO}
                alt="Destaca en Línea"
                className="brand-logo"
                width="154" height="60"
                data-testid="logo"
              />
            </motion.div>
          </Link>

          <div className="hidden xl:flex items-center gap-5">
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
              className="brand-button"
              data-testid="nav-portal-btn"
            >
              {t('nav.clientArea', 'Área de Clientes')}
            </button>
          </div>

          <button
            ref={menuToggle}
            onClick={() => setIsOpen(!isOpen)}
            className="xl:hidden p-3 rounded-lg hover:bg-white/5 transition-colors text-white"
            aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={isOpen}
            aria-controls="main-mobile-menu"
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
          className="brand-mobile-menu xl:hidden brand-dark"
          id="main-mobile-menu"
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
              className="brand-button w-full"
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