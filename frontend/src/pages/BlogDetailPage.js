import { motion } from 'framer-motion';
import { Link, useParams } from 'react-router-dom';
import { Clock, ArrowLeft, ArrowRight, CheckCircle, AlertTriangle, MessageSquare, Search, Package, DollarSign, BarChart3, Bot, Code, TrendingUp, Users, Shield, Terminal, Cpu, FileText, Calendar, Briefcase, Building, Zap, Settings, Database, GitBranch, Award, Lightbulb, Target, Layers, RefreshCw } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ChatBot from '@/components/ChatBot';
import { useEffect } from 'react';

// Blog content metadata
const blogContent = {
  'claude-code-empresas-rrhh': {
    title: 'Claude Code para Empresas',
    subtitle: 'Cómo Claude Code transforma el desarrollo de aplicaciones web empresariales y automatiza procesos de Recursos Humanos en grandes equipos.',
    author: 'Iván Marcelo Flores Bejarano',
    date: '20 de Mayo, 2026',
    readTime: '15 min de lectura',
    category: 'IA Empresarial',
    tags: ['Claude Code', 'Anthropic', 'RRHH', 'Automatización', 'Apps Empresariales'],
    type: 'claude-code'
  },
  'ia-ecommerce-automatiza-escala-vende': {
    title: 'IA que vende productos reales',
    subtitle: 'Cómo la inteligencia artificial transforma el desarrollo de apps web para empresas que comercializan productos físicos — desde el primer clic hasta la puerta del cliente.',
    author: 'Iván Marcelo Flores Bejarano',
    date: '15 de Marzo, 2026',
    readTime: '12 min de lectura',
    category: 'E-commerce',
    tags: ['Apps web', 'Automatización', 'E-commerce', 'IA Generativa'],
    type: 'ecommerce'
  }
};

// Claude Code Content Component
const ClaudeCodeContent = ({ author }) => (
  <>
    {/* Introducción */}
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="mb-16"
    >
      <p className="text-violet-400 text-sm font-medium mb-2">Introducción</p>
      <h2 className="font-outfit font-bold text-3xl text-white mb-6">
        El nuevo estándar en desarrollo empresarial
      </h2>
      
      <p className="text-slate-300 leading-relaxed mb-6">
        En 2026, la adopción de herramientas de inteligencia artificial para desarrollo de software ha pasado 
        de ser una ventaja competitiva a convertirse en el estándar de la industria. <strong className="text-white">Claude Code</strong>, 
        la herramienta de codificación agéntica desarrollada por Anthropic, está liderando esta transformación 
        en el sector empresarial.
      </p>

      <p className="text-slate-300 leading-relaxed mb-6">
        De acuerdo con encuestas recientes, más del <strong className="text-white">75% de las empresas</strong> ya utilizan 
        Claude Code en sus flujos de trabajo de desarrollo. Esta adopción masiva no es casual: las organizaciones 
        que han implementado esta tecnología reportan incrementos significativos en productividad y calidad de código.
      </p>

      {/* Mini stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-8">
        {[
          { value: '75%', label: 'Empresas ya usan Claude Code en 2026' },
          { value: '3x', label: 'Productividad con formación estructurada' },
          { value: '40%', label: 'Reducción en bugs de producción' },
          { value: '60%', label: 'Menos tiempo en tareas repetitivas' }
        ].map((stat, idx) => (
          <div key={idx} className="bg-slate-800/50 rounded-xl p-4 text-center">
            <p className="text-violet-400 font-bold text-2xl">{stat.value}</p>
            <p className="text-slate-500 text-xs mt-1">{stat.label}</p>
          </div>
        ))}
      </div>
    </motion.section>

    {/* Qué es Claude Code */}
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="mb-16"
    >
      <p className="text-violet-400 text-sm font-medium mb-2">Fundamentos</p>
      <h2 className="font-outfit font-bold text-3xl text-white mb-6">
        ¿Qué es Claude Code y por qué está revolucionando el desarrollo?
      </h2>

      <p className="text-slate-300 leading-relaxed mb-6">
        Claude Code es una herramienta de <strong className="text-white">codificación agéntica</strong> que permite a los desarrolladores 
        delegar tareas completas de programación a la IA. A diferencia de los asistentes de código tradicionales 
        que solo completan líneas, Claude Code puede planificar, ejecutar y verificar proyectos completos 
        de forma autónoma.
      </p>

      <div className="grid md:grid-cols-3 gap-4 my-8">
        {[
          { icon: Terminal, title: 'Ejecución Autónoma', desc: 'Ejecuta comandos y scripts directamente en tu entorno de desarrollo' },
          { icon: GitBranch, title: 'Control de Versiones', desc: 'Gestiona branches, commits y pull requests automáticamente' },
          { icon: Shield, title: 'Seguridad Integrada', desc: 'Análisis de vulnerabilidades y mejores prácticas en tiempo real' }
        ].map((item, idx) => (
          <div key={idx} className="bg-slate-900/50 rounded-xl p-5 border border-white/5">
            <item.icon size={24} className="text-violet-400 mb-3" />
            <h4 className="text-white font-semibold mb-2">{item.title}</h4>
            <p className="text-slate-400 text-sm">{item.desc}</p>
          </div>
        ))}
      </div>
    </motion.section>

    {/* Capacidades Clave */}
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="mb-16"
    >
      <p className="text-violet-400 text-sm font-medium mb-2">Capacidades</p>
      <h2 className="font-outfit font-bold text-3xl text-white mb-8">
        Capacidades clave para desarrollo web empresarial
      </h2>

      <div className="space-y-6">
        {[
          {
            num: '01',
            title: 'Desarrollo Full-Stack Asistido',
            desc: 'Claude Code puede construir aplicaciones completas desde cero, incluyendo frontend (React, Vue, Angular), backend (Node.js, Python, Go) y configuración de bases de datos. El desarrollador actúa como supervisor estratégico.',
            icon: Layers
          },
          {
            num: '02',
            title: 'Refactorización Inteligente',
            desc: 'Análisis automático de código legacy para identificar oportunidades de mejora, eliminación de código muerto y aplicación de patrones de diseño modernos sin romper funcionalidad existente.',
            icon: RefreshCw
          },
          {
            num: '03',
            title: 'Testing Automatizado',
            desc: 'Generación de tests unitarios, de integración y end-to-end. Claude Code analiza el código y crea suites de testing completas que cubren casos edge y escenarios de error.',
            icon: CheckCircle
          },
          {
            num: '04',
            title: 'Documentación Automática',
            desc: 'Generación de documentación técnica, comentarios de código, README files y diagramas de arquitectura que se mantienen sincronizados con el código.',
            icon: FileText
          },
          {
            num: '05',
            title: 'DevOps y CI/CD',
            desc: 'Configuración de pipelines de integración continua, dockerización de aplicaciones, configuración de Kubernetes y gestión de infraestructura como código.',
            icon: Settings
          },
          {
            num: '06',
            title: 'Debugging Asistido',
            desc: 'Análisis de stack traces, identificación de root causes y propuesta de soluciones. Claude Code puede ejecutar pruebas de hipótesis automáticamente.',
            icon: Zap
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
    </motion.section>

    {/* RRHH Section */}
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="mb-16"
    >
      <p className="text-violet-400 text-sm font-medium mb-2">Aplicación en RRHH</p>
      <h2 className="font-outfit font-bold text-3xl text-white mb-4">
        Automatización de Recursos Humanos con Claude Code
      </h2>
      <p className="text-slate-400 mb-8">
        Uno de los casos de uso más impactantes de Claude Code en entornos empresariales es la automatización 
        de procesos de Recursos Humanos mediante el desarrollo de aplicaciones internas personalizadas.
      </p>

      <div className="space-y-8">
        {/* Reclutamiento */}
        <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5">
          <div className="flex items-center gap-3 mb-4">
            <Users size={24} className="text-emerald-400" />
            <h3 className="font-outfit font-semibold text-xl text-white">Sistemas de Reclutamiento Inteligente</h3>
          </div>
          <p className="text-slate-400 mb-4">
            Claude Code puede desarrollar portales de empleo completos con funcionalidades avanzadas.
          </p>
          <div className="grid md:grid-cols-2 gap-3">
            {[
              'Parsing automático de CVs y extracción de datos',
              'Matching de candidatos con posiciones usando NLP',
              'Chatbots de pre-screening que filtran candidatos',
              'Dashboards de métricas de reclutamiento en tiempo real',
              'Integración con LinkedIn y portales de empleo',
              'Automatización de comunicaciones con candidatos'
            ].map((item, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <CheckCircle size={16} className="text-emerald-400 mt-1 flex-shrink-0" />
                <span className="text-slate-300 text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Onboarding */}
        <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5">
          <div className="flex items-center gap-3 mb-4">
            <Briefcase size={24} className="text-blue-400" />
            <h3 className="font-outfit font-semibold text-xl text-white">Plataformas de Onboarding Digital</h3>
          </div>
          <p className="text-slate-400 mb-4">
            Sistemas completos para la incorporación de nuevos empleados.
          </p>
          <div className="grid md:grid-cols-2 gap-3">
            {[
              'Checklists interactivos de tareas de incorporación',
              'Módulos de e-learning personalizados por rol',
              'Firma digital de documentos y contratos',
              'Tours virtuales de la empresa y equipos',
              'Asignación automática de recursos (email, accesos)',
              'Seguimiento de progreso con alertas a managers'
            ].map((item, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <CheckCircle size={16} className="text-blue-400 mt-1 flex-shrink-0" />
                <span className="text-slate-300 text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Gestión del Desempeño */}
        <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5">
          <div className="flex items-center gap-3 mb-4">
            <BarChart3 size={24} className="text-fuchsia-400" />
            <h3 className="font-outfit font-semibold text-xl text-white">Gestión del Desempeño</h3>
          </div>
          <p className="text-slate-400 mb-4">
            Herramientas para evaluación continua y desarrollo profesional.
          </p>
          <div className="grid md:grid-cols-2 gap-3">
            {[
              'Sistemas de OKRs con tracking automático',
              'Evaluaciones 360° con análisis de sentimiento',
              'Planes de desarrollo personalizados con IA',
              'Alertas de riesgo de rotación basadas en patrones',
              'Análisis de competencias y gaps de skills',
              'Recomendaciones de formación personalizadas'
            ].map((item, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <CheckCircle size={16} className="text-fuchsia-400 mt-1 flex-shrink-0" />
                <span className="text-slate-300 text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>

    {/* Implementación */}
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="mb-16"
    >
      <p className="text-violet-400 text-sm font-medium mb-2">Implementación</p>
      <h2 className="font-outfit font-bold text-3xl text-white mb-4">
        Estrategia de implementación en grandes equipos
      </h2>
      <p className="text-slate-400 mb-8">
        La adopción exitosa de Claude Code en entornos empresariales requiere una estrategia estructurada.
      </p>

      <div className="space-y-4">
        {[
          { num: 1, title: 'Evaluación y Piloto', desc: 'Comenzar con un equipo pequeño (3-5 desarrolladores) en un proyecto no crítico. Medir métricas de productividad durante 4-6 semanas.' },
          { num: 2, title: 'Definición de Políticas', desc: 'Establecer guidelines claros sobre qué tipos de tareas delegar a Claude Code, políticas de revisión de código generado y protocolos de seguridad.' },
          { num: 3, title: 'Formación Estructurada', desc: 'Invertir en entrenamiento formal sobre prompt engineering y mejores prácticas. La diferencia entre usuarios novatos y expertos puede ser de 3x en productividad.' },
          { num: 4, title: 'Integración con Workflows', desc: 'Incorporar Claude Code en los flujos de CI/CD existentes. Configurar hooks de pre-commit para revisión automática y establecer estándares de calidad.' },
          { num: 5, title: 'Escalado Gradual', desc: 'Expandir a otros equipos basándose en learnings del piloto. Crear comunidades internas de práctica y champions de Claude Code.' },
          { num: 6, title: 'Medición Continua', desc: 'Establecer KPIs claros: tiempo de desarrollo, bugs en producción, satisfacción del desarrollador. Ajustar la estrategia basándose en datos.' }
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

    {/* ROI y Métricas */}
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="mb-16"
    >
      <p className="text-violet-400 text-sm font-medium mb-2">Resultados</p>
      <h2 className="font-outfit font-bold text-3xl text-white mb-6">
        ROI y métricas de éxito
      </h2>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6">
          <h4 className="text-emerald-400 font-semibold mb-4 flex items-center gap-2">
            <TrendingUp size={18} /> Métricas de Productividad
          </h4>
          <ul className="space-y-3 text-slate-300 text-sm">
            <li className="flex justify-between"><span>Velocidad de desarrollo</span> <span className="text-emerald-400 font-semibold">+45-60%</span></li>
            <li className="flex justify-between"><span>Tiempo de code review</span> <span className="text-emerald-400 font-semibold">-30%</span></li>
            <li className="flex justify-between"><span>Bugs en producción</span> <span className="text-emerald-400 font-semibold">-40%</span></li>
            <li className="flex justify-between"><span>Documentación generada</span> <span className="text-emerald-400 font-semibold">+200%</span></li>
          </ul>
        </div>

        <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-6">
          <h4 className="text-blue-400 font-semibold mb-4 flex items-center gap-2">
            <DollarSign size={18} /> Impacto Económico
          </h4>
          <ul className="space-y-3 text-slate-300 text-sm">
            <li className="flex justify-between"><span>ROI típico año 1</span> <span className="text-blue-400 font-semibold">250-400%</span></li>
            <li className="flex justify-between"><span>Ahorro en contratación</span> <span className="text-blue-400 font-semibold">20-30%</span></li>
            <li className="flex justify-between"><span>Reducción time-to-market</span> <span className="text-blue-400 font-semibold">-35%</span></li>
            <li className="flex justify-between"><span>Payback period</span> <span className="text-blue-400 font-semibold">3-4 meses</span></li>
          </ul>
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
      <p className="text-violet-400 text-sm font-medium mb-2">Consideraciones</p>
      <h2 className="font-outfit font-bold text-3xl text-white mb-6">
        Aspectos a tener en cuenta
      </h2>

      <div className="grid md:grid-cols-2 gap-4">
        {[
          { title: 'Seguridad y Compliance', desc: 'Evaluar que Claude Code cumpla con políticas de seguridad corporativas, especialmente en industrias reguladas (finanzas, salud).' },
          { title: 'Dependencia Tecnológica', desc: 'Mantener expertise interno en el equipo. Claude Code es una herramienta, no un reemplazo del conocimiento técnico.' },
          { title: 'Gestión del Cambio', desc: 'Comunicar claramente que la IA es un potenciador, no una amenaza. Involucrar a los desarrolladores en la adopción.' },
          { title: 'Costes de Licenciamiento', desc: 'Evaluar el modelo de pricing de Anthropic y calcular el TCO incluyendo formación y adaptación.' },
          { title: 'Calidad del Output', desc: 'Establecer procesos de revisión. El código generado debe cumplir los mismos estándares que el código humano.' },
          { title: 'Propiedad Intelectual', desc: 'Revisar las políticas de IP y asegurar que el código generado cumple con las licencias requeridas.' }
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
          Claude Code no es el futuro — es el presente
        </h2>
        <p className="text-slate-300 max-w-2xl mx-auto">
          Las empresas que adopten esta tecnología de forma estratégica hoy tendrán una ventaja 
          competitiva significativa. La pregunta ya no es si adoptar Claude Code, sino cómo 
          hacerlo de la manera más efectiva para tu organización.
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
        <p className="text-white font-semibold">{author}</p>
        <p className="text-slate-400 text-sm">Especialista en IA Empresarial y Transformación Digital</p>
      </div>
    </motion.div>
  </>
);

// E-commerce Content Component
const EcommerceContent = ({ author }) => (
  <>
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
            desc: 'Los asistentes de código basados en IA (GitHub Copilot, Cursor, Bolt) permiten a equipos pequeños construir funcionalidades en días que antes requerían semanas.',
            icon: Code
          },
          {
            num: '02',
            title: 'Personalización a escala individual',
            desc: 'Los motores de recomendación basados en ML analizan comportamiento de navegación, historial de compras y contexto en tiempo real para mostrar el producto correcto.',
            icon: TrendingUp
          },
          {
            num: '03',
            title: 'Automatización de la atención al cliente',
            desc: 'Un chatbot entrenado con el catálogo de productos puede resolver el 70–80% de las consultas frecuentes sin intervención humana, disponible 24/7.',
            icon: Bot
          },
          {
            num: '04',
            title: 'Gestión inteligente del inventario',
            desc: 'Los modelos predictivos cruzan datos de ventas históricas, tendencias estacionales y señales de demanda para anticipar necesidades de stock.',
            icon: Package
          },
          {
            num: '05',
            title: 'Precios dinámicos y optimización de márgenes',
            desc: 'Algoritmos de pricing ajustan precios en tiempo real según demanda, competencia y elasticidad del cliente.',
            icon: DollarSign
          },
          {
            num: '06',
            title: 'Búsqueda semántica y descubrimiento de producto',
            desc: 'Un motor semántico con embeddings vectoriales entiende la intención y devuelve resultados relevantes aunque las palabras exactas no coincidan.',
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
        <p className="text-white font-semibold">{author}</p>
        <p className="text-slate-400 text-sm">Especialista en E-commerce e Inteligencia Artificial</p>
      </div>
    </motion.div>
  </>
);

const BlogDetailPage = () => {
  const { slug } = useParams();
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
              {blog.type === 'claude-code' ? (
                <>
                  <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">Claude Code</span>{' '}
                  para Empresas
                </>
              ) : (
                <>
                  IA que{' '}
                  <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent italic">
                    vende
                  </span>{' '}
                  productos reales
                </>
              )}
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
              {blog.type === 'claude-code' ? (
                <>
                  <div className="bg-violet-500/10 border border-violet-500/20 rounded-2xl p-6">
                    <p className="text-slate-400 text-sm mb-2">Adopción en empresas</p>
                    <p className="text-violet-400 font-bold text-4xl mb-2">75%</p>
                    <p className="text-slate-500 text-sm">De empresas encuestadas ya usan Claude Code</p>
                    <div className="flex gap-2 mt-4">
                      <span className="px-2 py-1 bg-violet-500/20 text-violet-400 text-xs rounded">Claude Code</span>
                      <span className="px-2 py-1 bg-violet-500/20 text-violet-400 text-xs rounded">Enterprise</span>
                    </div>
                  </div>
                  <div className="bg-fuchsia-500/10 border border-fuchsia-500/20 rounded-2xl p-6">
                    <p className="text-slate-400 text-sm mb-2">Productividad con formación</p>
                    <p className="text-fuchsia-400 font-bold text-4xl mb-2">3x</p>
                    <p className="text-slate-500 text-sm">Mayor productividad con entrenamiento estructurado</p>
                    <div className="flex gap-2 mt-4">
                      <span className="px-2 py-1 bg-fuchsia-500/20 text-fuchsia-400 text-xs rounded">Prompt Engineering</span>
                      <span className="px-2 py-1 bg-fuchsia-500/20 text-fuchsia-400 text-xs rounded">Training</span>
                    </div>
                  </div>
                </>
              ) : (
                <>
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
                </>
              )}
            </motion.div>

            {/* Content */}
            <div className="prose prose-invert prose-lg max-w-none">
              {blog.type === 'claude-code' ? (
                <ClaudeCodeContent author={blog.author} />
              ) : (
                <EcommerceContent author={blog.author} />
              )}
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
