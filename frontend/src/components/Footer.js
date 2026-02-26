import { Mail, Phone, Instagram, Facebook } from 'lucide-react';
import { SiTiktok } from 'react-icons/si';

const Footer = () => {
  return (
    <footer className="bg-slate-950 border-t border-white/5" data-testid="footer">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-2">
            <img
              src="https://customer-assets.emergentagent.com/job_b71670ac-0ade-4f7b-a046-559285c59ee6/artifacts/h5nca7nc_Dise%C3%B1o%20sin%20t%C3%ADtulo%20%2810%29.png"
              alt="Destaca en Línea"
              className="h-16 w-auto mb-6"
              data-testid="footer-logo"
            />
            <p className="text-slate-400 leading-relaxed mb-6 max-w-md">
              Agencia de marketing digital especializada en potenciar tu presencia online y convertir visitantes en clientes.
            </p>
            <div className="flex items-center space-x-4">
              <a
                href="https://www.instagram.com/destacaenlinea_/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-slate-900 hover:bg-gradient-to-r hover:from-violet-600 hover:to-fuchsia-600 flex items-center justify-center transition-all duration-300 hover:-translate-y-1"
                data-testid="footer-instagram-link"
              >
                <Instagram size={20} />
              </a>
              <a
                href="https://www.facebook.com/destacaenlinea"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-slate-900 hover:bg-gradient-to-r hover:from-violet-600 hover:to-fuchsia-600 flex items-center justify-center transition-all duration-300 hover:-translate-y-1"
                data-testid="footer-facebook-link"
              >
                <Facebook size={20} />
              </a>
              <a
                href="https://www.tiktok.com/@destacaenlinea"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-slate-900 hover:bg-gradient-to-r hover:from-violet-600 hover:to-fuchsia-600 flex items-center justify-center transition-all duration-300 hover:-translate-y-1"
                data-testid="footer-tiktok-link"
              >
                <SiTiktok size={18} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-outfit font-semibold text-white mb-4">Servicios</h4>
            <ul className="space-y-3 text-slate-400">
              <li className="hover:text-white transition-colors cursor-pointer">Email Marketing</li>
              <li className="hover:text-white transition-colors cursor-pointer">Google Ads</li>
              <li className="hover:text-white transition-colors cursor-pointer">Desarrollo Web IA</li>
              <li className="hover:text-white transition-colors cursor-pointer">Ecommerce</li>
              <li className="hover:text-white transition-colors cursor-pointer">Automatización</li>
            </ul>
          </div>

          <div>
            <h4 className="font-outfit font-semibold text-white mb-4">Contacto</h4>
            <ul className="space-y-3 text-slate-400">
              <li className="flex items-center space-x-2 hover:text-white transition-colors">
                <Phone size={16} />
                <a href="tel:+34611436663" data-testid="footer-phone-link">+34 611 436 663</a>
              </li>
              <li className="flex items-center space-x-2 hover:text-white transition-colors">
                <Mail size={16} />
                <a href="mailto:info@destacaenlinea.com" data-testid="footer-email-link">
                  info@destacaenlinea.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-slate-500 text-sm">
            © 2025 Destaca en Línea. Todos los derechos reservados.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0 text-slate-500 text-sm">
            <a href="#" className="hover:text-white transition-colors">Política de Privacidad</a>
            <a href="#" className="hover:text-white transition-colors">Términos y Condiciones</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;