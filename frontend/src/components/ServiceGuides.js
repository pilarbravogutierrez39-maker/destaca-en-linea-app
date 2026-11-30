import { motion } from 'framer-motion';
import { useState } from 'react';
import { 
  Mail, Send, Filter, Clock, Gift, CheckCircle, XCircle, 
  MousePointer, ShoppingCart, Target, TrendingUp, Zap,
  Globe, Bot, Search, BarChart3, Smartphone,
  CreditCard, Package, ArrowRight, Percent,
  Workflow, Database, RefreshCw, MessageSquare,
  Users, Rocket, LineChart, Layers
} from 'lucide-react';

// ==========================================
// EMAIL MARKETING INTERACTIVE COMPONENT
// ==========================================
export const EmailMarketingGuide = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [hoveredItem, setHoveredItem] = useState(null);

  const tabs = [
    { title: 'Subject Lines', icon: Mail },
    { title: 'Carrito Abandonado', icon: ShoppingCart },
    { title: 'Anatomía Email', icon: Send }
  ];

  const spamTriggers = [
    { text: '¡¡¡GANAR DINERO!!!', bad: true },
    { text: 'GRATIS AHORA', bad: true },
    { text: '😍😍😍😍😍', bad: true },
    { text: 'TODO EN MAYÚSCULAS', bad: true },
  ];

  const goodSubjects = [
    { text: '[Nombre], te perdiste esto...', type: 'Curiosidad' },
    { text: 'Tu carrito te espera 🛒', type: 'Personalización' },
    { text: 'Solo 2 horas: -30%', type: 'Urgencia' },
  ];

  const cartFlow = [
    { time: '1 hora', icon: Clock, title: 'Recordatorio', desc: '¿Te olvidaste de algo?' },
    { time: '24 horas', icon: Gift, title: 'Incentivo', desc: 'Descuento o envío gratis' },
  ];

  const emailParts = [
    { name: 'Asunto', desc: 'Personalizado + Urgencia', color: 'violet' },
    { name: 'Preheader', desc: 'Complementa el asunto', color: 'fuchsia' },
    { name: 'Imagen', desc: 'Visual impactante', color: 'pink' },
    { name: 'CTA', desc: 'Claro y visible', color: 'purple' },
    { name: 'Contenido', desc: 'Corto y beneficios', color: 'indigo' },
    { name: 'Footer', desc: 'Legal + Redes', color: 'slate' },
  ];

  return (
    <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/10">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {tabs.map((tab, idx) => (
          <button
            data-testid={`email-guide-tab-${idx}`}
            key={idx}
            onClick={() => setActiveTab(idx)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              activeTab === idx 
                ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white' 
                : 'bg-white/5 text-slate-400 hover:bg-white/10'
            }`}
          >
            <tab.icon size={16} />
            {tab.title}
          </button>
        ))}
      </div>

      {/* Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {activeTab === 0 && (
          <div className="space-y-6">
            <h4 className="text-lg font-semibold text-white">🎯 Subject Lines que Convierten</h4>
            
            {/* Bad examples */}
            <div>
              <p className="text-sm text-red-400 mb-3 flex items-center gap-2">
                <XCircle size={16} /> Evita estos triggers de SPAM:
              </p>
              <div className="grid grid-cols-2 gap-2">
                {spamTriggers.map((item, idx) => (
                  <motion.div
                    key={idx}
                    whileHover={{ scale: 1.02 }}
                    className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-300 text-sm"
                  >
                    {item.text}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Good examples */}
            <div>
              <p className="text-sm text-emerald-400 mb-3 flex items-center gap-2">
                <CheckCircle size={16} /> Ejemplos efectivos:
              </p>
              <div className="space-y-2">
                {goodSubjects.map((item, idx) => (
                  <motion.div
                    key={idx}
                    whileHover={{ scale: 1.02, x: 5 }}
                    className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3 flex justify-between items-center"
                  >
                    <span className="text-white">{item.text}</span>
                    <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-1 rounded-full">{item.type}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="bg-violet-500/10 border border-violet-500/30 rounded-lg p-4">
              <p className="text-violet-300 text-sm">💡 <strong>Tip:</strong> Mantén tus asuntos en menos de 50 caracteres para mejor visualización en móvil.</p>
            </div>
          </div>
        )}

        {activeTab === 1 && (
          <div className="space-y-6">
            <h4 className="text-lg font-semibold text-white">🛒 Flujo de Carrito Abandonado</h4>
            
            <div className="relative">
              {/* Timeline */}
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-violet-500 to-fuchsia-500" />
              
              {/* Trigger */}
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="relative flex items-center gap-4 mb-8"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 flex items-center justify-center z-10">
                  <ShoppingCart size={20} className="text-white" />
                </div>
                <div>
                  <p className="text-white font-medium">Cliente abandona carrito</p>
                  <p className="text-slate-400 text-sm">Se activa la automatización</p>
                </div>
              </motion.div>

              {/* Flow steps */}
              {cartFlow.map((step, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 * (idx + 1) }}
                  className="relative flex items-center gap-4 mb-8"
                >
                  <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-violet-500 flex items-center justify-center z-10">
                    <step.icon size={20} className="text-violet-400" />
                  </div>
                  <div className="flex-1 bg-slate-800/50 rounded-lg p-4 border border-white/10">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs bg-violet-500/20 text-violet-300 px-2 py-0.5 rounded-full">{step.time}</span>
                      <span className="text-white font-medium">{step.title}</span>
                    </div>
                    <p className="text-slate-400 text-sm">{step.desc}</p>
                  </div>
                </motion.div>
              ))}

              {/* Result */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 }}
                className="relative flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center z-10">
                  <CheckCircle size={20} className="text-white" />
                </div>
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-4 flex-1">
                  <p className="text-emerald-300 font-medium">¡Recuperación exitosa!</p>
                  <p className="text-slate-400 text-sm">Hasta 15% de carritos recuperados</p>
                </div>
              </motion.div>
            </div>
          </div>
        )}

        {activeTab === 2 && (
          <div className="space-y-6">
            <h4 className="text-lg font-semibold text-white">📧 Anatomía de un Email de Alta Conversión</h4>
            
            <div className="bg-slate-800/50 rounded-xl p-4 border border-white/10">
              {/* Email mockup */}
              <div className="space-y-3">
                {emailParts.map((part, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * idx }}
                    whileHover={{ scale: 1.02, x: 5 }}
                    onHoverStart={() => setHoveredItem(idx)}
                    onHoverEnd={() => setHoveredItem(null)}
                    className={`p-3 rounded-lg border transition-all cursor-pointer ${
                      hoveredItem === idx 
                        ? `bg-${part.color}-500/20 border-${part.color}-500/50` 
                        : 'bg-white/5 border-white/10'
                    }`}
                    style={{
                      backgroundColor: hoveredItem === idx ? 'var(--brand-surface-subtle)' : undefined,
                      borderColor: hoveredItem === idx ? 'var(--brand-action)' : undefined
                    }}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-white font-medium">{part.name}</span>
                      <span className="text-xs text-slate-400">{part.desc}</span>
                    </div>
                    {hoveredItem === idx && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-2 pt-2 border-t border-white/10"
                      >
                        <p className="text-sm text-violet-300">
                          {idx === 0 && 'Usa personalización: "[Nombre], tu oferta expira hoy"'}
                          {idx === 1 && '📝 Complementa con beneficio: "Ahorra 30% en favoritos"'}
                          {idx === 2 && '🖼️ Imagen relevante que conecte emocionalmente'}
                          {idx === 3 && '🎯 Botón grande, color contrastante, texto accionable'}
                          {idx === 4 && '📋 Máximo 3-4 líneas, enfocado en beneficios'}
                          {idx === 5 && '⚖️ Links legales, unsubscribe, redes sociales'}
                        </p>
                      </motion.div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

// ==========================================
// GOOGLE ADS INTERACTIVE COMPONENT
// ==========================================
export const GoogleAdsGuide = () => {
  const [activeSection, setActiveSection] = useState(0);
  const [negativeKeywords, setNegativeKeywords] = useState(['gratis', 'barato', 'usado']);
  const [showOptimized, setShowOptimized] = useState(false);

  const sections = [
    { title: 'Clics vs Ventas', icon: MousePointer },
    { title: 'Keywords Negativas', icon: Filter },
    { title: 'Estrategias de Puja', icon: Target }
  ];

  const biddingStrategies = [
    {
      name: 'Maximizar Conversiones',
      icon: TrendingUp,
      goal: 'Máximo volumen dentro del presupuesto',
      features: ['Optimización automática', 'Foco en volumen', 'Ideal para escalar'],
      color: 'violet'
    },
    {
      name: 'CPA Objetivo',
      icon: Target,
      goal: 'Controlar coste por adquisición',
      features: ['Puja inteligente', 'Foco en ROAS', 'Coste predecible'],
      color: 'emerald'
    }
  ];

  return (
    <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/10">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {sections.map((section, idx) => (
          <button
            data-testid={`ads-guide-tab-${idx}`}
            key={idx}
            onClick={() => setActiveSection(idx)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              activeSection === idx 
                ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white' 
                : 'bg-white/5 text-slate-400 hover:bg-white/10'
            }`}
          >
            <section.icon size={16} />
            {section.title}
          </button>
        ))}
      </div>

      <motion.div
        key={activeSection}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {activeSection === 0 && (
          <div className="space-y-6">
            <h4 className="text-lg font-semibold text-white">🎯 Mito vs Realidad: Clics vs Ventas</h4>
            
            <div className="grid md:grid-cols-2 gap-4">
              {/* Myth */}
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="bg-red-500/10 border border-red-500/30 rounded-xl p-5"
              >
                <div className="flex items-center gap-2 mb-3">
                  <XCircle className="text-red-400" size={20} />
                  <span className="text-red-400 font-medium">MITO</span>
                </div>
                <div className="text-center py-4">
                  <MousePointer size={40} className="text-red-400 mx-auto mb-2" />
                  <p className="text-3xl font-bold text-white">10,000</p>
                  <p className="text-slate-400">clics</p>
                </div>
                <p className="text-red-300 text-sm text-center">Más clics = Más ventas</p>
              </motion.div>

              {/* Reality */}
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-5"
              >
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle className="text-emerald-400" size={20} />
                  <span className="text-emerald-400 font-medium">REALIDAD</span>
                </div>
                <div className="text-center py-4">
                  <ShoppingCart size={40} className="text-emerald-400 mx-auto mb-2" />
                  <p className="text-3xl font-bold text-white">100</p>
                  <p className="text-slate-400">ventas rentables</p>
                </div>
                <p className="text-emerald-300 text-sm text-center">Clics cualificados = Ventas</p>
              </motion.div>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
              <p className="text-blue-300 text-sm">💡 <strong>Conclusión:</strong> El tráfico irrelevante no convierte. Enfócate en atraer clics de usuarios con intención de compra.</p>
            </div>
          </div>
        )}

        {activeSection === 1 && (
          <div className="space-y-6">
            <h4 className="text-lg font-semibold text-white">🔍 Hack de Keywords Negativas</h4>
            
            {/* Interactive demo */}
            <div className="bg-slate-800/50 rounded-xl p-5 border border-white/10">
              <p className="text-slate-400 text-sm mb-4">Anuncio: <span className="text-white font-medium">"Zapatos de Lujo"</span></p>
              
              {/* Negative keywords */}
              <div className="flex flex-wrap gap-2 mb-4">
                {negativeKeywords.map((kw, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="bg-red-500/20 text-red-300 px-3 py-1 rounded-full text-sm flex items-center gap-1"
                  >
                    <span>-{kw}</span>
                    <button
                      data-testid={`ads-remove-keyword-${idx}`}
                      aria-label={`Eliminar ${kw}`}
                      onClick={() => setNegativeKeywords(prev => prev.filter((_, i) => i !== idx))}
                      className="hover:text-red-100"
                    >
                      ×
                    </button>
                  </motion.span>
                ))}
                <button
                  data-testid="ads-add-keyword"
                  onClick={() => {
                    const options = ['segunda mano', 'imitación', 'oferta', 'descuento'];
                    const available = options.filter(o => !negativeKeywords.includes(o));
                    if (available.length > 0) {
                      setNegativeKeywords([...negativeKeywords, available[0]]);
                    }
                  }}
                  className="bg-white/5 text-slate-400 px-3 py-1 rounded-full text-sm hover:bg-white/10"
                >
                  + Añadir
                </button>
              </div>

              {/* Filter visualization */}
              <div className="flex items-center justify-center gap-4 py-4">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mb-2">
                    <Users size={24} className="text-red-400" />
                  </div>
                  <p className="text-xs text-slate-400">Tráfico sin filtrar</p>
                </div>
                
                <motion.div
                  animate={{ x: [0, 10, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  <ArrowRight className="text-slate-500" />
                </motion.div>
                
                <div className="w-12 h-12 rounded-lg bg-violet-500/20 flex items-center justify-center">
                  <Filter size={20} className="text-violet-400" />
                </div>
                
                <motion.div
                  animate={{ x: [0, 10, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5, delay: 0.3 }}
                >
                  <ArrowRight className="text-slate-500" />
                </motion.div>
                
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mb-2">
                    <Target size={24} className="text-emerald-400" />
                  </div>
                  <p className="text-xs text-slate-400">Tráfico cualificado</p>
                </div>
              </div>
            </div>

            <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-4">
              <p className="text-cyan-300 text-sm">💡 <strong>Resultado:</strong> Filtras búsquedas sin intención de compra y optimizas tu presupuesto publicitario.</p>
            </div>
          </div>
        )}

        {activeSection === 2 && (
          <div className="space-y-6">
            <h4 className="text-lg font-semibold text-white">⚡ Estrategias de Puja</h4>
            
            <div className="grid md:grid-cols-2 gap-4">
              {biddingStrategies.map((strategy, idx) => (
                <motion.div
                  key={idx}
                  whileHover={{ scale: 1.02, y: -5 }}
                  className={`bg-${strategy.color}-500/10 border border-${strategy.color}-500/30 rounded-xl p-5`}
                  style={{
                    backgroundColor: strategy.color === 'violet' ? 'var(--brand-surface-subtle)' : 'rgba(16, 185, 129, 0.1)',
                    borderColor: strategy.color === 'violet' ? 'var(--brand-border)' : 'rgba(16, 185, 129, 0.3)'
                  }}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{
                        backgroundColor: strategy.color === 'violet' ? 'var(--brand-surface-subtle)' : 'rgba(16, 185, 129, 0.2)'
                      }}
                    >
                      <strategy.icon size={24} style={{ color: strategy.color === 'violet' ? 'var(--brand-action)' : 'var(--ui-success)' }} />
                    </div>
                    <h5 className="text-white font-semibold">{strategy.name}</h5>
                  </div>
                  
                  <p className="text-slate-300 text-sm mb-4">{strategy.goal}</p>
                  
                  <ul className="space-y-2">
                    {strategy.features.map((feature, fIdx) => (
                      <li key={fIdx} className="flex items-center gap-2 text-sm text-slate-400">
                        <CheckCircle size={14} style={{ color: strategy.color === 'violet' ? 'var(--brand-action)' : 'var(--ui-success)' }} />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

// ==========================================
// WEB DEVELOPMENT INTERACTIVE COMPONENT
// ==========================================
export const WebDevGuide = () => {
  const [activeFeature, setActiveFeature] = useState(0);

  const features = [
    {
      icon: Bot,
      title: 'Chatbots IA',
      desc: 'Atención 24/7 automatizada',
      detail: 'Responde consultas, califica leads y agenda citas automáticamente.'
    },
    {
      icon: Search,
      title: 'SEO Automático',
      desc: 'Optimización continua',
      detail: 'Meta tags, sitemap y schema markup generados dinámicamente.'
    },
    {
      icon: BarChart3,
      title: 'Analytics Predictivo',
      desc: 'Comportamiento del usuario',
      detail: 'Predice acciones y personaliza la experiencia en tiempo real.'
    },
    {
      icon: Smartphone,
      title: 'Diseño Responsive',
      desc: 'Perfecto en cualquier dispositivo',
      detail: 'Optimizado para móvil con carga ultra rápida.'
    }
  ];

  const techStack = ['React', 'Next.js', 'Tailwind', 'Node.js', 'MongoDB', 'AI/ML'];

  return (
    <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/10" data-testid="web-guide">
      <h4 className="text-lg font-semibold text-white mb-6">🚀 Desarrollo Web Inteligente</h4>
      
      {/* Features grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {features.map((feature, idx) => (
          <motion.button
            key={idx}
            data-testid={`web-guide-feature-${idx}`}
            aria-pressed={activeFeature === idx}
            onClick={() => setActiveFeature(idx)}
            whileHover={{ y: -2 }}
            whileTap={{ y: 0 }}
            className={`p-4 rounded-xl text-left transition-all ${
              activeFeature === idx 
                ? 'bg-gradient-to-br from-fuchsia-600/20 to-pink-600/20 border border-fuchsia-500/50' 
                : 'bg-white/5 border border-white/10 hover:border-white/20'
            }`}
          >
            <feature.icon size={24} className={activeFeature === idx ? 'text-fuchsia-400' : 'text-slate-400'} />
            <p className="text-white font-medium text-sm mt-2">{feature.title}</p>
            <p className="text-slate-400 text-xs">{feature.desc}</p>
          </motion.button>
        ))}
      </div>

      {/* Active feature detail */}
      <motion.div
        key={activeFeature}
        data-testid="web-guide-active-detail"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-fuchsia-600/10 to-pink-600/10 rounded-xl p-5 border border-fuchsia-500/30 mb-6"
      >
        <div className="flex items-center gap-3 mb-3">
          {(() => {
            const Icon = features[activeFeature].icon;
            return <Icon size={28} className="text-fuchsia-400" />;
          })()}
          <h5 className="text-white font-semibold text-lg">{features[activeFeature].title}</h5>
        </div>
        <p className="text-slate-300">{features[activeFeature].detail}</p>
      </motion.div>

      {/* Tech stack */}
      <div>
        <p className="text-slate-400 text-sm mb-3">Stack tecnológico:</p>
        <div className="flex flex-wrap gap-2">
          {techStack.map((tech, idx) => (
            <motion.span
              key={idx}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white/5 text-slate-300 px-3 py-1 rounded-full text-sm border border-white/10"
            >
              {tech}
            </motion.span>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// ECOMMERCE INTERACTIVE COMPONENT
// ==========================================
export const EcommerceGuide = () => {
  const [cartItems] = useState([
    { name: 'Producto A', price: 49.99 },
    { name: 'Producto B', price: 29.99 }
  ]);
  const [showRecovery, setShowRecovery] = useState(false);

  const platforms = [
    { name: 'Shopify', color: '#006da8' },
    { name: 'WooCommerce', color: '#007f88' },
    { name: 'Custom', color: '#075985' }
  ];

  const features = [
    { icon: CreditCard, title: 'Pagos Seguros', desc: 'Múltiples pasarelas' },
    { icon: Package, title: 'Inventario', desc: 'Gestión automática' },
    { icon: Percent, title: 'Promociones', desc: 'Cupones y descuentos' },
    { icon: RefreshCw, title: 'Recuperación', desc: 'Carritos abandonados' }
  ];

  return (
    <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/10">
      <h4 className="text-lg font-semibold text-white mb-6">🛒 Tienda Online Completa</h4>
      
      {/* Platforms */}
      <div className="flex flex-wrap gap-3 mb-6" data-testid="ecommerce-platforms">
        {platforms.map((platform, idx) => (
          <motion.div
            key={idx}
            whileHover={{ y: -2 }}
            className="flex-1 basis-[140px] min-w-0 bg-white/5 rounded-xl p-4 text-center border border-white/10 hover:border-white/20"
            data-testid={`ecommerce-platform-${idx}`}
          >
            <div 
              className="w-10 h-10 rounded-lg mx-auto mb-2 flex items-center justify-center"
              style={{ backgroundColor: `${platform.color}20` }}
            >
              <ShoppingCart size={20} style={{ color: platform.color }} />
            </div>
            <p className="text-white text-sm font-medium">{platform.name}</p>
          </motion.div>
        ))}
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6" data-testid="ecommerce-features">
        {features.map((feature, idx) => (
          <motion.div
            key={idx}
            whileHover={{ y: -2 }}
            className="bg-white/5 rounded-lg p-4 border border-white/10 flex items-center gap-3 min-w-0"
            data-testid={`ecommerce-feature-${idx}`}
          >
            <div className="w-10 h-10 shrink-0 rounded-lg bg-emerald-500/20 flex items-center justify-center">
              <feature.icon size={20} className="text-emerald-400" />
            </div>
            <div>
              <p className="text-white text-sm font-medium">{feature.title}</p>
              <p className="text-slate-400 text-xs">{feature.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Cart recovery demo */}
      <div className="bg-gradient-to-br from-emerald-600/10 to-teal-600/10 rounded-xl p-5 border border-emerald-500/30">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <h5 className="text-white font-medium">Demo: Recuperación de Carrito</h5>
          <button
            data-testid="ecommerce-recovery-toggle"
            onClick={() => setShowRecovery(!showRecovery)}
            className="text-xs bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full hover:bg-emerald-500/30"
          >
            {showRecovery ? 'Reiniciar' : 'Simular abandono'}
          </button>
        </div>
        
        {showRecovery ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div className="bg-slate-800/50 rounded-lg p-3 border border-white/10">
              <p className="text-emerald-400 text-sm">📧 Email enviado:</p>
              <p className="text-white text-sm">"¡Olvidaste algo! Tu carrito te espera con un 10% de descuento"</p>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Tasa de recuperación promedio:</span>
              <span className="text-emerald-400 font-bold">12-15%</span>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-2">
            {cartItems.map((item, idx) => (
              <div key={idx} className="flex justify-between text-sm">
                <span className="text-slate-300">{item.name}</span>
                <span className="text-white">${item.price}</span>
              </div>
            ))}
            <div className="pt-2 border-t border-white/10 flex justify-between">
              <span className="text-slate-400">Total:</span>
              <span className="text-emerald-400 font-bold">${cartItems.reduce((a, b) => a + b.price, 0).toFixed(2)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ==========================================
// AUTOMATION INTERACTIVE COMPONENT
// ==========================================
export const AutomationGuide = () => {
  const [automationStep, setAutomationStep] = useState(0);

  const integrations = [
    { name: 'CRM', icon: Users, color: 'violet' },
    { name: 'Email', icon: Mail, color: 'blue' },
    { name: 'Social', icon: MessageSquare, color: 'pink' },
    { name: 'Analytics', icon: BarChart3, color: 'emerald' }
  ];

  const workflow = [
    { trigger: 'Nuevo lead en web', action: 'Crear contacto en CRM' },
    { trigger: 'Lead calificado', action: 'Enviar secuencia de emails' },
    { trigger: 'Email abierto', action: 'Notificar al comercial' },
    { trigger: 'Sin respuesta 3 días', action: 'Enviar recordatorio' }
  ];

  return (
    <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/10">
      <h4 className="text-lg font-semibold text-white mb-6">⚙️ Automatización Inteligente</h4>
      
      {/* Integrations */}
      <div className="flex flex-wrap justify-center gap-4 mb-8">
        {integrations.map((int, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            whileHover={{ scale: 1.1, y: -5 }}
            className="text-center"
          >
            <div 
              className="w-14 h-14 rounded-xl mx-auto mb-2 flex items-center justify-center"
              style={{
                backgroundColor: int.color === 'violet' ? 'var(--brand-surface-subtle)' :
                               int.color === 'blue' ? 'rgba(59, 130, 246, 0.2)' :
                               int.color === 'pink' ? '#d6eafa' :
                               'rgba(16, 185, 129, 0.2)'
              }}
            >
              <int.icon size={24} style={{
                color: int.color === 'violet' ? 'var(--brand-action)' :
                       int.color === 'blue' ? '#005b8d' :
                       int.color === 'pink' ? '#075985' :
                       'var(--ui-success)'
              }} />
            </div>
            <p className="text-slate-300 text-xs">{int.name}</p>
          </motion.div>
        ))}
      </div>

      {/* Connecting lines animation */}
      <div className="relative h-4 mb-6">
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="h-0.5 bg-gradient-to-r from-violet-500 via-blue-500 via-pink-500 to-emerald-500"
            initial={{ width: 0 }}
            animate={{ width: '80%' }}
            transition={{ duration: 1, delay: 0.5 }}
          />
        </motion.div>
      </div>

      {/* Workflow */}
      <div className="space-y-3">
        <p className="text-slate-400 text-sm mb-2">Ejemplo de workflow automatizado:</p>
        {workflow.map((step, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.15 }}
            onHoverStart={() => setAutomationStep(idx)}
            className={`flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer ${
              automationStep === idx 
                ? 'bg-slate-800/50 border-violet-500'
                : 'bg-white/5 border-white/10'
            }`}
          >
            <div className="w-8 h-8 shrink-0 rounded-lg bg-slate-800/50 flex items-center justify-center brand-link text-sm font-bold">
              {idx + 1}
            </div>
            <div className="flex-1 flex flex-wrap items-center gap-2 min-w-0">
              <span className="text-slate-400 text-sm">{step.trigger}</span>
              <ArrowRight size={14} className="brand-link shrink-0" />
              <span className="text-white text-sm">{step.action}</span>
            </div>
            {automationStep === idx && (
              <Zap size={16} className="brand-link shrink-0" />
            )}
          </motion.div>
        ))}
      </div>

      <div className="mt-6 bg-slate-800/50 border border-white/10 rounded-lg p-4">
        <p className="brand-ink text-sm">💡 <strong>Resultado:</strong> Reduce un 70% las tareas manuales y aumenta la velocidad de respuesta a leads.</p>
      </div>
    </div>
  );
};

// ==========================================
// SCALING INTERACTIVE COMPONENT  
// ==========================================
export const ScalingGuide = () => {
  const [activeFunnel, setActiveFunnel] = useState(null);

  const funnelStages = [
    { name: 'Visitantes', value: 10000, color: 'slate', width: '100%' },
    { name: 'Leads', value: 1000, color: 'violet', width: '60%' },
    { name: 'Oportunidades', value: 200, color: 'fuchsia', width: '35%' },
    { name: 'Clientes', value: 50, color: 'emerald', width: '20%' }
  ];

  const metrics = [
    { name: 'CAC', value: '$45', desc: 'Coste Adquisición', icon: Target },
    { name: 'LTV', value: '$580', desc: 'Valor de Vida', icon: TrendingUp },
    { name: 'ROAS', value: '4.2x', desc: 'Retorno Ads', icon: BarChart3 }
  ];

  return (
    <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/10">
      <h4 className="text-lg font-semibold text-white mb-6">📈 Escalamiento y Growth</h4>
      
      {/* Funnel visualization */}
      <div className="mb-8">
        <p className="text-slate-400 text-sm mb-4">Funnel de Conversión</p>
        <div className="space-y-2">
          {funnelStages.map((stage, idx) => (
            <motion.div
              key={idx}
              initial={{ width: 0 }}
              animate={{ width: stage.width }}
              transition={{ delay: idx * 0.2, duration: 0.5 }}
              onHoverStart={() => setActiveFunnel(idx)}
              onHoverEnd={() => setActiveFunnel(null)}
              className="relative cursor-pointer min-w-[170px] max-w-full"
              style={{ width: stage.width }}
            >
              <div 
                className={`h-12 rounded-lg flex items-center justify-between px-4 transition-all ${
                  activeFunnel === idx ? 'ring-2 ring-white/30' : ''
                }`}
                style={{
                  backgroundColor: stage.color === 'slate' ? 'rgba(100, 116, 139, 0.3)' :
                                 stage.color === 'violet' ? '#c8e6f5' :
                                 stage.color === 'fuchsia' ? '#9fd7ed' :
                                 'rgba(16, 185, 129, 0.3)'
                }}
              >
                <span className="text-white text-sm font-medium">{stage.name}</span>
                <span className="text-white/80 text-sm">{stage.value.toLocaleString()}</span>
              </div>
              {activeFunnel === idx && idx > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute -top-6 right-0 bg-white/10 text-white text-xs px-2 py-1 rounded"
                >
                  {((funnelStages[idx].value / funnelStages[idx-1].value) * 100).toFixed(0)}% conversión
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-3 gap-3">
        {metrics.map((metric, idx) => (
          <motion.div
            key={idx}
            whileHover={{ scale: 1.05, y: -3 }}
            className="bg-gradient-to-br from-indigo-600/10 to-violet-600/10 rounded-xl p-4 border border-indigo-500/30 text-center"
          >
            <metric.icon size={20} className="text-indigo-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{metric.value}</p>
            <p className="text-slate-400 text-xs">{metric.desc}</p>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 bg-indigo-500/10 border border-indigo-500/30 rounded-lg p-4">
        <p className="text-indigo-300 text-sm">💡 <strong>Meta:</strong> Optimiza cada etapa del funnel para maximizar el LTV y reducir el CAC progresivamente.</p>
      </div>
    </div>
  );
};
