import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Gift, CheckCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { isPrerender } from '@/lib/seo';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const ChatBot = () => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const [emailCaptured, setEmailCaptured] = useState(false);
  const messagesRef = useRef(null);
  const [initialized, setInitialized] = useState(false);

  // Initialize welcome message with translation
  useEffect(() => {
    if (!initialized) {
      setMessages([{
        role: 'bot',
        content: t('chatbot.welcome'),
        time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
      }]);
      setInitialized(true);
    }
  }, [t, initialized]);

  useEffect(() => {
    const box = messagesRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages, isTyping]);

  // Auto-open chat on first visit
  useEffect(() => {
    const hasOpenedBefore = localStorage.getItem('chatbot_opened');
    if (!hasOpenedBefore) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        localStorage.setItem('chatbot_opened', 'true');
      }, 2000); // Open after 2 seconds
      return () => clearTimeout(timer);
    }
  }, []);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = {
      role: 'user',
      content: input,
      time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    const userInput = input;
    setInput('');
    setIsTyping(true);

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userInput,
          session_id: sessionId
        })
      });

      if (!response.ok) {
        throw new Error('Error en la respuesta del servidor');
      }

      const data = await response.json();
      
      // Check if email was captured (lead magnet)
      if (data.email_captured) {
        setEmailCaptured(true);
        // Add a special message about the guide
        const guideMessage = {
          role: 'bot',
          content: data.response,
          time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
          isLeadCapture: true
        };
        setMessages(prev => [...prev, guideMessage]);
      } else {
        const botResponse = {
          role: 'bot',
          content: data.response,
          time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, botResponse]);
      }
    } catch {
      const errorResponse = {
        role: 'bot',
        content: 'Lo siento, ha ocurrido un error. Por favor, intenta de nuevo o contáctanos directamente al +34 611 436 663.',
        time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (isPrerender()) return null;

  return (
    <div className="brand-view brand-chat fixed bottom-4 right-4 flex flex-col items-end bg-transparent" data-testid="chatbot-widget">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="mb-3 w-[calc(100vw-2rem)] sm:w-96 h-[min(550px,calc(100dvh-6.5rem))] bg-slate-900 rounded-2xl shadow-2xl border border-white/10 flex flex-col overflow-hidden"
            data-testid="chatbot-panel"
          >
            <div className="brand-chat-header brand-dark p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <MessageCircle size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{t('chatbot.title')}</h3>
                  <p className="text-xs text-white/80" data-testid="chatbot-subtitle">{t('chatbot.subtitle')}</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20 rounded-lg p-3 transition-colors"
                aria-label="Cerrar chat"
                data-testid="chatbot-close-btn"
              >
                <X size={20} />
              </button>
            </div>

            <div ref={messagesRef} className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-4" data-testid="chatbot-messages">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    data-testid={`chatbot-message-${index}`}
                    className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                      message.role === 'user'
                        ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white'
                        : message.isLeadCapture
                        ? 'bg-gradient-to-r from-emerald-600/20 to-cyan-600/20 border border-emerald-500/30 text-slate-200'
                        : 'bg-slate-800 text-slate-200'
                    }`}
                  >
                    {message.isLeadCapture && (
                      <div className="flex items-center gap-2 mb-2 text-emerald-400">
                        <CheckCircle size={16} />
                        <span className="text-xs font-medium">Guía enviada a tu email</span>
                      </div>
                    )}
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
            </div>

            <div className="p-4 border-t border-white/10">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={t('chatbot.placeholder')}
                  className="flex-1 min-w-0 bg-slate-800 text-white rounded-full px-4 py-2 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                  data-testid="chatbot-input"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim()}
                    className="brand-button disabled:opacity-50 disabled:cursor-not-allowed w-12 h-12 !p-0 shrink-0"
                    aria-label="Enviar mensaje"
                  data-testid="chatbot-send-btn"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setIsOpen(!isOpen)}
        className="brand-button ml-auto"
        data-testid="chatbot-toggle-btn"
      >
        {isOpen ? (
          <>
            <X size={20} />
            <span className="font-semibold text-sm tracking-wide">{t('chatbot.closeChat')}</span>
          </>
        ) : (
          <>
            <MessageCircle size={20} />
            <span className="font-semibold text-sm tracking-wide">{t('chatbot.consultorIA')}</span>
          </>
        )}
      </motion.button>
    </div>
  );
};

export default ChatBot;