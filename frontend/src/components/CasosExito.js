import { motion } from 'framer-motion';
import { ExternalLink, Award } from 'lucide-react';

const casos = [
  {
    nombre: 'Pacha Tattoo',
    categoria: 'Studio de Tatuaje',
    ubicacion: 'París, Francia',
    url: 'https://www.pachatattoo.com/',
    descripcion: 'Web premium para studio de tatuaje con más de 15 años de experiencia. Diseño moderno, formularios de contacto y galería de trabajos.',
    resultados: ['Aumento del 200% en reservas online', 'Mejora en visibilidad de marca', 'Integración con redes sociales'],
    image: 'https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/ii4tmwu7_Pacha%20Tatoo%20portada.PNG',
  },
  {
    nombre: 'Reforma Express',
    categoria: 'Reformas Integrales',
    ubicacion: 'Madrid, España',
    url: 'https://www.reformaexpress.com/',
    descripcion: 'Plataforma de servicios de reformas con sistema de reservas express. Optimizada para conversión y captación de leads cualificados.',
    resultados: ['122 clientes satisfechos', 'Sistema de reservas automatizado', 'Galería de proyectos antes/después'],
    image: 'https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/fq5yxfo0_Reforma%20Express%20portada.PNG',
  },
  {
    nombre: 'Okume Karaoke',
    categoria: 'Entretenimiento',
    ubicacion: 'Madrid, España',
    url: 'https://www.okumekaraoke.com/',
    descripcion: 'Web premium para el karaoke más exclusivo de Madrid. Catálogo de 30,000+ canciones, promociones especiales y reservas.',
    resultados: ['⭐️ 5 estrellas valoración', 'Integración con Instagram feed', 'Sistema de promociones dinámicas'],
    image: 'https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/5m2cl664_Okume%20portada.PNG',
  },
];

const CasosExito = () => {
  return (
    <section id="casos-exito" className="relative py-24 md:py-32 bg-slate-950/30" data-testid="casos-exito-section">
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
            <span className="text-sm text-violet-300">Portfolio</span>
          </div>
          <h2 className="font-outfit font-bold text-4xl md:text-5xl tracking-tight mb-6" data-testid="casos-title">
            Casos de{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400">
              Éxito Reales
            </span>
          </h2>
          <p className="text-lg md:text-xl leading-relaxed text-slate-300 max-w-3xl mx-auto" data-testid="casos-subtitle">
            Proyectos que transformamos con nuestras estrategias de marketing digital
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {casos.map((caso, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="group relative rounded-2xl overflow-hidden bg-slate-900/50 border border-white/5 hover:border-violet-500/30 transition-all duration-500"
              data-testid={`caso-card-${index}`}
            >
              <div className="relative h-64 overflow-hidden bg-slate-800">
                <img
                  src={caso.image}
                  alt={caso.nombre}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent" />
              </div>

              <div className="p-8">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-medium text-violet-400 uppercase tracking-wider">
                    {caso.categoria}
                  </span>
                  <span className="text-xs text-slate-500">{caso.ubicacion}</span>
                </div>

                <h3 className="font-outfit font-semibold text-2xl text-white mb-3">
                  {caso.nombre}
                </h3>

                <p className="text-slate-400 leading-relaxed mb-6">
                  {caso.descripcion}
                </p>

                <div className="space-y-2 mb-6">
                  {caso.resultados.map((resultado, i) => (
                    <div key={i} className="flex items-start space-x-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-violet-400 to-cyan-400 mt-2" />
                      <span className="text-sm text-slate-400">{resultado}</span>
                    </div>
                  ))}
                </div>

                <a
                  href={caso.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 text-violet-400 hover:text-violet-300 transition-colors group"
                  data-testid={`caso-link-${index}`}
                >
                  <span className="text-sm font-medium">Ver proyecto</span>
                  <ExternalLink size={16} className="group-hover:translate-x-1 transition-transform" />
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CasosExito;