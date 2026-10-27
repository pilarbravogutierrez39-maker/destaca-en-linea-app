import { Mail, Phone, Instagram, Facebook } from 'lucide-react';
import { SiTiktok } from 'react-icons/si';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Footer = () => {
  const { t } = useTranslation();

  const handleLinkClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-950 border-t border-white/5" data-testid="footer">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-12">
          <div className="col-span-1 sm:col-span-2">
            <img
              src="https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/q28vbdrh_logo_blanco_2000x800.png"
              alt="Destaca en Línea"
              className="h-20 w-auto mb-6"
              data-testid="footer-logo"
            />
            <p className="text-slate-400 leading-relaxed mb-6 max-w-md">
              {t('footer.description')}
            </p>
            <div className="flex items-center space-x-4 mb-6">
              <a
                href="https://www.instagram.com/destacaenlinea_/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white hover:bg-gradient-to-r hover:from-violet-600 hover:to-fuchsia-600 flex items-center justify-center transition-all duration-300 hover:-translate-y-1"
                data-testid="footer-instagram-link"
              >
                <Instagram size={20} className="text-slate-900 hover:text-white" />
              </a>
              <a
                href="https://www.facebook.com/destacaenlinea"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white hover:bg-gradient-to-r hover:from-violet-600 hover:to-fuchsia-600 flex items-center justify-center transition-all duration-300 hover:-translate-y-1"
                data-testid="footer-facebook-link"
              >
                <Facebook size={20} className="text-slate-900 hover:text-white" />
              </a>
              <a
                href="https://www.tiktok.com/@destacaenlinea"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white hover:bg-gradient-to-r hover:from-violet-600 hover:to-fuchsia-600 flex items-center justify-center transition-all duration-300 hover:-translate-y-1"
                data-testid="footer-tiktok-link"
              >
                <SiTiktok size={18} className="text-slate-900 hover:text-white" />
              </a>
            </div>
            <div>
              <img
                src="https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/bshdujrn_Dise%C3%B1o%20sin%20t%C3%ADtulo%20%2839%29.png"
                alt="Google Partner"
                className="h-12 w-auto opacity-80 hover:opacity-100 transition-opacity"
                data-testid="google-partner-badge"
              />
            </div>
          </div>

          <div>
            <h4 className="font-outfit font-semibold text-white mb-4">{t('nav.services')}</h4>
            <ul className="space-y-3 text-slate-400">
              <li>
                <Link to="/servicios/email-marketing" onClick={handleLinkClick} className="hover:text-white transition-colors">
                  Email Marketing
                </Link>
              </li>
              <li>
                <Link to="/servicios/google-ads" onClick={handleLinkClick} className="hover:text-white transition-colors">
                  Google Ads
                </Link>
              </li>
              <li>
                <Link to="/servicios/desarrollo-web-ia" onClick={handleLinkClick} className="hover:text-white transition-colors">
                  Web Development
                </Link>
              </li>
              <li>
                <Link to="/servicios/ecommerce" onClick={handleLinkClick} className="hover:text-white transition-colors">
                  E-commerce
                </Link>
              </li>
              <li>
                <Link to="/servicios/automatizacion" onClick={handleLinkClick} className="hover:text-white transition-colors">
                  {t('services.analytics.title')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-outfit font-semibold text-white mb-4">{t('footer.contact')}</h4>
            <ul className="space-y-3 text-slate-400">
              <li className="flex items-center space-x-2 hover:text-white transition-colors">
                <Phone size={16} />
                <a href="tel:+34611436663" data-testid="footer-phone-link">+34 611 436 663</a>
              </li>
              <li className="flex items-center space-x-2 hover:text-white transition-colors">
                <Mail size={16} />
                <a href="mailto:info@destacaenlinea.com" className="min-w-0 break-all" data-testid="footer-email-link">
                  info@destacaenlinea.com
                </a>
              </li>
              <li className="flex items-center space-x-2 hover:text-white transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="2" y1="12" x2="22" y2="12"/>
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                </svg>
                <a href="https://destacaenlinea.com" target="_blank" rel="noopener noreferrer" data-testid="footer-website-link">
                  destacaenlinea.com
                </a>
              </li>
            </ul>
            
            <h4 className="font-outfit font-semibold text-white mb-4 mt-6">{t('footer.legal')}</h4>
            <ul className="space-y-3 text-slate-400">
              <li>
                <Link to="/politica-privacidad" onClick={handleLinkClick} className="hover:text-white transition-colors">
                  {t('footer.privacy')}
                </Link>
              </li>
              <li>
                <Link to="/terminos-condiciones" onClick={handleLinkClick} className="hover:text-white transition-colors">
                  {t('footer.terms')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-slate-500 text-sm">
            © 2025 Destaca en Línea. {t('footer.rights')}.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
