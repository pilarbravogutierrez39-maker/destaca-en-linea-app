import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, Mail, CheckCircle, Target, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useRef } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ChatBot from '@/components/ChatBot';

// Parallax Image Component
const ParallaxImage = ({ src, alt }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });
  
  const y = useTransform(scrollYProgress, [0, 1], [-30, 30]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.05, 1, 1.05]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.9, 1, 1, 0.9]);

  return (
    <div ref={ref} className="relative mb-8 py-6">
      {/* Subtle glow effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-violet-600/20 via-fuchsia-600/20 to-violet-600/20 rounded-2xl blur-xl opacity-50 -z-10" />
      <motion.div
        style={{ y, scale, opacity }}
        className="relative"
      >
        <motion.img
          src={src}
          alt={alt}
          className="w-full h-auto object-contain rounded-2xl"
          initial={{ scale: 1.02 }}
          whileInView={{ scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
        {/* Gradient overlay for depth effect */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/20 via-transparent to-transparent pointer-events-none rounded-2xl" />
      </motion.div>
    </div>
  );
};

const EmailMarketingPage = () => {
  const scrollToContact = () => {
    window.location.href = '/#contacto';
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-32 pb-24">
        <div className="max-w-4xl mx-auto px-6 md:px-12">
          <Link to="/" className="inline-flex items-center space-x-2 text-violet-400 hover:text-violet-300 mb-8">
            <ArrowLeft size={20} />
            <span>Volver al inicio</span>
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <div className="w-16 h-16 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 flex items-center justify-center mb-6">
              <Mail size={32} className="text-white" />
            </div>
            <h1 className="font-outfit font-bold text-5xl md:text-6xl text-white mb-6">
              Email Marketing Profesional
            </h1>
            <p className="text-xl text-slate-300 leading-relaxed">
              Conecta con tu audiencia de forma personalizada y automatizada. Convierte suscriptores en clientes leales.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="prose prose-invert prose-lg max-w-none"
          >
            <ParallaxImage 
              src="https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/s6og1lca_Gemini_Generated_Image_pwbn83pwbn83pwbn.png"
              alt="Guía Esencial de Email Marketing"
            />

            <h2 className="font-outfit font-bold text-3xl text-white mb-6">¿Por qué Email Marketing?</h2>
            <p className="text-slate-300 leading-relaxed mb-6">
              El email marketing sigue siendo uno de los canales más rentables del marketing digital, con un ROI promedio de 42:1. Te permite comunicarte directamente con tu audiencia, nutrir leads y aumentar las conversiones de forma medible.
            </p>

            <div className="grid md:grid-cols-3 gap-6 my-12">
              <div className="p-6 rounded-xl bg-slate-900/50 border border-white/5">
                <Target size={32} className="text-violet-400 mb-4" />
                <h3 className="font-outfit font-semibold text-xl text-white mb-2">Segmentación Avanzada</h3>
                <p className="text-slate-400">Envía mensajes personalizados según comportamiento, intereses y etapa del funnel.</p>
              </div>
              <div className="p-6 rounded-xl bg-slate-900/50 border border-white/5">
                <CheckCircle size={32} className="text-violet-400 mb-4" />
                <h3 className="font-outfit font-semibold text-xl text-white mb-2">Automatización Completa</h3>
                <p className="text-slate-400">Secuencias de bienvenida, carritos abandonados y nurturing automático.</p>
              </div>
              <div className="p-6 rounded-xl bg-slate-900/50 border border-white/5">
                <TrendingUp size={32} className="text-violet-400 mb-4" />
                <h3 className="font-outfit font-semibold text-xl text-white mb-2">Resultados Medibles</h3>
                <p className="text-slate-400">Análisis detallado de aperturas, clics y conversiones en tiempo real.</p>
              </div>
            </div>

            <h2 className="font-outfit font-bold text-3xl text-white mb-6">Servicios Incluidos</h2>
            <ul className="space-y-4 mb-8">
              <li className="flex items-start space-x-3">
                <CheckCircle className="text-violet-400 flex-shrink-0 mt-1" size={24} />
                <span className="text-slate-300">Integración con Mailerfind y plataformas principales (Mailchimp, SendGrid, ActiveCampaign)</span>
              </li>
              <li className="flex items-start space-x-3">
                <CheckCircle className="text-violet-400 flex-shrink-0 mt-1" size={24} />
                <span className="text-slate-300">Diseño de templates responsive optimizados para conversiones</span>
              </li>
              <li className="flex items-start space-x-3">
                <CheckCircle className="text-violet-400 flex-shrink-0 mt-1" size={24} />
                <span className="text-slate-300">Estrategia de contenido y copywriting persuasivo</span>
              </li>
              <li className="flex items-start space-x-3">
                <CheckCircle className="text-violet-400 flex-shrink-0 mt-1" size={24} />
                <span className="text-slate-300">Segmentación avanzada y personalización dinámica</span>
              </li>
              <li className="flex items-start space-x-3">
                <CheckCircle className="text-violet-400 flex-shrink-0 mt-1" size={24} />
                <span className="text-slate-300">Automatizaciones de flujos de nurturing y recuperación</span>
              </li>
              <li className="flex items-start space-x-3">
                <CheckCircle className="text-violet-400 flex-shrink-0 mt-1" size={24} />
                <span className="text-slate-300">A/B testing de asuntos, contenido y CTAs</span>
              </li>
              <li className="flex items-start space-x-3">
                <CheckCircle className="text-violet-400 flex-shrink-0 mt-1" size={24} />
                <span className="text-slate-300">Reportes mensuales con insights accionables</span>
              </li>
            </ul>

            <div className="bg-gradient-to-r from-violet-900/20 to-fuchsia-900/20 border border-violet-500/20 rounded-2xl p-8 my-12">
              <h3 className="font-outfit font-bold text-2xl text-white mb-4">Caso de Éxito</h3>
              <p className="text-slate-300 mb-4">
                Un ecommerce de moda aumentó sus ventas en un <strong className="text-violet-400">180%</strong> en 6 meses implementando estrategias de email marketing automatizado. Con secuencias de carritos abandonados y campañas segmentadas, lograron recuperar el 35% de ventas perdidas.
              </p>
              <p className="text-slate-400 text-sm italic">
                “El email marketing se convirtió en nuestro canal más rentable. El ROI supera 50:1” - Director de Marketing
              </p>
            </div>

            <h2 className="font-outfit font-bold text-3xl text-white mb-6">Preguntas Frecuentes</h2>
            <div className="space-y-6 mb-12">
              <div>
                <h4 className="font-semibold text-xl text-white mb-2">¿Cuántos emails debo enviar?</h4>
                <p className="text-slate-300">Depende de tu audiencia e industria. Lo ideal es 2-4 emails al mes para contenido promocional, y flujos automatizados que se activan según comportamiento.</p>
              </div>
              <div>
                <h4 className="font-semibold text-xl text-white mb-2">¿Cómo evito que mis emails lleguen a spam?</h4>
                <p className="text-slate-300">Utilizamos buenas prácticas: autenticación SPF/DKIM/DMARC, listas limpias, contenido relevante y calentamiento progresivo de IPs.</p>
              </div>
              <div>
                <h4 className="font-semibold text-xl text-white mb-2">¿Qué tasa de apertura es buena?</h4>
                <p className="text-slate-300">Una tasa de apertura del 20-25% es considerada buena. Con segmentación y personalización, nuestros clientes alcanzan 30-40%.</p>
              </div>
            </div>

            <div className="text-center py-12">
              <button
                onClick={scrollToContact}
                className="h-14 px-10 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white font-medium transition-all duration-300 shadow-[0_0_30px_-5px_rgba(124,58,237,0.6)] hover:shadow-[0_0_40px_-5px_rgba(124,58,237,0.8)] hover:-translate-y-1"
              >
                Solicitar Consultoría Gratuita
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      <Footer />
      <ChatBot />
    </div>
  );
};

export default EmailMarketingPage;