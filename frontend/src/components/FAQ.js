import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { motion } from 'framer-motion';
import { HelpCircle } from 'lucide-react';

const faqs = [
  {
    pregunta: '¿Cómo funciona el proceso de trabajo?',
    respuesta: 'Comenzamos con una auditoría gratuita de tu presencia digital, luego diseñamos una estrategia personalizada, la implementamos y optimizamos continuamente los resultados. Todo el proceso es transparente y medirás resultados desde el día uno.',
  },
  {
    pregunta: '¿Cuánto tiempo tarda en verse resultados?',
    respuesta: 'Depende del servicio. Con Google Ads puedes ver tráfico inmediato, mientras que SEO y email marketing requieren 2-3 meses para resultados óptimos. Te proporcionamos informes semanales para que veas el progreso en tiempo real.',
  },
  {
    pregunta: '¿Cuál es la inversión mínima requerida?',
    respuesta: 'Ofrecemos planes desde 500€/mes adaptados a diferentes necesidades. La inversión exacta depende de tus objetivos, industria y alcance deseado. Agenda una llamada para un presupuesto personalizado.',
  },
  {
    pregunta: '¿Ofrecen garantía de resultados?',
    respuesta: 'Sí, trabajamos con KPIs claros y objetivos medibles. Si no alcanzamos las métricas acordadas en los primeros 90 días, continuamos trabajando sin costo adicional hasta lograrlas.',
  },
  {
    pregunta: '¿Puedo cancelar el servicio en cualquier momento?',
    respuesta: 'Sí, trabajamos con contratos flexibles. Puedes cancelar con 30 días de aviso previo. Nuestra meta es que quieras quedarte por los resultados, no por un contrato largo.',
  },
  {
    pregunta: '¿Qué diferencia a Destaca en Línea de otras agencias?',
    respuesta: 'Combinamos tecnología de IA con estrategia humana. Automatizamos procesos para reducir costos y enfocarnos en lo que realmente importa: generar resultados medibles. Además, respondemos en menos de 24 horas.',
  },
];

const FAQ = () => {
  return (
    <section id="faq" className="relative py-24 md:py-32 bg-slate-950/30" data-testid="faq-section">
      <div className="max-w-4xl mx-auto px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-violet-950/50 border border-violet-500/20 mb-6">
            <HelpCircle size={16} className="text-violet-400" />
            <span className="text-sm text-violet-300">Preguntas Frecuentes</span>
          </div>
          <h2 className="font-outfit font-bold text-4xl md:text-5xl tracking-tight mb-6" data-testid="faq-title">
            Resolvemos tus{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400">
              Dudas
            </span>
          </h2>
          <p className="text-lg md:text-xl leading-relaxed text-slate-300" data-testid="faq-subtitle">
            Todo lo que necesitas saber sobre nuestros servicios
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, delay: 0.2 }}
          data-testid="faq-accordion"
        >
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="rounded-2xl bg-slate-900/50 border border-white/5 px-8 py-2 hover:border-violet-500/30 transition-all duration-300"
                data-testid={`faq-item-${index}`}
              >
                <AccordionTrigger className="text-left font-outfit font-semibold text-lg text-white hover:text-violet-400 transition-colors">
                  {faq.pregunta}
                </AccordionTrigger>
                <AccordionContent className="text-slate-400 leading-relaxed pt-2">
                  {faq.respuesta}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
};

export default FAQ;