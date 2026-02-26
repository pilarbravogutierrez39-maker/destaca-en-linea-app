import { motion } from 'framer-motion';
import { Mail, Target, Globe, ShoppingCart, Workflow, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

const servicios = [
  {
    icon: Mail,
    title: 'Email Marketing',
    slug: 'email-marketing',
    description: 'Integración con Mailerfind para captación y gestión de leads. Flujos automatizados de nurturing y segmentación de audiencias.',
    gradient: 'from-violet-600 to-purple-600',
  },
  {
    icon: Target,
    title: 'Gestión de Google Ads',
    slug: 'google-ads',
    description: 'Creación y optimización de campañas con enfoque en ROI y performance. Maximiza tu inversión publicitaria.',
    gradient: 'from-blue-600 to-cyan-600',
  },
  {
    icon: Globe,
    title: 'Desarrollo Web con IA',
    slug: 'desarrollo-web-ia',
    description: 'Landing pages inteligentes con personalización dinámica. Páginas web automatizadas que convierten.',
    gradient: 'from-fuchsia-600 to-pink-600',
  },
  {
    icon: ShoppingCart,
    title: 'Tiendas Online',
    slug: 'ecommerce',
    description: 'Soluciones de ecommerce escalables con integraciones de pago. Aumenta tus ventas online.',
    gradient: 'from-emerald-600 to-teal-600',
  },
  {
    icon: Workflow,
    title: 'Automatización de Plataformas',
    slug: 'automatizacion',
    description: 'Workflows automatizados e integraciones entre herramientas. Ahorra tiempo y reduce errores.',
    gradient: 'from-orange-600 to-red-600',
  },
  {
    icon: TrendingUp,
    title: 'Escalamiento y Captación',
    slug: 'escalamiento',
    description: 'Estrategias de growth y optimización de funnels. Escala tu negocio de forma sostenible.',
    gradient: 'from-indigo-600 to-violet-600',
  },
];

const Services = () => {
  return (
    <section id="servicios" className="relative py-24 md:py-32" data-testid="services-section">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-slate-950/50 to-background" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="font-outfit font-bold text-4xl md:text-5xl tracking-tight mb-6" data-testid="services-title">
            Servicios que{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400">
              Impulsan Resultados
            </span>
          </h2>
          <p className="text-lg md:text-xl leading-relaxed text-slate-300 max-w-3xl mx-auto" data-testid="services-subtitle">
            Soluciones integrales de marketing digital diseñadas para hacer crecer tu negocio
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {servicios.map((servicio, index) => {
            const Icon = servicio.icon;
            return (
              <Link
                key={index}
                to={`/servicios/${servicio.slug}`}
                data-testid={`service-card-${index}`}
              >
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="group relative p-8 rounded-2xl bg-slate-900/50 border border-white/5 hover:border-violet-500/30 transition-all duration-500 hover:bg-slate-900/80 overflow-hidden cursor-pointer h-full"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <div className="relative z-10">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-r ${servicio.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                      <Icon size={28} className="text-white" />
                    </div>
                    
                    <h3 className="font-outfit font-semibold text-2xl text-white mb-4">
                      {servicio.title}
                    </h3>
                    
                    <p className="text-slate-400 leading-relaxed mb-4">
                      {servicio.description}
                    </p>

                    <span className="text-violet-400 text-sm font-medium group-hover:text-violet-300 transition-colors">
                      Más información →
                    </span>
                  </div>
                </motion.div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Services;