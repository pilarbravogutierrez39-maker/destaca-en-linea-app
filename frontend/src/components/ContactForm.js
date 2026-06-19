import { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner';
import { Send, Mail, Phone, Gift, Sparkles } from 'lucide-react';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import { useTranslation } from 'react-i18next';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ContactForm = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    empresa: '',
    email: '',
    interes_principal: '',
    presupuesto_mensual: '',
    mensaje: '',
    acepto_tratamiento: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handlePhoneChange = (value) => {
    setFormData({
      ...formData,
      telefono: value || '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.acepto_tratamiento) {
      toast.error('Debes aceptar el tratamiento de datos');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await axios.post(`${API}/leads`, formData);
      
      toast.success('¡Solicitud enviada! Te contactaremos en menos de 24h');
      
      setFormData({
        nombre: '',
        telefono: '',
        empresa: '',
        email: '',
        interes_principal: '',
        presupuesto_mensual: '',
        mensaje: '',
        acepto_tratamiento: false,
      });
    } catch (error) {
      console.error('Error enviando formulario:', error);
      toast.error('Error al enviar. Inténtalo de nuevo o contáctanos por WhatsApp');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contacto" className="relative py-24 md:py-32" data-testid="contacto-section">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-[150px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-violet-950/50 border border-violet-500/20 mb-6">
            <span className="text-sm text-violet-300">{t('contact.badge')}</span>
          </div>
          <h2 className="font-outfit font-bold text-4xl md:text-5xl tracking-tight mb-6" data-testid="contacto-title">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400">
              {t('contact.title')}
            </span>
          </h2>
          <p className="text-lg md:text-xl leading-relaxed text-slate-300 max-w-3xl mx-auto" data-testid="contacto-subtitle">
            {t('contact.subtitle')}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="p-8 rounded-2xl bg-slate-900/50 border border-white/5 backdrop-blur-sm">
              <h3 className="font-outfit font-semibold text-2xl text-white mb-6">
                Formas de Contacto
              </h3>

              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-violet-600/20 flex items-center justify-center flex-shrink-0">
                    <Phone size={24} className="text-violet-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white mb-1">Teléfono</h4>
                    <a href="tel:+34611436663" className="text-slate-400 hover:text-violet-400 transition-colors">
                      +34 611 436 663
                    </a>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-cyan-600/20 flex items-center justify-center flex-shrink-0">
                    <Mail size={24} className="text-cyan-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white mb-1">Email</h4>
                    <a href="mailto:info@destacaenlinea.com" className="text-slate-400 hover:text-cyan-400 transition-colors">
                      info@destacaenlinea.com
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8 rounded-2xl bg-gradient-to-r from-violet-600/20 to-fuchsia-600/20 border border-violet-500/20 backdrop-blur-sm">
              <h3 className="font-outfit font-semibold text-xl text-white mb-3">
                ¿Prefieres WhatsApp?
              </h3>
              <p className="text-slate-300 mb-6">
                Contáctanos directamente y te respondemos al instante
              </p>
              <a
                href="https://wa.me/34611436663?text=Hola,%20me%20gustaría%20saber%20más%20sobre%20sus%20servicios"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block w-full h-12 px-6 rounded-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-medium transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1 text-center leading-[3rem]"
                data-testid="whatsapp-direct-btn"
              >
                Abrir WhatsApp
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
          >
            {/* Summer Promotion Banner */}
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-violet-600/20 via-fuchsia-600/20 to-violet-600/20 border border-violet-500/30 backdrop-blur-sm"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-amber-500/30">
                  <Gift size={24} className="text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles size={14} className="text-amber-400" />
                    <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Oferta Junio 2026</span>
                  </div>
                  <p className="text-sm text-white font-medium">
                    ¡WEB GRATIS para tu negocio! Rellena el formulario para participar.
                  </p>
                </div>
              </div>
            </motion.div>

            <form onSubmit={handleSubmit} className="p-8 rounded-2xl bg-slate-900/50 border border-white/5 backdrop-blur-sm" data-testid="contact-form">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label htmlFor="nombre" className="block text-sm font-medium text-slate-300 mb-2">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    id="nombre"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    required
                    className="w-full h-12 rounded-lg bg-slate-950/50 border border-white/10 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all text-white placeholder:text-slate-600 px-4"
                    placeholder="Tu nombre"
                    data-testid="form-nombre"
                  />
                </div>
                <div>
                  <label htmlFor="telefono" className="block text-sm font-medium text-slate-300 mb-2">
                    Teléfono *
                  </label>
                  <PhoneInput
                    international
                    defaultCountry="ES"
                    value={formData.telefono}
                    onChange={handlePhoneChange}
                    className="phone-input-custom w-full h-12 rounded-lg bg-slate-950/50 border border-white/10 focus-within:border-violet-500 focus-within:ring-1 focus-within:ring-violet-500 transition-all px-4"
                    data-testid="form-telefono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label htmlFor="empresa" className="block text-sm font-medium text-slate-300 mb-2">
                    Empresa *
                  </label>
                  <input
                    type="text"
                    id="empresa"
                    name="empresa"
                    value={formData.empresa}
                    onChange={handleChange}
                    required
                    className="w-full h-12 rounded-lg bg-slate-950/50 border border-white/10 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all text-white placeholder:text-slate-600 px-4"
                    placeholder="Nombre de tu empresa"
                    data-testid="form-empresa"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
                    Correo Electrónico *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full h-12 rounded-lg bg-slate-950/50 border border-white/10 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all text-white placeholder:text-slate-600 px-4"
                    placeholder="correo@ejemplo.com"
                    data-testid="form-email"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label htmlFor="interes_principal" className="block text-sm font-medium text-slate-300 mb-2">
                    Interés Principal *
                  </label>
                  <select
                    id="interes_principal"
                    name="interes_principal"
                    value={formData.interes_principal}
                    onChange={handleChange}
                    required
                    className="w-full h-12 rounded-lg bg-slate-950/50 border border-white/10 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all text-white px-4"
                    data-testid="form-interes"
                  >
                    <option value="">Seleccionar</option>
                    <option value="email-marketing">Email Marketing</option>
                    <option value="google-ads">Google Ads</option>
                    <option value="desarrollo-web">Desarrollo Web con IA</option>
                    <option value="ecommerce">Tienda Online</option>
                    <option value="automatizacion">Automatización</option>
                    <option value="escalamiento">Escalamiento y Captación</option>
                    <option value="otros">Otros</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="presupuesto_mensual" className="block text-sm font-medium text-slate-300 mb-2">
                    Presupuesto Mensual *
                  </label>
                  <select
                    id="presupuesto_mensual"
                    name="presupuesto_mensual"
                    value={formData.presupuesto_mensual}
                    onChange={handleChange}
                    required
                    className="w-full h-12 rounded-lg bg-slate-950/50 border border-white/10 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all text-white px-4"
                    data-testid="form-presupuesto"
                  >
                    <option value="">Seleccionar</option>
                    <option value="500-1000">500€ - 1,000€</option>
                    <option value="1000-2500">1,000€ - 2,500€</option>
                    <option value="2500-5000">2,500€ - 5,000€</option>
                    <option value="5000+">5,000€+</option>
                  </select>
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="mensaje" className="block text-sm font-medium text-slate-300 mb-2">
                  Mensaje *
                </label>
                <textarea
                  id="mensaje"
                  name="mensaje"
                  value={formData.mensaje}
                  onChange={handleChange}
                  required
                  rows={4}
                  className="w-full rounded-lg bg-slate-950/50 border border-white/10 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all text-white placeholder:text-slate-600 px-4 py-3"
                  placeholder="Cuéntanos sobre tu proyecto..."
                  data-testid="form-mensaje"
                />
              </div>

              <div className="mb-6">
                <label className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    name="acepto_tratamiento"
                    checked={formData.acepto_tratamiento}
                    onChange={handleChange}
                    className="mt-1 w-5 h-5 rounded border-white/10 bg-slate-950/50 text-violet-600 focus:ring-violet-500"
                    data-testid="form-checkbox"
                  />
                  <span className="text-sm text-slate-400">
                    Acepto el tratamiento de mis datos para recibir respuesta y propuestas comerciales.
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-14 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white font-medium transition-all duration-300 shadow-[0_0_30px_-5px_rgba(124,58,237,0.6)] hover:shadow-[0_0_40px_-5px_rgba(124,58,237,0.8)] hover:-translate-y-1 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="form-submit"
              >
                {isSubmitting ? (
                  <span>Enviando...</span>
                ) : (
                  <>
                    <span>Enviar Solicitud</span>
                    <Send size={20} />
                  </>
                )}
              </button>

              <p className="text-center text-sm text-slate-500 mt-4">
                Respuesta en menos de 24h laborables
              </p>
            </form>
          </motion.div>
        </div>
      </div>

      <style jsx="true">{`
        .phone-input-custom {
          display: flex;
          align-items: center;
        }
        .phone-input-custom input {
          background: transparent !important;
          border: none !important;
          color: white !important;
          height: 100%;
          flex: 1;
        }
        .phone-input-custom input:focus {
          outline: none !important;
        }
        .phone-input-custom .PhoneInputCountry {
          background: transparent !important;
          border: none !important;
          margin-right: 8px;
        }
        .phone-input-custom .PhoneInputCountrySelect {
          background-color: #0f172a !important;
          color: white !important;
          border: 1px solid rgba(255, 255, 255, 0.1) !important;
          border-radius: 8px;
          padding: 4px 8px;
        }
        .phone-input-custom .PhoneInputCountrySelect option {
          background-color: #0f172a !important;
          color: white !important;
        }
        .phone-input-custom .PhoneInputCountryIcon {
          box-shadow: none !important;
        }
      `}</style>
    </section>
  );
};

export default ContactForm;