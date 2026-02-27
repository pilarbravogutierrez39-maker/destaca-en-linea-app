import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send } from 'lucide-react';

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      content: '¡Hola! Soy el asistente virtual de Destaca en Línea. ¿En qué puedo ayudarte hoy?',
      time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const faqData = {
    servicios: {
      keywords: ['servicio', 'servicios', 'qué ofrecen', 'que hacen'],
      response: 'Ofrecemos 6 servicios principales:\n\n1. 📧 Email Marketing - Captación y gestión de leads con Mailerfind\n2. 🎯 Google Ads - Campañas optimizadas con enfoque en ROI\n3. 🌐 Desarrollo Web con IA - Landing pages inteligentes\n4. 🛒 Tiendas Online - Soluciones ecommerce escalables\n5. ⚙️ Automatización - Workflows e integraciones\n6. 📈 Escalamiento - Estrategias de growth\n\n¿Te gustaría saber más sobre algún servicio en particular?'
    },
    precios: {
      keywords: ['precio', 'precios', 'costo', 'coste', 'cuanto', 'cuánto', 'tarifa', 'inversión'],
      response: 'Nuestros planes son personalizados según tus necesidades. La inversión mínima es de 500€/mes.\n\nPara un presupuesto exacto, te recomiendo:\n📞 Llamar al +34 611 436 663\n✉️ Escribir a info@destacaenlinea.com\n📝 Completar el formulario de contacto\n\n¿Quieres que te ayude con algo más?'
    },
    contacto: {
      keywords: ['contacto', 'contactar', 'llamar', 'hablar', 'comunicar'],
      response: 'Puedes contactarnos por:\n\n📞 Teléfono: +34 611 436 663\n✉️ Email: info@destacaenlinea.com\n📱 WhatsApp: Click en "WhatsApp Ahora"\n\n🕒 Respondemos en menos de 24 horas laborables.\n\n¿Prefieres que te ayude con alguna consulta específica?'
    },
    tiempo: {
      keywords: ['tiempo', 'cuánto tarda', 'cuando', 'plazo', 'resultados', 'demora'],
      response: 'Los plazos varían según el servicio:\n\n⚡ Google Ads - Resultados inmediatos\n📈 Email Marketing - 2-3 meses para optimización\n🌐 Desarrollo Web - 2-4 semanas\n🛒 Ecommerce - 4-6 semanas\n\nTe proporcionamos informes semanales para seguimiento. ¿Te interesa algún servicio en particular?'
    },
    casos: {
      keywords: ['casos', 'ejemplos', 'portfolio', 'proyectos', 'clientes'],
      response: 'Tenemos casos de éxito destacados:\n\n🎨 Pacha Tattoo (París) - +200% reservas online\n🔨 Reforma Express (Madrid) - 122 clientes satisfechos\n🎤 Okume Karaoke (Madrid) - ⭐️ 5 estrellas\n\nPuedes ver más detalles en la sección "Casos de Éxito" de nuestra web. ¿Quieres saber cómo podemos ayudarte?'
    },
    garantia: {
      keywords: ['garantía', 'garantia', 'segur', 'funciona', 'confiable'],
      response: 'Sí, ofrecemos garantía de resultados:\n\n✅ KPIs claros y objetivos medibles\n✅ Si no alcanzamos las métricas en 90 días, continuamos sin costo adicional\n✅ Contratos flexibles - puedes cancelar con 30 días de aviso\n\nNuestra meta es que te quedes por resultados, no por contrato. ¿Te gustaría agendar una llamada?'
    },
    proceso: {
      keywords: ['proceso', 'cómo funciona', 'como funciona', 'pasos', 'metodología'],
      response: 'Nuestro proceso en 4 pasos:\n\n1️⃣ Auditoría y Análisis - Evaluamos tu presencia digital\n2️⃣ Estrategia Personalizada - Plan adaptado a tus objetivos\n3️⃣ Implementación - Ejecutamos con precisión\n4️⃣ Optimización Continua - Monitoreamos y mejoramos el ROI\n\n¿Quieres empezar con una consultoría gratuita?'
    },
    horario: {
      keywords: ['horario', 'hora', 'disponible', 'cuándo'],
      response: 'Nuestro horario de atención:\n\n🕒 Lunes a Viernes: 9:00 - 18:00h\n📱 WhatsApp: Respuesta rápida en horario laboral\n✉️ Email: Respondemos en menos de 24h\n\n¿Necesitas algo urgente? Escríbenos por WhatsApp.'
    }
  };

  const getBotResponse = (userMessage) => {
    const messageLower = userMessage.toLowerCase();
    
    for (const [key, data] of Object.entries(faqData)) {
      if (data.keywords.some(keyword => messageLower.includes(keyword))) {
        return data.response;
      }
    }

    if (messageLower.includes('gracias') || messageLower.includes('ok') || messageLower.includes('vale')) {
      return '¡De nada! Estoy aquí para ayudarte. ¿Alguna otra pregunta? 😊';
    }

    return 'Entiendo tu consulta. Para darte una respuesta personalizada, te recomiendo:\n\n📞 Llamarnos al +34 611 436 663\n📱 Escribirnos por WhatsApp\n📝 Completar el formulario de contacto\n\nTambién puedo ayudarte con preguntas sobre: servicios, precios, casos de éxito, proceso, horarios, garantías. ¿Qué te gustaría saber?';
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
    }, 1000);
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
            className="mb-4 w-96 h-[500px] bg-slate-900 rounded-2xl shadow-2xl border border-white/10 flex flex-col overflow-hidden"
          >
            <div className="bg-gradient-to-r from-violet-600 to-fuchsia-600 p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <MessageCircle size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Asistente Virtual</h3>
                  <p className="text-xs text-white/80">Online ahora</p>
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
                    className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                      message.role === 'user'
                        ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white'
                        : 'bg-slate-800 text-slate-200'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-line">{message.content}</p>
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
                  placeholder="Escribe tu pregunta..."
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