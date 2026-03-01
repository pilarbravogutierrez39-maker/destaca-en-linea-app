import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send } from 'lucide-react';

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      content: 'Hola, un placer saludarte. Soy el asistente de la agencia, ¿cómo puedo ayudarte hoy a escalar tu negocio?',
      time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationState, setConversationState] = useState('initial');
  const [userContext, setUserContext] = useState({});
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const consultiveResponses = {
    greeting: [
      'Para ofrecerte la mejor estrategia, permíteme conocer un poco más sobre tu negocio. ¿En qué sector opera tu empresa actualmente?',
      'Perfecto, para diseñar una estrategia efectiva necesito entender mejor tu situación. ¿Cuentas ya con una página web o tienda online, o necesitas que la desarrollemos desde cero?'
    ],
    servicios: {
      initial: 'Como Consultor Senior, mi objetivo es ayudarte a escalar. Para recomendarte la estrategia más efectiva, ¿qué objetivo es prioritario para ti ahora: visibilidad inmediata o construir una base de datos sólida de clientes potenciales?',
      detailed: `Excelente pregunta. Nuestra agencia se especializa en 4 pilares estratégicos:

🎯 **Estrategia de Captación Avanzada**
Utilizamos SEO Local de alto nivel y herramientas como Mailerfind para identificar a tu competencia y extraer prospectos reales en tu sector.

💬 **Conversión y Nutrición de Leads**
Implementamos Hostinger Reach para email marketing segmentado, apoyado en Copywriting profesional y análisis de datos. Cada correo cuenta.

🌐 **Infraestructura Digital Premium**
Desarrollamos desde Landings de alta conversión hasta plataformas complejas y tiendas con catálogo ilimitado, siempre enfocadas en que la venta sea rápida.

📊 **Publicidad y Automatización Inteligente**
Google Ads para dar tracción inmediata al SEO y automatización de procesos según la complejidad de tu negocio.

¿Alguno de estos pilares resuena más con tus necesidades actuales?`
    },
    inversion: `Como agencia europea especializada en PYMES, trabajamos con total transparencia.

Para que una estrategia de marketing sea realmente efectiva y veas un **retorno real en ventas**, recomendamos una **inversión mínima de 500€ mensuales**.

Esto no es un gasto, es una inversión en la **adquisición de nuevos clientes**. Nuestro enfoque está en el ROI: que cada euro invertido genere ingresos medibles.

¿Estarías interesado en una auditoría de marketing personalizada para identificar cómo podemos maximizar tu retorno?`,
    seo_local: `El SEO Local es fundamental para PYMES. Te ayudamos a:

📍 Posicionar tu negocio en búsquedas geográficas específicas
🔍 Identificar y captar clientes en tu zona con Mailerfind
📊 Superar a tu competencia local con estrategias probadas

¿Estas buscando captar clientes en una zona geográfica específica o a nivel nacional?`,
    web_development: `Nuestra infraestructura digital es de nivel premium:

✨ Landings de alta conversión optimizadas para cada campaña
🛒 Tiendas online con catálogo ilimitado y pago rápido
🤖 Automatización integrada para reducir trabajo manual
📱 Diseño responsive y rápido en todos los dispositivos

¿Ya tienes un sitio web que necesita optimizarse o partimos desde cero?`,
    contacto: `Perfecto. El siguiente paso es una **auditoría de marketing personalizada** donde:

1️⃣ Analizaremos tu situación digital actual
2️⃣ Identificaremos oportunidades de crecimiento
3️⃣ Diseñaremos una estrategia específica para tu sector

Puedes contactarnos:
📞 **Teléfono**: +34 611 436 663
✉️ **Email**: info@destacaenlinea.com
📱 **WhatsApp**: Respuesta inmediata

¿Prefieres que te llamemos o prefieres agendar una videollamada?`
  };

  const analyzeMessage = (message) => {
    const lower = message.toLowerCase();
    
    if (lower.match(/servicio|servicios|qué ofrecen|que hacen|pilares/)) {
      return conversationState === 'services_asked' ? 'servicios.detailed' : 'servicios.initial';
    }
    if (lower.match(/precio|precios|costo|coste|cuanto|cuánto|tarifa|inversión|presupuesto/)) {
      return 'inversion';
    }
    if (lower.match(/seo|local|geográfic|zona|ubicación/)) {
      return 'seo_local';
    }
    if (lower.match(/web|página|sitio|landing|tienda|ecommerce|desarrollo/)) {
      return 'web_development';
    }
    if (lower.match(/contacto|contactar|llamar|hablar|reunión|auditoría|agendar/)) {
      return 'contacto';
    }
    if (lower.match(/gracias|ok|vale|perfecto|entendido/)) {
      return 'thanks';
    }
    
    return 'general';
  };

  const getBotResponse = (userMessage) => {
    const category = analyzeMessage(userMessage);
    
    if (category === 'thanks') {
      return '¡Perfecto! Si necesitas profundizar en algún aspecto o tienes alguna pregunta, estoy aquí para ayudarte. También puedes solicitar directamente una auditoría gratuita. 😊';
    }
    
    if (category === 'servicios.initial') {
      setConversationState('services_asked');
      return consultiveResponses.servicios.initial;
    }
    
    if (category === 'servicios.detailed') {
      return consultiveResponses.servicios.detailed;
    }
    
    if (category === 'inversion') {
      return consultiveResponses.inversion;
    }
    
    if (category === 'seo_local') {
      return consultiveResponses.seo_local;
    }
    
    if (category === 'web_development') {
      return consultiveResponses.web_development;
    }
    
    if (category === 'contacto') {
      return consultiveResponses.contacto;
    }
    
    if (conversationState === 'initial') {
      const randomGreeting = consultiveResponses.greeting[Math.floor(Math.random() * consultiveResponses.greeting.length)];
      setConversationState('gathering_info');
      return randomGreeting;
    }
    
    return `Entiendo tu consulta. Como consultor, me gustaría conocer mejor tu situación para ofrecerte la solución más adecuada.\n\nPuedo ayudarte con:\n• Estrategias de captación (SEO Local + Mailerfind)\n• Conversión y email marketing (Hostinger Reach)\n• Desarrollo web y tiendas online\n• Google Ads y automatización\n\nTambién puedes contactarnos directamente:\n📞 +34 611 436 663\n✉️ info@destacaenlinea.com\n\n¿Sobre qué aspecto te gustaría profundizar?`;
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = {
      role: 'user',
      content: input,
      time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const botResponse = {
        role: 'bot',
        content: getBotResponse(input),
        time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="mb-4 w-96 h-[550px] bg-slate-900 rounded-2xl shadow-2xl border border-white/10 flex flex-col overflow-hidden"
          >
            <div className="bg-gradient-to-r from-violet-600 to-fuchsia-600 p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <MessageCircle size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Consultor Senior</h3>
                  <p className="text-xs text-white/80">Asesor de Crecimiento</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20 rounded-full p-1 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                      message.role === 'user'
                        ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white'
                        : 'bg-slate-800 text-slate-200'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-line leading-relaxed">{message.content}</p>
                    <p className="text-xs opacity-60 mt-1">{message.time}</p>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-slate-800 rounded-2xl px-4 py-3">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-white/10">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Escribe tu consulta..."
                  className="flex-1 bg-slate-800 text-white rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim()}
                  className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-full w-10 h-10 flex items-center justify-center transition-all"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg hover:shadow-xl transition-all"
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </motion.button>
    </div>
  );
};

export default ChatBot;