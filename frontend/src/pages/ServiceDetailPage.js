import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Mail, Target, Globe, ShoppingCart, Workflow, TrendingUp } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const servicesData = {
  'google-ads': {
    icon: Target,
    title: 'Gestión de Google Ads',
    gradient: 'from-blue-600 to-cyan-600',
    subtitle: 'Maximiza tu ROI con campañas optimizadas',
    description: 'Creación y gestión profesional de campañas de Google Ads con enfoque en performance y resultados medibles. Convierte clics en clientes.',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80',
    benefits: [
      'Investigación de palabras clave y competencia',
      'Creación de anuncios de alto rendimiento',
      'Optimización continua de pujas y presupuestos',
      'Landing pages optimizadas para conversiones',
      'Remarketing y audiencias personalizadas',
      'Reportes detallados de ROI y performance'
    ]
  },
  'desarrollo-web-ia': {
    icon: Globe,
    title: 'Desarrollo Web con IA',
    gradient: 'from-fuchsia-600 to-pink-600',
    subtitle: 'Páginas web inteligentes que convierten',
    description: 'Desarrollo de sitios web modernos con inteligencia artificial que personalizan la experiencia del usuario y maximizan las conversiones.',
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&q=80',
    benefits: [
      'Landing pages con personalización dinámica',
      'Chatbots inteligentes integrados',
      'Optimización SEO automatizada',
      'Análisis predictivo de comportamiento',
      'Diseño responsive y rápido',
      'Integración con herramientas de marketing'
    ]
  },
  'ecommerce': {
    icon: ShoppingCart,
    title: 'Tiendas Online',
    gradient: 'from-emerald-600 to-teal-600',
    subtitle: 'Ecommerce escalable y rentable',
    description: 'Creación de tiendas online completas con pasarelas de pago, gestión de inventario y estrategias de conversión.',
    image: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=1200&q=80',
    benefits: [
      'Plataformas Shopify, WooCommerce o custom',
      'Integración de múltiples pasarelas de pago',
      'Gestión de inventario y logística',
      'Estrategias de upselling y cross-selling',
      'Recuperación de carritos abandonados',
      'Optimización de tasas de conversión'
    ]
  },
  'automatizacion': {
    icon: Workflow,
    title: 'Automatización de Plataformas',
    gradient: 'from-orange-600 to-red-600',
    subtitle: 'Ahorra tiempo y reduce errores',
    description: 'Automatización de procesos de marketing y ventas mediante integraciones inteligentes entre tus herramientas.',
    image: 'https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=1200&q=80',
    benefits: [
      'Integración entre CRM, email y redes sociales',
      'Workflows automatizados de nurturing',
      'Sincronización de datos en tiempo real',
      'Automatización de reportes y análisis',
      'Chatbots y respuestas automáticas',
      'Reducción del 70% en tareas manuales'
    ]
  },
  'escalamiento': {
    icon: TrendingUp,
    title: 'Escalamiento y Captación',
    gradient: 'from-indigo-600 to-violet-600',
    subtitle: 'Crece de forma sostenible',
    description: 'Estrategias de growth hacking y optimización de funnels para escalar tu negocio de forma rentable y sostenible.',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80',
    benefits: [
      'Análisis profundo de funnels de conversión',
      'Estrategias de adquisición de clientes',
      'Optimización de lifetime value (LTV)',
      'Implementación de growth loops',
      'Testing y experimentación continua',
      'Modelos de atribución multi-canal'
    ]
  }
};

const ServiceDetailPage = () => {
  const { slug } = useParams();
  const service = servicesData[slug];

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
            <img
              src={service.image}
              alt={service.title}
              className="w-full h-96 object-cover rounded-2xl mb-12"
            />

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
    </div>
  );
};

export default ServiceDetailPage;