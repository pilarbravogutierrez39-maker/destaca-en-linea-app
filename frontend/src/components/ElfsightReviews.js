import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

const ElfsightReviews = () => {
  useEffect(() => {
    // Load Elfsight script if not already loaded
    if (!document.querySelector('script[src="https://static.elfsight.com/platform/platform.js"]')) {
      const script = document.createElement('script');
      script.src = 'https://static.elfsight.com/platform/platform.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  return (
    <section className="relative py-20 md:py-28 bg-transparent overflow-hidden" data-testid="elfsight-reviews-section">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-fuchsia-600/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="text-sm text-slate-300">Opiniones de Clientes</span>
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-outfit font-bold text-white mb-4">
            Lo que dicen nuestros{' '}
            <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              clientes
            </span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            La satisfacción de nuestros clientes es nuestra mejor carta de presentación
          </p>
        </motion.div>

        {/* Elfsight Widget Container */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="elfsight-reviews-wrapper relative"
        >
          <div 
            className="elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4" 
            data-elfsight-app-lazy
          />
          {/* Google Partner badge positioned to cover Elfsight branding */}
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 z-50 bg-slate-950 flex items-center justify-center" style={{ minWidth: '300px', padding: '8px 50px' }}>
            <img 
              src="https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/dd5nmi2s_image.png" 
              alt="Google Partner" 
              style={{ height: '28px', width: 'auto' }}
            />
          </div>
        </motion.div>
      </div>

      {/* Custom styles for Elfsight widget */}
      <style>{`
        /* Main container transparent background */
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4,
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 > div,
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="container"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="wrapper"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="background"],
        [class*="eapps-google-reviews"] {
          background: transparent !important;
          background-color: transparent !important;
        }
        
        /* Force all text to be white */
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 *:not(svg):not(path) {
          color: #ffffff !important;
        }
        
        /* Review cards - NO borders, NO backgrounds */
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="review-item"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="review-content"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="card"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="review"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="item"] {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          border-radius: 0 !important;
        }
        
        /* Header/summary section - no borders */
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="header"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="summary"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="rating-box"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="stars-container"] {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
        }
        
        /* Keep star colors yellow */
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="star"] svg,
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 svg[class*="star"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="rating"] svg {
          color: #facc15 !important;
          fill: #facc15 !important;
        }
        
        /* Review text slightly muted */
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="text"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="content"] p {
          color: #e2e8f0 !important;
        }
        
        /* Date/time muted */
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="date"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="time"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="ago"] {
          color: #94a3b8 !important;
        }
        
        /* Buttons - clean style without box */
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 button,
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="button"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 a[class*="button"] {
          background: linear-gradient(to right, #7c3aed, #d946ef) !important;
          border: none !important;
          box-shadow: none !important;
          color: #ffffff !important;
          border-radius: 9999px !important;
        }
        
        /* Links */
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 a {
          color: #a78bfa !important;
        }
        
        /* Navigation arrows - minimal style */
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="arrow"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="nav"] button {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
        }
        
        /* Powered by badge - HIDE completely */
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="powered"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="branding"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="eapps-link"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 a[href*="elfsight"],
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 [class*="widget-branding"],
        [class*="eapps-widget-toolbar"] {
          display: none !important;
          visibility: hidden !important;
          opacity: 0 !important;
          height: 0 !important;
          overflow: hidden !important;
        }
        
        /* Remove any remaining borders/shadows from all elements */
        .elfsight-app-77683cb6-ff3f-4578-881b-686a07efeca4 * {
          box-shadow: none !important;
        }
      `}</style>
    </section>
  );
};

export default ElfsightReviews;
