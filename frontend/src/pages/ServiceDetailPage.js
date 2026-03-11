import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Mail, Target, Globe, ShoppingCart, Workflow, TrendingUp } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ChatBot from '@/components/ChatBot';
import { useEffect, useRef } from 'react';

const servicesData = {
  'email-marketing': {
    icon: Mail,
    title: 'Email Marketing Profesional',
    gradient: 'from-violet-600 to-fuchsia-600',
    subtitle: 'Campañas de email que convierten',
    description: 'Estrategias de email marketing personalizadas con automatización, segmentación avanzada y copywriting que convierte suscriptores en clientes.',
    image: 'https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/s6og1lca_Gemini_Generated_Image_pwbn83pwbn83pwbn.png',
    benefits: [
      'Diseño de campañas con alta tasa de apertura',
      'Automatización de secuencias de nurturing',
      'Segmentación avanzada de audiencias',
      'Copywriting persuasivo profesional',
      'A/B testing continuo para optimización',
      'Análisis de métricas y ROI detallado'
    ],
    seo: {
      title: 'Email Marketing Profesional Madrid | Destaca en Línea',
      description: 'Agencia de email marketing en Madrid. Campañas automatizadas, copywriting persuasivo y análisis de ROI. Aumenta conversiones hasta 400%. ¡Consulta gratis!',
      keywords: 'email marketing madrid, agencia email marketing, campañas email, automatización email, newsletter profesional'
    }
  },
  'google-ads': {
    icon: Target,
    title: 'Gestión de Google Ads',
    gradient: 'from-blue-600 to-cyan-600',
    subtitle: 'Maximiza tu ROI con campañas optimizadas',
    description: 'Creación y gestión profesional de campañas de Google Ads con enfoque en performance y resultados medibles. Convierte clics en clientes.',
    image: 'https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/jw9vnc15_Gemini_Generated_Image_me68xome68xome68.png',
    benefits: [
      'Investigación de palabras clave y competencia',
      'Creación de anuncios de alto rendimiento',
      'Optimización continua de pujas y presupuestos',
      'Landing pages optimizadas para conversiones',
      'Remarketing y audiencias personalizadas',
      'Reportes detallados de ROI y performance'
    ],
    seo: {
      title: 'Agencia Google Ads Madrid | Gestión SEM Profesional',
      description: 'Gestión experta de campañas Google Ads en Madrid. Maximiza tu inversión con ROI garantizado. Certificados Google Partner. ¡Primera auditoría gratis!',
      keywords: 'google ads madrid, agencia sem madrid, campañas google ads, publicidad google, adwords madrid'
    }
  },
  'desarrollo-web-ia': {
    icon: Globe,
    title: 'Desarrollo Web con IA',
    gradient: 'from-fuchsia-600 to-pink-600',
    subtitle: 'Páginas web inteligentes que convierten',
    description: 'Desarrollo de sitios web modernos con inteligencia artificial que personalizan la experiencia del usuario y maximizan las conversiones.',
    image: 'https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/iw0qcf6r_Gemini_Generated_Image_vvoapwvvoapwvvoa.png',
    benefits: [
      'Landing pages con personalización dinámica',
      'Chatbots inteligentes integrados',
      'Optimización SEO automatizada',
      'Análisis predictivo de comportamiento',
      'Diseño responsive y rápido',
      'Integración con herramientas de marketing'
    ],
    seo: {
      title: 'Diseño Web Profesional Madrid | Webs que Venden',
      description: 'Desarrollo web a medida en Madrid. Landings de alta conversión, tiendas online y plataformas. Diseño UX/UI + SEO incluido. ¡Presupuesto sin compromiso!',
      keywords: 'diseño web madrid, desarrollo web madrid, paginas web profesionales, landing pages madrid, web con ia'
    }
  },
  'ecommerce': {
    icon: ShoppingCart,
    title: 'Tiendas Online',
    gradient: 'from-emerald-600 to-teal-600',
    subtitle: 'Ecommerce escalable y rentable',
    description: 'Creación de tiendas online completas con pasarelas de pago, gestión de inventario y estrategias de conversión.',
    image: 'https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/ls8y2zd8_Gemini_Generated_Image_tnny36tnny36tnny.png',
    benefits: [
      'Plataformas Shopify, WooCommerce o custom',
      'Integración de múltiples pasarelas de pago',
      'Gestión de inventario y logística',
      'Estrategias de upselling y cross-selling',
      'Recuperación de carritos abandonados',
      'Optimización de tasas de conversión'
    ],
    seo: {
      title: 'Crear Tienda Online Madrid | Ecommerce Profesional',
      description: 'Desarrollo de tiendas online en Madrid. Shopify, WooCommerce o custom. Pasarelas de pago, SEO y estrategias de conversión incluidas. ¡Consulta gratis!',
      keywords: 'tienda online madrid, ecommerce madrid, crear tienda online, shopify madrid, woocommerce madrid'
    }
  },
  'automatizacion': {
    icon: Workflow,
    title: 'Automatización de Plataformas',
    gradient: 'from-orange-600 to-red-600',
    subtitle: 'Ahorra tiempo y reduce errores',
    description: 'Automatización de procesos de marketing y ventas mediante integraciones inteligentes entre tus herramientas.',
    image: 'https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/r9hxokq3_Gemini_Generated_Image_wz6u53wz6u53wz6u.png',
    benefits: [
      'Integración entre CRM, email y redes sociales',
      'Workflows automatizados de nurturing',
      'Sincronización de datos en tiempo real',
      'Automatización de reportes y análisis',
      'Chatbots y respuestas automáticas',
      'Reducción del 70% en tareas manuales'
    ],
    seo: {
      title: 'Automatización Marketing Madrid | Workflows Inteligentes',
      description: 'Automatización de marketing y ventas en Madrid. Integra CRM, email y redes sociales. Reduce 70% tareas manuales. ¡Diagnóstico gratuito!',
      keywords: 'automatizacion marketing madrid, workflows automatizados, integracion crm, zapier madrid, make madrid'
    }
  },
  'escalamiento': {
    icon: TrendingUp,
    title: 'Escalamiento y Captación',
    gradient: 'from-indigo-600 to-violet-600',
    subtitle: 'Crece de forma sostenible',
    description: 'Estrategias de growth hacking y optimización de funnels para escalar tu negocio de forma rentable y sostenible.',
    image: 'https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/egv4mwp2_Gemini_Generated_Image_nvgfw8nvgfw8nvgf.png',
    benefits: [
      'Análisis profundo de funnels de conversión',
      'Estrategias de adquisición de clientes',
      'Optimización de lifetime value (LTV)',
      'Implementación de growth loops',
      'Testing y experimentación continua',
      'Modelos de atribución multi-canal'
    ],
    seo: {
      title: 'Growth Hacking Madrid | Escalamiento de Negocios',
      description: 'Estrategias de growth hacking y escalamiento en Madrid. Optimización de funnels, adquisición de clientes y aumento de LTV. ¡Análisis gratuito!',
      keywords: 'growth hacking madrid, escalamiento negocios, captacion clientes madrid, optimizacion funnels, growth marketing'
    }
  }
};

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
    <div ref={ref} className="relative mb-12 py-8">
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

const ServiceDetailPage = () => {
  const { slug } = useParams();
  const service = servicesData[slug];
  
  // SEO values (with fallback for when service doesn't exist)
  const seoTitle = service?.seo?.title || (service?.title ? `${service.title} | Destaca en Línea` : 'Servicio no encontrado | Destaca en Línea');
  const seoDescription = service?.seo?.description || service?.description || '';

  // Update document title
  useEffect(() => {
    document.title = seoTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && seoDescription) {
      metaDesc.setAttribute('content', seoDescription);
    }
  }, [seoTitle, seoDescription]);

  if (!service) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">Servicio no encontrado</h1>
          <Link to="/" className="text-violet-400 hover:text-violet-300">Volver al inicio</Link>
        </div>
      </div>
    );
  }

  const Icon = service.icon;
  const canonicalUrl = `https://destacaenlinea.com/servicios/${slug}`;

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
            <div className={`w-16 h-16 rounded-xl bg-gradient-to-r ${service.gradient} flex items-center justify-center mb-6`}>
              <Icon size={32} className="text-white" />
            </div>
            <h1 className="font-outfit font-bold text-5xl md:text-6xl text-white mb-6">
              {service.title}
            </h1>
            <p className="text-xl text-slate-300 leading-relaxed">
              {service.subtitle}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <ParallaxImage src={service.image} alt={service.title} />

            <div className="prose prose-invert prose-lg max-w-none mb-12">
              <h2 className="font-outfit font-bold text-3xl text-white mb-6">¿Qué incluye este servicio?</h2>
              <p className="text-slate-300 leading-relaxed mb-8">
                {service.description}
              </p>

              <h3 className="font-outfit font-semibold text-2xl text-white mb-6">Beneficios Principales</h3>
              <ul className="space-y-4 mb-12">
                {service.benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <CheckCircle className="text-violet-400 flex-shrink-0 mt-1" size={24} />
                    <span className="text-slate-300">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="text-center py-12 border-t border-white/5">
              <h3 className="font-outfit font-bold text-3xl text-white mb-4">
                ¿Listo para empezar?
              </h3>
              <p className="text-slate-300 mb-8 max-w-2xl mx-auto">
                Agenda una consultoría gratuita y descubre cómo podemos ayudarte a alcanzar tus objetivos.
              </p>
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

export default ServiceDetailPage;