import { motion } from 'framer-motion';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Clock, User, ArrowLeft, ArrowRight, Tag, CheckCircle, AlertTriangle, Zap, Database, MessageSquare, Search, Package, DollarSign, BarChart3, Settings, Bot, Code, Palette, ShoppingCart, TrendingUp } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ChatBot from '@/components/ChatBot';
import { useEffect } from 'react';

// Blog content data
const blogContent = {
  'ia-ecommerce-automatiza-escala-vende': {
    title: 'IA que vende productos reales',
    subtitle: 'Cómo la inteligencia artificial transforma el desarrollo de apps web para empresas que comercializan productos físicos — desde el primer clic hasta la puerta del cliente.',
    author: 'Iván Marcelo Flores Bejarano',
    date: '15 de Marzo, 2026',
    readTime: '12 min de lectura',
    category: 'E-commerce',
    tags: ['Apps web', 'Automatización', 'E-commerce', 'IA Generativa'],
    heroStats: [
      { value: '+47%', label: 'Incremento medio tras implementar IA en el funnel', tags: ['IA Generativa', 'Recomendaciones'] },
      { value: '-60%', label: 'Reducción usando low-code + IA asistida', tags: ['GitHub Copilot', 'Cursor AI'] }
    ]
  }
};

const BlogDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const blog = blogContent[slug];

  useEffect(() => {
    if (blog) {
      document.title = `${blog.title} | Blog Destaca en Línea`;
    }
    window.scrollTo(0, 0);
  }, [blog]);

  if (!blog) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl text-white mb-4">Artículo no encontrado</h1>
          <Link to="/blog" className="text-violet-400 hover:text-violet-300">
            Volver al blog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      
      <main className="pt-24 pb-20">
        {/* Header */}
        <article className="px-4 md:px-8 lg:px-16">
          <div className="max-w-4xl mx-auto">
            {/* Back link */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="mb-8"
            >
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 text-slate-400 hover:text-violet-400 transition-colors"
              >
                <ArrowLeft size={18} />
                <span>Volver al blog</span>
              </Link>
            </motion.div>

            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6"
            >
              <span className="inline-block px-4 py-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-sm font-semibold rounded-full">
                Guía Profesional · 2026
              </span>
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="font-outfit font-bold text-4xl md:text-5xl lg:text-6xl text-white mb-6"
            >
              IA que{' '}
              <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent italic">
                vende
              </span>{' '}
              productos reales
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-slate-300 text-xl leading-relaxed mb-8"
            >
              {blog.subtitle}
            </motion.p>

            {/* Meta & Tags */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap items-center gap-4 mb-8 pb-8 border-b border-white/10"
            >
              <div className="flex items-center gap-2 text-slate-400">
                <Clock size={16} />
                <span>{blog.readTime}</span>
              </div>
              <span className="text-slate-600">·</span>
              <div className="flex flex-wrap gap-2">
                {blog.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-white/5 text-slate-400 text-sm rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Hero Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="grid md:grid-cols-2 gap-4 mb-12"
            >
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6">
                <p className="text-slate-400 text-sm mb-2">Conversión automatizada</p>
                <p className="text-emerald-400 font-bold text-4xl mb-2">+47%</p>
                <p className="text-slate-500 text-sm">Incremento medio tras implementar IA en el funnel</p>
                <div className="flex gap-2 mt-4">
                  <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 text-xs rounded">IA Generativa</span>
                  <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 text-xs rounded">Recomendaciones</span>
                </div>
              </div>
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-6">
                <p className="text-slate-400 text-sm mb-2">Tiempo de desarrollo</p>
                <p className="text-blue-400 font-bold text-4xl mb-2">−60%</p>
                <p className="text-slate-500 text-sm">Reducción usando low-code + IA asistida</p>
                <div className="flex gap-2 mt-4">
                  <span className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded">GitHub Copilot</span>
                  <span className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded">Cursor AI</span>
                </div>
              </div>
            </motion.div>

            {/* Content */}
            <div className="prose prose-invert prose-lg max-w-none">
              
              {/* El Contexto */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mb-16"
              >
                <p className="text-violet-400 text-sm font-medium mb-2">El contexto</p>
                <h2 className="font-outfit font-bold text-3xl text-white mb-6">
                  El comercio físico necesita presencia digital inteligente
                </h2>
                
                <p className="text-slate-300 leading-relaxed mb-6">
                  Vender un producto que se puede tocar, oler o probar no ha sido nunca tan digital. En 2026, 
                  más del <strong className="text-white">70% de las decisiones de compra</strong> de productos físicos comienzan en una pantalla 
                  — y la empresa que llega primero, con la experiencia correcta, gana.
                </p>

                <p className="text-slate-300 leading-relaxed mb-6">
                  Durante años, desarrollar una app web para e-commerce significaba meses de desarrollo, equipos 
                  grandes y presupuestos inaccesibles para medianas empresas. La inteligencia artificial ha cambiado 
                  esa ecuación radicalmente: hoy es posible construir, personalizar y optimizar plataformas de venta 
                  con una fracción del esfuerzo tradicional — y hacerlo de forma continua, adaptando la experiencia 
                  a cada usuario en tiempo real.
                </p>

                {/* Mini stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-8">
                  {[
                    { value: '3.5×', label: 'Mayor retorno en campañas con personalización por IA' },
                    { value: '68%', label: 'De empresas que automatizan soporte reducen costes operativos' },
                    { value: '2–6 sem', label: 'Tiempo de despliegue con plataformas low-code + IA' },
                    { value: '+31%', label: 'Incremento medio en ticket promedio con recomendaciones IA' }
                  ].map((stat, idx) => (
                    <div key={idx} className="bg-slate-800/50 rounded-xl p-4 text-center">
                      <p className="text-violet-400 font-bold text-2xl">{stat.value}</p>
                      <p className="text-slate-500 text-xs mt-1">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </motion.section>

              {/* Ventajas Clave */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mb-16"
              >
                <p className="text-violet-400 text-sm font-medium mb-2">Ventajas clave</p>
                <h2 className="font-outfit font-bold text-3xl text-white mb-8">
                  Por qué la IA transforma el negocio físico en digital
                </h2>

                <div className="space-y-6">
                  {[
                    {
                      num: '01',
                      title: 'Desarrollo acelerado sin sacrificar calidad',
                      desc: 'Los asistentes de código basados en IA (GitHub Copilot, Cursor, Bolt) permiten a equipos pequeños construir funcionalidades en días que antes requerían semanas. La generación automática de componentes, la detección de errores en tiempo real y la sugerencia de arquitecturas probadas reducen la deuda técnica desde el inicio.',
                      icon: Code
                    },
                    {
                      num: '02',
                      title: 'Personalización a escala individual',
                      desc: 'Los motores de recomendación basados en ML analizan comportamiento de navegación, historial de compras y contexto en tiempo real para mostrar el producto correcto, al usuario correcto, en el momento correcto. Amazon genera el 35% de sus ingresos con este mecanismo — ahora accesible para pymes mediante APIs como Personalize o Constructor.io.',
                      icon: TrendingUp
                    },
                    {
                      num: '03',
                      title: 'Automatización de la atención al cliente',
                      desc: 'Un chatbot entrenado con el catálogo de productos puede resolver el 70–80% de las consultas frecuentes (rastreo de pedido, tallas disponibles, política de devoluciones) sin intervención humana, disponible 24/7 y en múltiples idiomas.',
                      icon: Bot
                    },
                    {
                      num: '04',
                      title: 'Gestión inteligente del inventario',
                      desc: 'Los modelos predictivos cruzan datos de ventas históricas, tendencias estacionales, condiciones meteorológicas y señales de demanda para anticipar necesidades de stock. Menos rotura de stock, menos sobre-inventario, mejor flujo de caja.',
                      icon: Package
                    },
                    {
                      num: '05',
                      title: 'Precios dinámicos y optimización de márgenes',
                      desc: 'Algoritmos de pricing ajustan precios en tiempo real según demanda, competencia y elasticidad del cliente. Soluciones como Prisync o Wiser ponen el dynamic pricing al alcance de tiendas medianas, protegiendo márgenes sin perder competitividad.',
                      icon: DollarSign
                    },
                    {
                      num: '06',
                      title: 'Búsqueda semántica y descubrimiento de producto',
                      desc: 'Un motor de búsqueda clásico falla cuando el usuario escribe "vestido para boda en la playa". Un motor semántico con embeddings vectoriales entiende la intención y devuelve resultados relevantes aunque las palabras exactas no coincidan con el catálogo.',
                      icon: Search
                    }
                  ].map((item, idx) => (
                    <div key={idx} className="flex gap-4 p-6 bg-slate-900/50 rounded-2xl border border-white/5 hover:border-violet-500/20 transition-all">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600/20 to-fuchsia-600/20 flex items-center justify-center">
                          <item.icon size={24} className="text-violet-400" />
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-violet-400 font-mono text-sm">{item.num}</span>
                          <h3 className="font-outfit font-semibold text-xl text-white">{item.title}</h3>
                        </div>
                        <p className="text-slate-400 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Quote */}
                <div className="my-12 p-8 bg-gradient-to-r from-violet-600/10 to-fuchsia-600/10 rounded-2xl border border-violet-500/20">
                  <blockquote className="text-xl text-white italic leading-relaxed mb-4">
                    "La inteligencia artificial no reemplaza la tienda — la hace más lista. Cada interacción 
                    se convierte en datos, y cada dato en una oportunidad para vender mejor la próxima vez."
                  </blockquote>
                  <p className="text-slate-400 text-sm">— Principio fundamental del e-commerce basado en datos</p>
                </div>
              </motion.section>

              {/* Herramientas */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mb-16"
                id="herramientas"
              >
                <p className="text-violet-400 text-sm font-medium mb-2">El arsenal</p>
                <h2 className="font-outfit font-bold text-3xl text-white mb-4">
                  Herramientas de IA para cada capa del negocio
                </h2>
                <p className="text-slate-400 mb-8">
                  No existe una sola herramienta que lo haga todo bien. La arquitectura óptima combina 
                  soluciones especializadas para cada función.
                </p>

                {/* Tools Categories */}
                <div className="space-y-8">
                  {/* Desarrollo */}
                  <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5">
                    <div className="flex items-center gap-3 mb-4">
                      <Code size={24} className="text-blue-400" />
                      <h3 className="font-outfit font-semibold text-xl text-white">Desarrollo e infraestructura</h3>
                    </div>
                    <p className="text-slate-500 text-sm mb-4">Construir más rápido, con mejor código</p>
                    <div className="grid md:grid-cols-2 gap-4">
                      {[
                        { name: 'GitHub Copilot', tag: 'Esencial', desc: 'Autocompletado de código contextual. Reduce el tiempo de escritura hasta un 55%.' },
                        { name: 'Cursor AI', tag: 'Avanzado', desc: 'Editor basado en GPT-4 que entiende el codebase completo.' },
                        { name: 'Bolt / Lovable', tag: 'Rápido', desc: 'Generación de prototipos funcionales desde lenguaje natural.' },
                        { name: 'Vercel v0', tag: 'UI/UX', desc: 'Generación de componentes React/Next.js con diseño profesional.' }
                      ].map((tool, idx) => (
                        <div key={idx} className="bg-slate-800/50 rounded-xl p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-white font-medium">{tool.name}</span>
                            <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs rounded">{tool.tag}</span>
                          </div>
                          <p className="text-slate-500 text-sm">{tool.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Personalización */}
                  <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5">
                    <div className="flex items-center gap-3 mb-4">
                      <TrendingUp size={24} className="text-emerald-400" />
                      <h3 className="font-outfit font-semibold text-xl text-white">Personalización y recomendaciones</h3>
                    </div>
                    <p className="text-slate-500 text-sm mb-4">El producto correcto, para la persona correcta</p>
                    <div className="grid md:grid-cols-2 gap-4">
                      {[
                        { name: 'AWS Personalize', tag: 'ML Nativo', desc: 'Motor de ML de Amazon para recomendaciones de producto.' },
                        { name: 'Constructor.io', tag: 'Búsqueda', desc: 'Search & discovery con IA entrenada para e-commerce.' },
                        { name: 'Nosto', tag: 'Shopify', desc: 'Suite completa de personalización en tiempo real.' },
                        { name: 'Algolia NeuralSearch', tag: 'Híbrido', desc: 'Combina búsqueda por keywords con búsqueda semántica.' }
                      ].map((tool, idx) => (
                        <div key={idx} className="bg-slate-800/50 rounded-xl p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-white font-medium">{tool.name}</span>
                            <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-xs rounded">{tool.tag}</span>
                          </div>
                          <p className="text-slate-500 text-sm">{tool.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Atención al cliente */}
                  <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5">
                    <div className="flex items-center gap-3 mb-4">
                      <MessageSquare size={24} className="text-fuchsia-400" />
                      <h3 className="font-outfit font-semibold text-xl text-white">Atención al cliente e IA conversacional</h3>
                    </div>
                    <p className="text-slate-500 text-sm mb-4">Soporte 24/7 sin coste marginal por interacción</p>
                    <div className="grid md:grid-cols-2 gap-4">
                      {[
                        { name: 'Intercom Fin', tag: 'Líder', desc: 'Agente de IA para soporte basado en GPT-4.' },
                        { name: 'Tidio', tag: 'Pymes', desc: 'Chatbot con IA para tiendas pequeñas y medianas.' },
                        { name: 'Gorgias + IA', tag: 'E-commerce', desc: 'Helpdesk con automatización para Shopify/WooCommerce.' },
                        { name: 'Voiceflow', tag: 'Custom', desc: 'Constructor visual de agentes de IA conversacional.' }
                      ].map((tool, idx) => (
                        <div key={idx} className="bg-slate-800/50 rounded-xl p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-white font-medium">{tool.name}</span>
                            <span className="px-2 py-0.5 bg-fuchsia-500/20 text-fuchsia-400 text-xs rounded">{tool.tag}</span>
                          </div>
                          <p className="text-slate-500 text-sm">{tool.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Operaciones */}
                  <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5">
                    <div className="flex items-center gap-3 mb-4">
                      <BarChart3 size={24} className="text-orange-400" />
                      <h3 className="font-outfit font-semibold text-xl text-white">Operaciones, inventario y analytics</h3>
                    </div>
                    <p className="text-slate-500 text-sm mb-4">Decisiones con datos, no con intuición</p>
                    <div className="grid md:grid-cols-2 gap-4">
                      {[
                        { name: 'Inventory Planner', tag: 'Stock', desc: 'Previsión de demanda y recomendaciones de reposición.' },
                        { name: 'Triple Whale', tag: 'Analytics', desc: 'Dashboard con atribución multicanal e IA conversacional.' },
                        { name: 'Prisync', tag: 'Precios', desc: 'Monitoreo de precios de competidores con repricing automático.' },
                        { name: 'Klaviyo AI', tag: 'Marketing', desc: 'Email/SMS marketing con segmentación predictiva.' }
                      ].map((tool, idx) => (
                        <div key={idx} className="bg-slate-800/50 rounded-xl p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-white font-medium">{tool.name}</span>
                            <span className="px-2 py-0.5 bg-orange-500/20 text-orange-400 text-xs rounded">{tool.tag}</span>
                          </div>
                          <p className="text-slate-500 text-sm">{tool.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.section>

              {/* Hoja de Ruta */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mb-16"
              >
                <p className="text-violet-400 text-sm font-medium mb-2">Hoja de ruta</p>
                <h2 className="font-outfit font-bold text-3xl text-white mb-4">
                  Cómo implementar IA en tu tienda: un camino realista
                </h2>
                <p className="text-slate-400 mb-8">
                  La mayor trampa es intentar implementar todo a la vez. La adopción exitosa de IA en 
                  e-commerce sigue un patrón incremental: primero la base, luego la inteligencia.
                </p>

                <div className="space-y-4">
                  {[
                    { num: 1, title: 'Digitaliza y centraliza tus datos', desc: 'Antes que cualquier IA, necesitas datos limpios y accesibles. Conecta tu POS, ERP y CRM en una fuente única de verdad.' },
                    { num: 2, title: 'Automatiza el soporte básico', desc: 'El primer ROI visible y rápido. Configura un chatbot con las 20 preguntas más frecuentes de tu equipo de soporte.' },
                    { num: 3, title: 'Mejora la búsqueda y el descubrimiento', desc: 'Integra un motor de búsqueda semántico. El 30–40% de las visitas comienzan con una búsqueda interna.' },
                    { num: 4, title: 'Introduce recomendaciones de producto', desc: 'Con al menos 3–6 meses de datos, los modelos de recomendación empiezan a tener señal suficiente.' },
                    { num: 5, title: 'Optimiza operaciones con predicción', desc: 'Forecasting de demanda, alertas de rotura de stock, pricing dinámico. Impacto tangible en márgenes.' },
                    { num: 6, title: 'Itera con datos y experimenta continuamente', desc: 'La IA mejora con uso. Establece ciclos de revisión mensual. A/B testing es obligatorio, no opcional.' }
                  ].map((step, idx) => (
                    <div key={idx} className="flex gap-4 p-5 bg-slate-900/50 rounded-xl border border-white/5">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 flex items-center justify-center text-white font-bold">
                        {step.num}
                      </div>
                      <div>
                        <h4 className="font-semibold text-white mb-1">{step.title}</h4>
                        <p className="text-slate-400 text-sm">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.section>

              {/* Caso de Uso */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mb-16"
              >
                <p className="text-violet-400 text-sm font-medium mb-2">Caso de uso</p>
                <h2 className="font-outfit font-bold text-3xl text-white mb-6">
                  Tienda de moda mediana: de catálogo estático a experiencia personalizada
                </h2>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6">
                    <h4 className="text-red-400 font-semibold mb-4 flex items-center gap-2">
                      <AlertTriangle size={18} /> Antes de la implementación
                    </h4>
                    <ul className="space-y-3 text-slate-300 text-sm">
                      <li>• Búsqueda por palabras exactas — 42% de búsquedas sin resultados</li>
                      <li>• Soporte manual: 3 agentes respondiendo tickets 8h/día</li>
                      <li>• Recomendaciones estáticas de "más vendidos" para todos</li>
                      <li>• Inventario gestionado con Excel y pedidos reactivos</li>
                      <li>• Tiempo de desarrollo de nuevas features: 6–8 semanas</li>
                    </ul>
                  </div>

                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6">
                    <h4 className="text-emerald-400 font-semibold mb-4 flex items-center gap-2">
                      <CheckCircle size={18} /> Después de 6 meses con IA
                    </h4>
                    <ul className="space-y-3 text-slate-300 text-sm">
                      <li>• Algolia NeuralSearch: búsquedas sin resultado cayeron al 8%</li>
                      <li>• Tidio AI resuelve el 74% de tickets sin agente humano</li>
                      <li>• Nosto: +38% en ticket promedio con upsell personalizado</li>
                      <li>• Inventory Planner: reducción del 23% en over-stock</li>
                      <li>• Con Cursor AI y v0: ciclo de feature a 1–2 semanas</li>
                    </ul>
                    <div className="mt-4 pt-4 border-t border-emerald-500/20">
                      <p className="text-emerald-400 font-semibold">ROI positivo en el mes 4</p>
                    </div>
                  </div>
                </div>
              </motion.section>

              {/* Consideraciones */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mb-16"
              >
                <p className="text-violet-400 text-sm font-medium mb-2">Lo que nadie cuenta</p>
                <h2 className="font-outfit font-bold text-3xl text-white mb-6">
                  Consideraciones antes de lanzar
                </h2>

                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    { title: 'Calidad de datos, el cuello de botella real', desc: 'El 60% de los proyectos de IA fracasan por datos inconsistentes — no por el algoritmo.' },
                    { title: 'Privacidad y cumplimiento (RGPD)', desc: 'Toda recopilación debe cumplir el RGPD: consentimiento explícito, derecho al olvido.' },
                    { title: 'Dependencia de proveedores (vendor lock-in)', desc: 'Diseña con APIs intercambiables y mantén capas de abstracción.' },
                    { title: 'Gestión del cambio interno', desc: 'El equipo puede percibir la IA como amenaza. La comunicación es fundamental.' },
                    { title: 'Expectativas desajustadas', desc: 'La IA no es magia instantánea. Define KPIs realistas y horizontes temporales claros.' },
                    { title: 'Coste de mantenimiento a largo plazo', desc: 'Calcula el TCO a 24 meses, no solo la tarifa inicial.' }
                  ].map((item, idx) => (
                    <div key={idx} className="bg-slate-900/50 rounded-xl p-5 border border-white/5">
                      <h4 className="text-white font-semibold mb-2">{item.title}</h4>
                      <p className="text-slate-400 text-sm">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </motion.section>

              {/* Conclusión */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mb-12"
              >
                <div className="bg-gradient-to-br from-violet-600/20 to-fuchsia-600/20 rounded-2xl p-8 border border-violet-500/20 text-center">
                  <h2 className="font-outfit font-bold text-2xl md:text-3xl text-white mb-4">
                    La IA ya no es una ventaja competitiva — es el nuevo estándar
                  </h2>
                  <p className="text-slate-300 max-w-2xl mx-auto">
                    Las empresas que integran IA en sus apps web hoy estarán operando a una velocidad que 
                    sus competidores no podrán igualar en 2–3 años. El momento de empezar no es cuando el 
                    mercado lo exija — es ahora.
                  </p>
                </div>
              </motion.section>

              {/* Author */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="flex items-center gap-4 p-6 bg-slate-900/50 rounded-2xl border border-white/5"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 flex items-center justify-center text-white font-bold text-xl">
                  IM
                </div>
                <div>
                  <p className="text-white font-semibold">{blog.author}</p>
                  <p className="text-slate-400 text-sm">Especialista en E-commerce e Inteligencia Artificial</p>
                </div>
              </motion.div>
            </div>
          </div>
        </article>

        {/* CTA */}
        <section className="px-4 md:px-8 lg:px-16 mt-16">
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-br from-violet-600/20 to-fuchsia-600/20 rounded-3xl p-8 md:p-12 border border-violet-500/20 text-center">
              <h2 className="font-outfit font-bold text-2xl md:text-3xl text-white mb-4">
                ¿Quieres implementar IA en tu negocio?
              </h2>
              <p className="text-slate-300 mb-8 max-w-2xl mx-auto">
                En Destaca en Línea te ayudamos a integrar inteligencia artificial en tu estrategia de 
                marketing y ventas. Agenda una consultoría gratuita con nuestros expertos.
              </p>
              <Link
                to="/#contacto"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-semibold rounded-full transition-all"
              >
                Solicitar Consultoría Gratuita
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <ChatBot />
    </div>
  );
};

export default BlogDetailPage;
