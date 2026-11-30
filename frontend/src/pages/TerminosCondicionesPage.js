import { motion } from 'framer-motion';
import { useSeo } from '@/lib/seo';
import { ArrowLeft, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ChatBot from '@/components/ChatBot';

const TerminosCondicionesPage = () => {
  useSeo({
    title: 'Términos y Condiciones | Destaca en Línea',
    description: 'Términos y condiciones de uso de los servicios de marketing digital y desarrollo web de DESTACA EN LINEA LLC.',
    path: '/terminos-condiciones',
  });

  return (
    <div className="brand-view min-h-screen" data-testid="terms-page">
      <Navbar />
      
      <div className="brand-page-heading pb-24">
        <div className="max-w-4xl mx-auto px-6 md:px-12">
          <Link to="/" className="inline-flex items-center space-x-2 text-violet-400 hover:text-violet-300 mb-8" data-testid="terms-home-link">
            <ArrowLeft size={20} />
            <span>Volver al inicio</span>
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <div className="w-16 h-16 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 flex items-center justify-center mb-6">
              <FileText size={32} className="text-white" />
            </div>
            <h1 className="brand-detail-title font-outfit font-bold text-5xl md:text-6xl text-white mb-6">
              Términos y Condiciones
            </h1>
            <p className="text-slate-400">Última actualización: 26 de Febrero de 2025</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="prose prose-invert prose-lg max-w-none space-y-8"
          >
            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">1. Objeto y Aceptación</h2>
              <p className="text-slate-300 leading-relaxed">
                Los presentes Términos y Condiciones Generales (en adelante, "Términos") regulan el acceso y uso del sitio web destacaenlinea.com (en adelante, "Sitio Web") y los servicios ofrecidos por Destaca en Línea (en adelante, "la Empresa").
              </p>
              <p className="text-slate-300 leading-relaxed mt-4">
                El acceso y uso del Sitio Web atribuye la condición de usuario (en adelante, "Usuario") e implica la aceptación plena y sin reservas de estos Términos. Si no está de acuerdo con estos Términos, le rogamos que no utilice este Sitio Web.
              </p>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">2. Identificación de la Empresa</h2>
              <div className="bg-slate-900/50 border border-white/5 rounded-xl p-6 my-6">
                <p className="text-slate-300 mb-2"><strong className="text-white">Denominación:</strong> Destaca en Línea</p>
                <p className="text-slate-300 mb-2"><strong className="text-white">Email:</strong> info@destacaenlinea.com</p>
                <p className="text-slate-300"><strong className="text-white">Teléfono:</strong> +34 611 436 663</p>
              </div>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">3. Servicios Ofrecidos</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                La Empresa ofrece servicios profesionales de marketing digital, incluyendo pero no limitándose a:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300">
                <li>Email marketing y automatización</li>
                <li>Gestión de campañas de Google Ads</li>
                <li>Desarrollo de páginas web con inteligencia artificial</li>
                <li>Creación y gestión de tiendas online (ecommerce)</li>
                <li>Automatización de plataformas y workflows</li>
                <li>Estrategias de escalamiento y captación de clientes</li>
              </ul>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">4. Uso del Sitio Web</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                El Usuario se compromete a utilizar el Sitio Web de conformidad con la ley, estos Términos y las buenas costumbres. En particular, el Usuario se obliga a:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300">
                <li>No utilizar el Sitio Web con fines ilícitos o contrarios a estos Términos</li>
                <li>No realizar actividades que puedan dañar, inutilizar o sobrecargar el Sitio Web</li>
                <li>No introducir virus informáticos, código malicioso o cualquier otro sistema que pueda causar daños</li>
                <li>No intentar acceder a áreas restringidas del sistema</li>
                <li>Proporcionar información veraz y actualizada en los formularios</li>
              </ul>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">5. Propiedad Intelectual e Industrial</h2>
              <p className="text-slate-300 leading-relaxed">
                Todos los contenidos del Sitio Web, incluyendo pero no limitándose a textos, gráficos, imágenes, logotipos, iconos, software y su diseño gráfico, son propiedad de la Empresa o de terceros que han autorizado su uso, y están protegidos por las leyes españolas e internacionales sobre propiedad intelectual e industrial.
              </p>
              <p className="text-slate-300 leading-relaxed mt-4">
                Queda prohibida la reproducción, distribución, comunicación pública, transformación o cualquier otra forma de explotación de los contenidos del Sitio Web sin la autorización previa y por escrito de la Empresa.
              </p>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">6. Contratación de Servicios</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                La contratación de servicios se realizará mediante los siguientes pasos:
              </p>
              <ol className="list-decimal list-inside space-y-3 text-slate-300">
                <li><strong className="text-white">Solicitud de información:</strong> El Usuario puede solicitar información y presupuestos a través del formulario de contacto.</li>
                <li><strong className="text-white">Propuesta comercial:</strong> La Empresa enviará una propuesta detallada con alcance, plazos y condiciones económicas.</li>
                <li><strong className="text-white">Aceptación:</strong> El Usuario deberá aceptar expresamente la propuesta para proceder con la contratación.</li>
                <li><strong className="text-white">Pago:</strong> Se realizará según las condiciones acordadas en la propuesta comercial.</li>
                <li><strong className="text-white">Prestación del servicio:</strong> La Empresa ejecutará el servicio conforme a lo acordado.</li>
              </ol>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">7. Precios y Forma de Pago</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                Los precios de los servicios serán los indicados en cada propuesta comercial personalizada. Todos los precios incluyen el IVA vigente en España (21%), salvo que se indique lo contrario.
              </p>
              <p className="text-slate-300 leading-relaxed">
                Las formas de pago aceptadas son:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300 mt-4">
                <li>Transferencia bancaria</li>
                <li>Tarjeta de crédito/débito</li>
                <li>Otros métodos acordados previamente</li>
              </ul>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">8. Plazos de Entrega</h2>
              <p className="text-slate-300 leading-relaxed">
                Los plazos de entrega serán especificados en cada propuesta comercial. La Empresa se esforzará por cumplir con los plazos establecidos, aunque estos podrán verse afectados por circunstancias ajenas a su control, incluyendo retrasos en la entrega de materiales por parte del cliente o eventos de fuerza mayor.
              </p>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">9. Derecho de Desistimiento</h2>
              <p className="text-slate-300 leading-relaxed">
                De conformidad con la Ley General para la Defensa de los Consumidores y Usuarios (Real Decreto Legislativo 1/2007), el Usuario que actúe como consumidor tiene derecho a desistir del contrato en un plazo de 14 días naturales desde la fecha de contratación del servicio, sin necesidad de justificación y sin penalización.
              </p>
              <p className="text-slate-300 leading-relaxed mt-4">
                Para ejercer el derecho de desistimiento, el Usuario deberá notificarlo a la Empresa mediante comunicación fehaciente a info@destacaenlinea.com. Este derecho no aplica si el servicio ha sido completamente ejecutado con el consentimiento expreso del Usuario.
              </p>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">10. Garantías y Responsabilidades</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                La Empresa se compromete a prestar los servicios con la diligencia profesional exigible, garantizando la calidad y eficacia de los mismos conforme a los estándares del sector.
              </p>
              <p className="text-slate-300 leading-relaxed">
                No obstante, la Empresa no se responsabiliza de:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300 mt-4">
                <li>Resultados no alcanzados debido a información incorrecta o incompleta proporcionada por el cliente</li>
                <li>Cambios en algoritmos de plataformas de terceros (Google, Meta, etc.)</li>
                <li>Eventos de fuerza mayor o circunstancias imprevisibles</li>
                <li>Incumplimientos de terceros proveedores de servicios</li>
              </ul>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">11. Resolución y Rescisión</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                Cualquiera de las partes podrá resolver el contrato de servicios en los siguientes casos:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-300">
                <li>Incumplimiento grave de las obligaciones contractuales por la otra parte</li>
                <li>Por mutuo acuerdo</li>
                <li>Por decisión unilateral, comunicada con al menos 30 días de antelación</li>
              </ul>
              <p className="text-slate-300 leading-relaxed mt-4">
                En caso de resolución anticipada por parte del cliente, este deberá abonar los servicios prestados hasta la fecha de resolución, así como los gastos en que hubiera incurrido la Empresa.
              </p>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">12. Confidencialidad</h2>
              <p className="text-slate-300 leading-relaxed">
                La Empresa se compromete a mantener la confidencialidad de toda información proporcionada por el cliente en el marco de la prestación de servicios. Esta obligación permanecerá vigente incluso después de la finalización de la relación contractual.
              </p>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">13. Modificaciones</h2>
              <p className="text-slate-300 leading-relaxed">
                La Empresa se reserva el derecho a modificar estos Términos en cualquier momento. Las modificaciones serán publicadas en el Sitio Web y entrarán en vigor desde su publicación. Se recomienda revisar periódicamente estos Términos.
              </p>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">14. Ley Aplicable y Jurisdicción</h2>
              <p className="text-slate-300 leading-relaxed">
                Estos Términos se rigen por la legislación española. Para la resolución de cualquier controversia relacionada con estos Términos o el uso del Sitio Web, las partes se someten expresamente a los Juzgados y Tribunales españoles competentes, renunciando expresamente a cualquier otro fuero que pudiera corresponderles.
              </p>
              <p className="text-slate-300 leading-relaxed mt-4">
                Para consumidores y usuarios, será aplicable la normativa específica de protección de consumidores vigente en España.
              </p>
            </section>

            <section>
              <h2 className="font-outfit font-bold text-3xl text-white mb-4">15. Contacto</h2>
              <p className="text-slate-300 leading-relaxed">
                Para cualquier consulta relacionada con estos Términos y Condiciones, puede contactarnos en:
              </p>
              <div className="bg-slate-900/50 border border-white/5 rounded-xl p-6 my-6">
                <p className="text-slate-300 mb-2">Email: <a href="mailto:info@destacaenlinea.com" className="text-violet-400 hover:text-violet-300" data-testid="terms-contact-email">info@destacaenlinea.com</a></p>
                <p className="text-slate-300">Teléfono: <a href="tel:+34611436663" className="text-violet-400 hover:text-violet-300" data-testid="terms-contact-phone">+34 611 436 663</a></p>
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

export default TerminosCondicionesPage;
