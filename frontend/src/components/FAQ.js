import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { motion } from 'framer-motion';
import { HelpCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const FAQ = () => {
  const { t, i18n } = useTranslation();

  // FAQs with translations - kept in Spanish as primary, translated versions can be added
  const faqs = i18n.language === 'es' ? [
    {
      pregunta: '¿Cómo funciona el proceso de trabajo?',
      respuesta: 'Comenzamos con una auditoría gratuita de tu presencia digital, luego diseñamos una estrategia personalizada, la implementamos y optimizamos continuamente los resultados.',
    },
    {
      pregunta: '¿Cuánto tiempo tarda en verse resultados?',
      respuesta: 'Depende del servicio. Con Google Ads puedes ver tráfico inmediato, mientras que SEO y email marketing requieren 2-3 meses para resultados óptimos.',
    },
    {
      pregunta: '¿Cuál es la inversión mínima requerida?',
      respuesta: 'Ofrecemos planes desde 500€/mes adaptados a diferentes necesidades. La inversión exacta depende de tus objetivos, industria y alcance deseado.',
    },
    {
      pregunta: '¿Ofrecen garantía de resultados?',
      respuesta: 'Sí, trabajamos con KPIs claros y objetivos medibles. Si no alcanzamos las métricas acordadas en los primeros 90 días, continuamos trabajando sin costo adicional.',
    },
    {
      pregunta: '¿Puedo cancelar el servicio en cualquier momento?',
      respuesta: 'Sí, trabajamos con contratos flexibles. Puedes cancelar con 30 días de aviso previo.',
    },
    {
      pregunta: '¿Qué diferencia a Destaca en Línea de otras agencias?',
      respuesta: 'Combinamos tecnología de IA con estrategia humana. Automatizamos procesos para reducir costos y enfocarnos en lo que realmente importa: generar resultados medibles.',
    },
  ] : [
    {
      pregunta: i18n.language === 'en' ? 'How does the work process work?' : i18n.language === 'fr' ? 'Comment fonctionne le processus de travail?' : i18n.language === 'zh' ? '工作流程是如何运作的？' : i18n.language === 'it' ? 'Come funziona il processo di lavoro?' : i18n.language === 'sv' ? 'Hur fungerar arbetsprocessen?' : i18n.language === 'ar' ? 'كيف تعمل عملية العمل؟' : 'How does the work process work?',
      respuesta: i18n.language === 'en' ? 'We start with a free audit of your digital presence, then we design a personalized strategy, implement it and continuously optimize the results.' : i18n.language === 'fr' ? 'Nous commençons par un audit gratuit de votre présence numérique, puis nous concevons une stratégie personnalisée.' : i18n.language === 'zh' ? '我们首先对您的数字存在进行免费审计，然后设计个性化策略并实施。' : i18n.language === 'it' ? 'Iniziamo con un audit gratuito della tua presenza digitale, poi progettiamo una strategia personalizzata.' : i18n.language === 'sv' ? 'Vi börjar med en gratis granskning av din digitala närvaro, sedan utformar vi en personlig strategi.' : i18n.language === 'ar' ? 'نبدأ بتدقيق مجاني لوجودك الرقمي، ثم نصمم استراتيجية مخصصة.' : 'We start with a free audit of your digital presence.',
    },
    {
      pregunta: i18n.language === 'en' ? 'How long does it take to see results?' : i18n.language === 'fr' ? 'Combien de temps faut-il pour voir des résultats?' : i18n.language === 'zh' ? '多长时间能看到效果？' : i18n.language === 'it' ? 'Quanto tempo ci vuole per vedere i risultati?' : i18n.language === 'sv' ? 'Hur lång tid tar det att se resultat?' : i18n.language === 'ar' ? 'كم من الوقت يستغرق لرؤية النتائج؟' : 'How long does it take to see results?',
      respuesta: i18n.language === 'en' ? 'It depends on the service. With Google Ads you can see traffic immediately, while SEO and email marketing require 2-3 months for optimal results.' : i18n.language === 'fr' ? 'Cela dépend du service. Avec Google Ads, vous pouvez voir du trafic immédiatement.' : i18n.language === 'zh' ? '这取决于服务类型。Google广告可以立即看到流量，而SEO和邮件营销需要2-3个月才能获得最佳效果。' : i18n.language === 'it' ? 'Dipende dal servizio. Con Google Ads puoi vedere traffico immediato.' : i18n.language === 'sv' ? 'Det beror på tjänsten. Med Google Ads kan du se trafik omedelbart.' : i18n.language === 'ar' ? 'يعتمد على الخدمة. مع إعلانات Google يمكنك رؤية حركة المرور فوراً.' : 'It depends on the service.',
    },
    {
      pregunta: i18n.language === 'en' ? 'What is the minimum investment required?' : i18n.language === 'fr' ? 'Quel est l\'investissement minimum requis?' : i18n.language === 'zh' ? '最低投资要求是多少？' : i18n.language === 'it' ? 'Qual è l\'investimento minimo richiesto?' : i18n.language === 'sv' ? 'Vilken är den minsta investeringen som krävs?' : i18n.language === 'ar' ? 'ما هو الحد الأدنى للاستثمار المطلوب؟' : 'What is the minimum investment required?',
      respuesta: i18n.language === 'en' ? 'We offer plans starting from €500/month adapted to different needs.' : i18n.language === 'fr' ? 'Nous proposons des plans à partir de 500€/mois adaptés à différents besoins.' : i18n.language === 'zh' ? '我们提供从500欧元/月起的计划，适应不同需求。' : i18n.language === 'it' ? 'Offriamo piani a partire da 500€/mese adattati a diverse esigenze.' : i18n.language === 'sv' ? 'Vi erbjuder planer från 500€/månad anpassade till olika behov.' : i18n.language === 'ar' ? 'نقدم خطط تبدأ من 500 يورو/شهر مكيفة لاحتياجات مختلفة.' : 'We offer plans starting from €500/month.',
    },
    {
      pregunta: i18n.language === 'en' ? 'Do you offer a results guarantee?' : i18n.language === 'fr' ? 'Offrez-vous une garantie de résultats?' : i18n.language === 'zh' ? '你们提供效果保证吗？' : i18n.language === 'it' ? 'Offrite una garanzia sui risultati?' : i18n.language === 'sv' ? 'Erbjuder ni resultatgaranti?' : i18n.language === 'ar' ? 'هل تقدمون ضمان للنتائج؟' : 'Do you offer a results guarantee?',
      respuesta: i18n.language === 'en' ? 'Yes, we work with clear KPIs and measurable goals. If we don\'t reach the agreed metrics in the first 90 days, we continue working at no additional cost.' : i18n.language === 'fr' ? 'Oui, nous travaillons avec des KPI clairs et des objectifs mesurables.' : i18n.language === 'zh' ? '是的，我们使用明确的KPI和可衡量的目标。如果前90天内未达到约定指标，我们将免费继续工作。' : i18n.language === 'it' ? 'Sì, lavoriamo con KPI chiari e obiettivi misurabili.' : i18n.language === 'sv' ? 'Ja, vi arbetar med tydliga KPI:er och mätbara mål.' : i18n.language === 'ar' ? 'نعم، نعمل بمؤشرات أداء واضحة وأهداف قابلة للقياس.' : 'Yes, we work with clear KPIs.',
    },
  ];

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
            <span className="text-sm text-violet-300">{t('faq.badge')}</span>
          </div>
          <h2 className="font-outfit font-bold text-4xl md:text-5xl tracking-tight mb-6" data-testid="faq-title">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400">
              {t('faq.title')}
            </span>
          </h2>
          <p className="text-lg md:text-xl leading-relaxed text-slate-300" data-testid="faq-subtitle">
            {t('faq.subtitle')}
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
