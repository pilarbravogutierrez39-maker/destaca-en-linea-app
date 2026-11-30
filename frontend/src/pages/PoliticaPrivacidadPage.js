import { motion } from 'framer-motion';
import { useSeo } from '@/lib/seo';
import { ArrowLeft, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ChatBot from '@/components/ChatBot';

const PoliticaPrivacidadPage = () => {
  useSeo({
    title: 'Política de Privacidad | Destaca en Línea',
    description: 'Política de privacidad y protección de datos de DESTACA EN LINEA LLC conforme al RGPD y la LOPDGDD.',
    path: '/politica-privacidad',
  });

  return (
    <div className="brand-view min-h-screen" data-testid="privacy-page">
      <Navbar />
      
      <div className="brand-page-heading pb-24">
        <div className="max-w-4xl mx-auto px-6 md:px-12">
          <Link to="/" className="inline-flex items-center space-x-2 text-violet-400 hover:text-violet-300 mb-8" data-testid="privacy-home-link">
            <ArrowLeft size={20} />
            <span>Volver al inicio</span>
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <div className="w-16 h-16 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 flex items-center justify-center mb-6">
              <Shield size={32} className="text-white" />
            </div>
            <h1 className="brand-detail-title font-outfit font-bold text-5xl md:text-6xl text-white mb-6">
              Política de Privacidad
            </h1>
            <p className="text-slate-400">Última actualización: 26 de Marzo de 2026</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="prose prose-invert prose-lg max-w-none space-y-8"
          >
            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">1. Identificación del Responsable</h2>
              <p className="text-slate-300 leading-relaxed">
                En cumplimiento del Reglamento (UE) 2016/679 del Parlamento Europeo y del Consejo de 27 de abril de 2016 relativo a la protección de las personas físicas en lo que respecta al tratamiento de datos personales (RGPD) y la Ley Orgánica 3/2018, de 5 de diciembre, de Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD), se informa:
              </p>
              <div className="bg-slate-900/50 border border-white/5 rounded-xl p-6 my-6">
                <p className="text-slate-300 mb-2"><strong className="text-white">Responsable:</strong> Destaca en Línea</p>
                <p className="text-slate-300 mb-2"><strong className="text-white">Email:</strong> info@destacaenlinea.com</p>
                <p className="text-slate-300"><strong className="text-white">Teléfono:</strong> +34 611 436 663</p>
              </div>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">2. Datos que Recopilamos</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                A través de nuestro sitio web y formularios de contacto, podemos recopilar los siguientes datos personales:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300">
                <li>Nombre y apellidos</li>
                <li>Dirección de correo electrónico</li>
                <li>Teléfono de contacto</li>
                <li>Nombre de la empresa</li>
                <li>Sitio web corporativo</li>
                <li>Preferencias de servicios e información sobre presupuesto</li>
                <li>Dirección IP y datos de navegación (mediante cookies)</li>
              </ul>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">3. Finalidad del Tratamiento</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                Los datos personales proporcionados serán utilizados para las siguientes finalidades:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300">
                <li>Responder a consultas y solicitudes de información</li>
                <li>Gestionar solicitudes de presupuesto y propuestas comerciales</li>
                <li>Enviar comunicaciones comerciales sobre nuestros servicios (solo con consentimiento previo)</li>
                <li>Mejorar nuestros servicios y la experiencia del usuario</li>
                <li>Cumplir con obligaciones legales</li>
              </ul>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">4. Base Legal del Tratamiento</h2>
              <p className="text-slate-300 leading-relaxed">
                El tratamiento de sus datos personales se fundamenta en:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300 mt-4">
                <li><strong className="text-white">Consentimiento:</strong> Al completar nuestro formulario de contacto, usted acepta expresamente el tratamiento de sus datos para las finalidades indicadas.</li>
                <li><strong className="text-white">Interés legítimo:</strong> Para el envío de comunicaciones comerciales relacionadas con servicios similares a los solicitados.</li>
                <li><strong className="text-white">Ejecución contractual:</strong> Para la gestión de servicios contratados.</li>
              </ul>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">5. Destinatarios de los Datos</h2>
              <p className="text-slate-300 leading-relaxed">
                Sus datos personales no serán cedidos a terceros, salvo:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300 mt-4">
                <li>Obligación legal</li>
                <li>Proveedores de servicios necesarios para la prestación de nuestros servicios (hosting, plataformas de email marketing), que actúan como encargados de tratamiento</li>
                <li>Con su consentimiento explícito previo</li>
              </ul>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">6. Conservación de los Datos</h2>
              <p className="text-slate-300 leading-relaxed">
                Sus datos personales se conservarán:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300 mt-4">
                <li>Durante el tiempo necesario para atender su solicitud</li>
                <li>Mientras exista una relación contractual</li>
                <li>Durante los plazos legales de prescripción de responsabilidades</li>
                <li>Hasta que solicite su supresión</li>
              </ul>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">7. Derechos del Usuario</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                De conformidad con el RGPD y la LOPDGDD, usted tiene derecho a:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300">
                <li><strong className="text-white">Acceso:</strong> Conocer qué datos personales estamos tratando</li>
                <li><strong className="text-white">Rectificación:</strong> Corregir datos inexactos o incompletos</li>
                <li><strong className="text-white">Supresión:</strong> Solicitar la eliminación de sus datos (derecho al olvido)</li>
                <li><strong className="text-white">Oposición:</strong> Oponerse al tratamiento de sus datos</li>
                <li><strong className="text-white">Limitación:</strong> Solicitar la limitación del tratamiento</li>
                <li><strong className="text-white">Portabilidad:</strong> Recibir sus datos en formato estructurado</li>
                <li><strong className="text-white">No ser objeto de decisiones automatizadas:</strong> Incluyendo la elaboración de perfiles</li>
              </ul>
              <p className="text-slate-300 leading-relaxed mt-6">
                Para ejercer estos derechos, puede enviar un correo electrónico a <a href="mailto:info@destacaenlinea.com" className="text-violet-400 hover:text-violet-300" data-testid="privacy-rights-email">info@destacaenlinea.com</a> adjuntando copia de su DNI o documento identificativo.
              </p>
              <p className="text-slate-300 leading-relaxed mt-4">
                Además, tiene derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (AEPD) si considera que el tratamiento de sus datos vulnera la normativa vigente.
              </p>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">8. Medidas de Seguridad</h2>
              <p className="text-slate-300 leading-relaxed">
                Hemos implementado medidas técnicas y organizativas apropiadas para garantizar la seguridad de sus datos personales y protegerlos contra accesos no autorizados, pérdida accidental o destrucción, incluyendo:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300 mt-4">
                <li>Cifrado SSL/TLS en todas las comunicaciones</li>
                <li>Acceso restringido a datos personales</li>
                <li>Copias de seguridad periódicas</li>
                <li>Protección contra malware y ataques informáticos</li>
              </ul>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">9. Política de Cookies</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                Este sitio web utiliza cookies propias y de terceros para mejorar la experiencia de navegación y ofrecer contenidos de interés. En cumplimiento de la Ley 34/2002, de 11 de julio, de servicios de la sociedad de la información y de comercio electrónico (LSSI-CE), le informamos sobre las cookies que utilizamos:
              </p>
              
              <h3 className="font-outfit font-semibold text-xl text-white mb-3 mt-6">¿Qué son las cookies?</h3>
              <p className="text-slate-300 leading-relaxed">
                Las cookies son pequeños archivos de texto que se almacenan en su dispositivo cuando visita un sitio web. Permiten recordar sus preferencias y mejorar su experiencia de navegación.
              </p>
              
              <h3 className="font-outfit font-semibold text-xl text-white mb-3 mt-6">Tipos de cookies que utilizamos</h3>
              
              <div className="overflow-x-auto mt-4">
                <table className="w-full text-sm text-slate-300">
                  <thead className="bg-slate-800/50">
                    <tr>
                      <th className="text-left p-3 text-white font-semibold">Tipo</th>
                      <th className="text-left p-3 text-white font-semibold">Finalidad</th>
                      <th className="text-left p-3 text-white font-semibold">Duración</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    <tr>
                      <td className="p-3 font-medium text-violet-400">Necesarias</td>
                      <td className="p-3">Esenciales para el funcionamiento del sitio. Incluyen cookies de sesión y preferencias de consentimiento.</td>
                      <td className="p-3">Sesión / 1 año</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-medium text-violet-400">Analíticas</td>
                      <td className="p-3">Nos ayudan a entender cómo interactúan los visitantes con el sitio web (Google Analytics).</td>
                      <td className="p-3">2 años</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-medium text-violet-400">Marketing</td>
                      <td className="p-3">Utilizadas para mostrar anuncios relevantes y medir la efectividad de las campañas publicitarias.</td>
                      <td className="p-3">Variable</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              
              <h3 className="font-outfit font-semibold text-xl text-white mb-3 mt-6">Gestión de cookies</h3>
              <p className="text-slate-300 leading-relaxed mb-4">
                Puede configurar sus preferencias de cookies en cualquier momento haciendo clic en el icono de cookie que aparece en la esquina inferior izquierda de la pantalla, o configurando su navegador:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300">
                <li><a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:text-violet-300" data-testid="privacy-chrome-help">Chrome</a></li>
                <li><a href="https://support.mozilla.org/es/kb/habilitar-y-deshabilitar-cookies-sitios-web-rastrear-preferencias" target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:text-violet-300" data-testid="privacy-firefox-help">Firefox</a></li>
                <li><a href="https://support.apple.com/es-es/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:text-violet-300" data-testid="privacy-safari-help">Safari</a></li>
                <li><a href="https://support.microsoft.com/es-es/windows/eliminar-y-administrar-cookies-168dab11-0753-043d-7c16-ede5947fc64d" target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:text-violet-300" data-testid="privacy-edge-help">Edge</a></li>
              </ul>
              <p className="text-slate-300 leading-relaxed mt-4">
                Tenga en cuenta que desactivar ciertas cookies puede afectar la funcionalidad del sitio web.
              </p>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">10. Modificaciones</h2>
              <p className="text-slate-300 leading-relaxed">
                Nos reservamos el derecho a modificar esta Política de Privacidad para adaptarla a cambios legislativos o en nuestras prácticas empresariales. Le notificaremos cualquier cambio significativo a través de nuestro sitio web o por correo electrónico.
              </p>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">11. Contacto</h2>
              <p className="text-slate-300 leading-relaxed">
                Para cualquier consulta relacionada con esta Política de Privacidad, puede contactarnos en:
              </p>
              <div className="bg-slate-900/50 border border-white/5 rounded-xl p-6 my-6">
                <p className="text-slate-300 mb-2">Email: <a href="mailto:info@destacaenlinea.com" className="text-violet-400 hover:text-violet-300" data-testid="privacy-contact-email">info@destacaenlinea.com</a></p>
                <p className="text-slate-300">Teléfono: <a href="tel:+34611436663" className="text-violet-400 hover:text-violet-300" data-testid="privacy-contact-phone">+34 611 436 663</a></p>
              </div>
            </section>
          </motion.div>
        </div>
      </div>

      <Footer />
      <ChatBot />
    </div>
  );
};

export default PoliticaPrivacidadPage;