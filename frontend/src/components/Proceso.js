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
    <section id="proceso" className="relative py-24 md:py-32" data-testid="proceso-section">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />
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
            <span className="text-sm text-violet-300">{t('process.badge')}</span>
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
                <div className="relative p-8 rounded-2xl bg-slate-900/50 border border-white/5 hover:border-violet-500/30 transition-all duration-500 h-full">
                  <div className="absolute -top-4 left-8">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 flex items-center justify-center font-outfit font-bold text-lg text-white shadow-lg">
                      {paso.numero}
                    </div>
                  </div>

                  <div className="mt-8">
                    <div className="w-14 h-14 rounded-xl bg-slate-800/50 flex items-center justify-center mb-6">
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

                {index < pasos.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-3 w-6 h-0.5 bg-gradient-to-r from-violet-500/50 to-transparent" />
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Proceso;
