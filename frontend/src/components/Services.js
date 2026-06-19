import { motion } from 'framer-motion';
import { Mail, Target, Globe, ShoppingCart, Workflow, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Services = () => {
  const { t } = useTranslation();
  
  const servicios = [
    {
      icon: Mail,
      title: t('services.seo.title'),
      slug: 'email-marketing',
      description: t('services.email.description'),
      gradient: 'from-violet-600 to-purple-600',
    },
    {
      icon: Target,
      title: t('services.ads.title'),
      slug: 'google-ads',
      description: t('services.ads.description'),
      gradient: 'from-blue-600 to-cyan-600',
    },
    {
      icon: Globe,
      title: t('services.web.title'),
      slug: 'desarrollo-web-ia',
      description: t('services.web.description'),
      gradient: 'from-fuchsia-600 to-pink-600',
    },
    {
      icon: ShoppingCart,
      title: 'E-commerce',
      slug: 'ecommerce',
      description: t('services.web.description'),
      gradient: 'from-emerald-600 to-teal-600',
    },
    {
      icon: Workflow,
      title: t('services.analytics.title'),
      slug: 'automatizacion',
      description: t('services.analytics.description'),
      gradient: 'from-orange-600 to-red-600',
    },
    {
      icon: TrendingUp,
      title: t('services.social.title'),
      slug: 'escalamiento',
      description: t('services.social.description'),
      gradient: 'from-indigo-600 to-violet-600',
    },
  ];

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
          <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-violet-950/50 border border-violet-500/20 mb-6">
            <span className="text-sm text-violet-300">{t('services.badge')}</span>
          </div>
          <h2 className="font-outfit font-bold text-4xl md:text-5xl tracking-tight mb-6" data-testid="services-title">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400">
              {t('services.title')}
            </span>
          </h2>
          <p className="text-lg md:text-xl leading-relaxed text-slate-300 max-w-3xl mx-auto" data-testid="services-subtitle">
            {t('services.subtitle')}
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
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 0.5, delay: index * 0.08, ease: "easeOut" }}
                  whileHover={{ y: -8 }}
                  className="group relative p-8 rounded-2xl bg-slate-900/40 backdrop-blur-sm border border-white/5 transition-all duration-300 ease-out hover:bg-slate-800/60 hover:border-violet-500/20 hover:shadow-xl hover:shadow-violet-500/5 cursor-pointer h-full"
                >
                  {/* Subtle gradient overlay on hover */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-500/5 via-transparent to-fuchsia-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <div className="relative z-10">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-r ${servicio.gradient} flex items-center justify-center mb-6 transition-all duration-300 ease-out group-hover:scale-105 group-hover:shadow-lg`}>
                      <Icon size={28} className="text-white" />
                    </div>
                    
                    <h3 className="font-outfit font-semibold text-2xl text-white mb-4 transition-colors duration-300 group-hover:text-violet-100">
                      {servicio.title}
                    </h3>
                    
                    <p className="text-slate-400 leading-relaxed mb-4 transition-colors duration-300 group-hover:text-slate-300">
                      {servicio.description}
                    </p>

                    <span className="inline-flex items-center gap-1 text-violet-400 text-sm font-medium transition-all duration-300 group-hover:text-violet-300 group-hover:gap-2">
                      {t('common.learnMore')} 
                      <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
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
