import { motion } from 'framer-motion';
import { Search, Target, Rocket, BarChart } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const Proceso = () => {
  const { t } = useTranslation();

  const pasos = [
    {
      numero: '01',
      icon: Search,
      title: t('process.step1.title'),
      description: t('process.step1.description'),
    },
    {
      numero: '02',
      icon: Target,
      title: t('process.step2.title'),
      description: t('process.step2.description'),
    },
    {
      numero: '03',
      icon: Rocket,
      title: t('process.step3.title'),
      description: t('process.step3.description'),
    },
    {
      numero: '04',
      icon: BarChart,
      title: t('process.step4.title'),
      description: t('process.step4.description'),
    },
  ];

  return (
    <section id="proceso" className="brand-section brand-dark relative" data-testid="proceso-section">

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="brand-section-heading"
        >
          <div className="brand-eyebrow">
            <span>{t('process.badge')}</span>
          </div>
          <h2 className="font-outfit font-bold text-4xl md:text-5xl tracking-tight mb-6" data-testid="proceso-title">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400">
              {t('process.title')}
            </span>
          </h2>
          <p className="text-lg md:text-xl leading-relaxed text-slate-300 max-w-3xl mx-auto" data-testid="proceso-subtitle">
            {t('process.subtitle')}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {pasos.map((paso, index) => {
            const Icon = paso.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="relative"
                data-testid={`proceso-step-${index}`}
              >
                <div className="brand-step">
                  <div>
                    <div className="brand-step-number">
                      {paso.numero}
                    </div>
                  </div>

                  <div>
                    <div className="mb-6">
                      <Icon size={28} className="text-violet-400" />
                    </div>

                    <h3 className="font-outfit font-semibold text-xl text-white mb-3">
                      {paso.title}
                    </h3>

                    <p className="text-slate-400 leading-relaxed">
                      {paso.description}
                    </p>
                  </div>
                </div>

              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Proceso;
