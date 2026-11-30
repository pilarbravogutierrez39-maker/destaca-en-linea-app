# Rediseño visual — Destaca en Línea

Fecha: 2026-11-30. Alcance: frontend público, administración y portal. Guía del usuario: `prompt_rediseno_destaca_en_linea.md`. Referencia de código anterior: `504b13f`.

## Decisiones confirmadas

- Mantener los correos desde `notificaciones@notificaciones.destacaenlinea.com`, con su logo y diseño originales. La configuración efectiva ya coincidía: **no se modificó el backend ni ninguna variable de entorno**.
- Nueva identidad exclusivamente para la web: blanco frío, azul noche y cian. Conservar contenidos, rutas, datos, integraciones y contratos existentes.
- Autorizaciones adicionales: Escape cierra el menú móvil; los errores al copiar cupones muestran un aviso en lugar de bloquear la página.
- El usuario **rechazó** cambiar la configuración de la vista previa para filtrar el aviso ResizeObserver de las reseñas. Se conserva y documenta, no se oculta.

## Inventario de alcance

| Superficie | Elementos revisados |
|---|---|
| Web pública | Inicio, seis servicios, blog/listado/detalle, privacidad y términos |
| Compartidos | Cabecera, menú móvil, idiomas, pie, cookies, chat, promociones, reseñas |
| Inicio | Hero dinámico y sus tres mockups, logos, servicios, casos, proceso, FAQ, contacto |
| Administración | Acceso, resumen/gráficos, leads, clientes, proyectos, CMS, usuarios y marketing |
| Portal | Acceso, registro empresa/particular, Google, panel, proyectos, anticipos, mantenimiento y resultado de pago |
| Identidad | Logo web, símbolo, referencias de favicon/manifest y theme-color |

El diseño de los emails y el HTML de sus previsualizaciones permanecen independientes del tema de la aplicación.

## Mini sistema de diseño

Fuente de verdad: `src/styles/brand-tokens.css`.

| Rol | Valor |
|---|---|
| Fondo general | `#F5F7FA` |
| Superficie | `#FFFFFF` |
| Superficie secundaria | `#EAF0F5` |
| Texto principal / azul noche | `#071827` |
| Texto secundario | `#526576` |
| Cian de marca | `#00A9E8` |
| Acción y enlaces sobre blanco | `#006DA8` |
| Hover / active | `#005B8D` / `#004B75` |
| Bordes claros / oscuros | `#D7E1EA` / `#294354` |
| Texto secundario sobre oscuro | `#B8C8D5` |
| Foco claro / oscuro | `#007DBA` / `#75D8FF` |

- Tipografías existentes: Outfit para titulares; DM Sans para lectura. No se añadieron fuentes ni dependencias.
- Cabecera flotante navy: ancho máximo 1320px, margen exterior desktop24px/móvil12px, radios24/20px.
- Botones de acción sólidos, secundarios con borde, foco visible, altura mínima48px. Radio8px en controles principales; paneles/modales12px.
- Separación de secciones88px desktop y64px móvil; subtítulos y párrafos con ancho contenido.
- Hero: mismo texto y mismas imágenes del CMS, proporciones estables y `object-contain`, ahora también visible en móvil.
- Se eliminaron halos y gradientes decorativos, destellos añadidos a badges y flechas decorativas de CTA; se conservaron flechas funcionales, iconos semánticos y contenido editorial existente.
- Estados de éxito, advertencia y error siguen diferenciados. Gráficos distinguen series también mediante línea discontinua.
- Los colores heredados se adaptan por rol dentro de vistas opt-in `brand-view`, con contexto `brand-dark`. No se sustituyeron indiscriminadamente valores en datos ni se tematizaron los documentos iframe de email.
- Se respeta `prefers-reduced-motion`; contenido y controles permanecen disponibles.

## Recursos de marca

Los dos PNG proporcionados se hicieron públicos con autorización implícita de uso en la web y se consumen desde las URL persistentes devueltas por el gestor de assets. No se copiaron los uploads a carpetas de la app ni se usaron enlaces privados caducables.

`src/lib/brand.js` centraliza el logo horizontal y símbolo. El logo conserva colores y proporciones sobre soporte azul noche. El símbolo original publicado es PNG RGBA434×351; favicon/apple-touch/manifest apuntan a este recurso, sin afirmar tamaños de imagen inexistentes. Los antiguos archivos locales quedan preservados. No se redibujó la marca ni se generó SVG/BIMI para los correos. El JSON adjunto solo se usó como referencia visual.

## Archivos modificados y motivo

### Sistema visual
- **Nuevos:** `src/lib/brand.js`, `src/styles/brand-tokens.css`, `src/styles/brand-compat.css`, `src/styles/brand-layout.css`.
- `src/App.css`: importa el sistema visual.
- `src/index.css`, `tailwind.config.js`: enlazan los colores del diseño con utilidades y estilos existentes; sin cambiar dependencias.
- `public/index.html`, `public/manifest.json`: referencias de iconos y colores de navegador. Títulos, SEO, canonical, Open Graph y JSON-LD conservados.

### Componentes públicos
- `Navbar.js`, `LanguageSelector.js`, `Footer.js`: nueva marca, cabecera flotante, navegación responsive, contraste y foco; Escape autorizado.
- `Hero.js`, `Services.js`, `CasosExito.js`, `Proceso.js`, `FAQ.js`, `LogoCarousel.js`: jerarquía, superficies, espacios y tratamiento visual de imágenes sin sustituir datos.
- `ContactForm.js`: colores, controles, asociación del campo teléfono, acciones originales.
- `CookieBanner.js`, `ChatBot.js`: contraste, controles y prioridades visuales para evitar solapes; sesión y preferencias no cambiadas.
- `PromoPopup.js`: tema, imagen contenida, feedback de copia seguro autorizado.
- `ElfsightReviews.js`: colores/tipografía; script, ID y configuración de integración intactos.
- `ServiceGuides.js`: tema, reflow de ecommerce/automatización, estados seleccionados y selectores de prueba. Datos y controles originales.

### Páginas
- `HomePage.js`, `ServiceDetailPage.js`, `EmailMarketingPage.js`, `BlogsPage.js`, `BlogDetailPage.js`, `PoliticaPrivacidadPage.js`, `TerminosCondicionesPage.js`: tema, espaciado bajo cabecera, imágenes y lectura.
- `AdminDashboard.js`: logo, acceso, barra lateral navy y área de trabajo clara.
- `portal/ClientLoginPage.js`, `ClientRegisterPage.js`, `ClientDashboardPage.js`, `PaymentResultPage.js`: marca y superficies/controles. Autenticación y facturación sin modificaciones.

### Componentes privados
- `admin/AdminUI.js`: estilos compartidos de botones.
- `admin/OverviewModule.js`: contraste y series de gráficos; consultas y datos originales.
- `admin/BlogsModule.js`, `CasesTab.js`, `ClientsModule.js`, `ProjectsModule.js`: identificadores de prueba y títulos accesibles en controles existentes.
- `portal/GoogleAuthCallback.js`, `GoogleSignInButton.js`, `PortalProtectedRoute.js`: exclusivamente clases y presentación. Lógica de sesión y redirecciones intacta.

No se modificaron App.js/rutas, hooks de negocio, i18n/copy, scripts de SEO, APIs, esquemas, MongoDB, archivos backend, credenciales, `.env`, craco ni librerías. La configuración de paleta de Tailwind es la única configuración visual editada.

## Evidencia y pruebas

- Informes completos: `test_reports/iteration_14.json`, `iteration_15.json`, `iteration_15_followup.md`.
- Suite de solo lectura: `tests/test_redesign_readonly.py`: **14/14**.
- Build de producción y prerender: **12/12 rutas** en ambas ejecuciones completas del agente; compilación final registrada en `/tmp/rediseno-final-build.log`.
- Backend sin diferencias contra `504b13f`; funciones de plantillas comparadas por AST contra `de54d41`.
- Payloads de emails transaccionales/campañas verificados con transporte **MOCKED**: remitente anterior, reply-to, logo original, colores originales, adjuntos y cabeceras de baja. **No se enviaron correos reales** ni se validó recepción en bandeja.
- Acceso real de administrador y lectura de once módulos comprobados. Dos mensajes de chat reales sin datos personales comprobaron continuidad; no se captaron leads.
- Navegación pública, seis idiomas, seis servicios, FAQ con teclado, cookies y persistencia, blog existente/no existente, legales, imágenes y WhatsApp comprobados.
- Anchuras revisadas:320,360,390,768,1024,1440,1920; reflow960×540 equivalente a1920 al200%. Ecommerce también revisado por desbordamiento **interno**, no solo del documento.
- Escape/foco/limpieza del listener comprobados a320/390/768. Chat mantiene borrador y mensajes después de ocultarse visualmente por cookies/menú.
- Cupones en navegador con permisos concedidos, rechazados y clipboard ausente: feedback correcto sin excepción no controlada. Toast móvil después de ajuste: top92px frente a fin de cabecera78px, menú accesible mientras el aviso existe.
- Comprobación final manual automatizada de las cuatro opciones WebDevGuide a320/360/390/768/960: hit-testing correcto, aria-pressed y texto del detalle actualizados en20 selecciones. No se ocultó ningún error en código.
- Formulario, promoción y datos/pagos del portal se verificaron con interceptaciones **SIMULADAS / MOCKED solo en el navegador de pruebas**, para no enviar mensajes ni mover dinero. La aplicación no contiene APIs simuladas.

### Capturas

- Antes: captura de escritorio entregada en chat `antes-rediseno.jpeg` (1920×800). No se dispone de una captura móvil anterior ni de una comparación pixel a pixel; no se afirma lo contrario.
- Después, escritorio: `redesign_public/home.jpeg`, `redesign_admin/dashboard.jpeg`, `redesign_marketing/editor-desktop.jpeg`.
- Después, móvil: `redesign_responsive/home-390.jpeg`, `redesign_portal/register-mobile.jpeg`, `iteration15_menu_cookies/mobile-menu.jpeg`, `iteration15_visuals/ecommerce320.jpeg`.
- Portal simulado: `redesign_portal_simulated/dashboard.jpeg`, `iteration15_web_portal/…`.
- Capturas entregadas además en chat: portada nueva, chat corregido y guía con sus controles verificados.

Las rutas anteriores son relativas a `test_reports/`. Las capturas de herramientas en el chat pueden residir en un espacio separado; no se inventa una ruta local para la referencia anterior.

### Rendimiento

No se incorporaron librerías. Se retiraron múltiples blobs/blur decorativos; imágenes importantes conservan proporciones y dimensiones estables. Build final: JS438.75kB gzip, CSS22.87kB gzip, prerender12/12,40.61s. No se ejecutó Lighthouse ni se guardó una medición anterior comparable: no se afirma una mejora porcentual de rendimiento ni certificación WCAG integral.

## Limitaciones y pendientes aceptados

1. **Vista previa:** Elfsight Google Reviews v3.59.1 genera en ciertas secuencias de cambio de idioma/redimensionado el aviso `ResizeObserver loop completed with undelivered notifications`. La capa de errores del servidor de desarrollo puede tapar la página. Se reprodujo2/2; se identificó al proveedor de los observadores, no el callback exacto. No hay evidencia de caída de la web compilada, que no incorpora esa capa de desarrollo. El usuario pidió **dejarlo documentado** y no tocar configuración ni integración. No se ocultó el error.
2. **Portal real:** las credenciales históricas de ejemplo devolvieron401; se documentaron como no válidas, sin crear/resetear cuentas. Falta validación del panel con una cuenta de cliente real autorizada y Google con una cuenta real. No se simula que esa prueba haya pasado.
3. **Entrega y pagos reales:** no se probaron por seguridad. La identidad y construcción de emails sí se comprobaron; no hubo envío real ni checkout/cobro.
4. La migración de JWT a cookies httpOnly continúa aplazada por decisión anterior; no forma parte de este rediseño.

Siguiente revisión útil: validación visual del propietario en su móvil y acceso habitual al portal. Posible mejora futura: comparar, usando analítica existente, cuántas visitas llegan al formulario desde el CTA principal; sin cambiar textos ni añadir seguimiento ahora.