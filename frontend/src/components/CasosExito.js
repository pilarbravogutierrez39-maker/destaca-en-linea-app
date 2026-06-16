import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Award } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const CasosExito = () => {
  const [casos, setCasos] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const fetchCasos = async () => {
      try {
        const response = await fetch(`${API_URL}/api/success-cases?lang=${i18n.language}`);
        if (response.ok) {
          const data = await response.json();
          setCasos(data);
        }
      } catch (error) {
        console.error('Error fetching success cases:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCasos();
  }, [i18n.language]);

  // Duplicate cases for infinite scroll effect
  const duplicatedCasos = [...casos, ...casos];

  if (loading) {
    return (
      <section id="casos-exito" className="relative py-24 md:py-32 bg-slate-950/30" data-testid="casos-exito-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-violet-950/50 border border-violet-500/20 mb-6">
              <Award size={16} className="text-violet-400" />
              <span className="text-sm text-violet-300">{t('cases.badge')}</span>
            </div>
            <h2 className="font-outfit font-bold text-4xl md:text-5xl tracking-tight mb-6">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400">
                {t('cases.title')}
              </span>
            </h2>
            <p className="text-lg md:text-xl leading-relaxed text-slate-300 max-w-3xl mx-auto">
              {t('common.loading')}
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (casos.length === 0) {
    return null;
  }

  return (
    <section id="casos-exito" className="relative py-24 md:py-32 bg-slate-950/30 overflow-hidden" data-testid="casos-exito-section">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-violet-950/50 border border-violet-500/20 mb-6">
            <Award size={16} className="text-violet-400" />
            <span className="text-sm text-violet-300">{t('cases.badge')}</span>
          </div>
          <h2 className="font-outfit font-bold text-4xl md:text-5xl tracking-tight mb-6" data-testid="casos-title">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400">
              {t('cases.title')}
            </span>
          </h2>
          <p className="text-lg md:text-xl leading-relaxed text-slate-300 max-w-3xl mx-auto" data-testid="casos-subtitle">
            {t('cases.subtitle')}
          </p>
        </motion.div>
      </div>

      {/* Continuous Carousel */}
      <div className="relative">
        {/* Gradient overlays */}
        <div className="absolute left-0 top-0 bottom-0 w-[10%] bg-gradient-to-r from-slate-950/90 via-slate-950/50 to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-[10%] bg-gradient-to-l from-slate-950/90 via-slate-950/50 to-transparent z-10 pointer-events-none" />
        
        <div className="flex overflow-hidden">
          <motion.div
            className="flex gap-8 py-4"
            animate={{
              x: [0, `-${casos.length * 420}px`],
            }}
            transition={{
              x: {
                repeat: Infinity,
                repeatType: 'loop',
                duration: casos.length * 8,
                ease: 'linear',
              },
            }}
          >
            {duplicatedCasos.map((caso, index) => (
              <div
                key={`${caso.id}-${index}`}
                className="flex-shrink-0 w-[400px] group relative rounded-2xl overflow-hidden bg-slate-900/50 border border-white/5 hover:border-violet-500/30 transition-all duration-500"
                data-testid={`caso-card-${index}`}
              >
                <div className="relative h-56 overflow-hidden bg-slate-800">
                  <img
                    src={caso.image_url}
                    alt={caso.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent" />
                </div>

                <div className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-violet-400 uppercase tracking-wider">
                      {caso.category}
                    </span>
                    <span className="text-xs text-slate-500">{caso.location}</span>
                  </div>

                  <h3 className="font-outfit font-semibold text-xl text-white mb-2">
                    {caso.title}
                  </h3>

                  <p className="text-slate-400 text-sm leading-relaxed mb-4 line-clamp-2">
                    {caso.description}
                  </p>

                  <div className="space-y-1.5 mb-4">
                    {caso.results.slice(0, 2).map((resultado, i) => (
                      <div key={i} className="flex items-start space-x-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-violet-400 to-cyan-400 mt-1.5" />
                        <span className="text-xs text-slate-400">{resultado}</span>
                      </div>
                    ))}
                  </div>

                  <a
                    href={caso.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 text-violet-400 hover:text-violet-300 transition-colors group/link"
                    data-testid={`caso-link-${index}`}
                  >
                    <span className="text-sm font-medium">{t('cases.viewProject')}</span>
                    <ExternalLink size={14} className="group-hover/link:translate-x-1 transition-transform" />
                  </a>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default CasosExito;
