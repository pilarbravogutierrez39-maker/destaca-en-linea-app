import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const DEFAULT_HERO_IMAGES = [
  'https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/1-YBgjQr64eJFLqWok.png',
  'https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/2-Yle4avJyLpsVp7rG.png',
  'https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/3-A85Mvwx420UDKzD9.png',
];
const HERO_ALTS = ['Mockup de proyecto 1', 'Mockup de proyecto 2', 'Mockup de proyecto 3'];
const HERO_ROTATIONS = [-8, 0, 8];
const HERO_Z = [1, 2, 1];

const Hero = () => {
  const containerRef = useRef(null);
  const { t } = useTranslation();
  const [heroImages, setHeroImages] = useState(DEFAULT_HERO_IMAGES);

  useEffect(() => {
    fetch(`${process.env.REACT_APP_BACKEND_URL}/api/site-settings`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.hero_images?.length) setHeroImages(data.hero_images);
      })
      .catch(() => {});
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);

  const scrollToContact = () => {
    document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={containerRef}
      className="brand-hero relative flex items-center justify-center overflow-hidden"
      data-testid="hero-section"
    >
      <div className="brand-hero-inner relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <motion.div
            style={{ opacity }}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="brand-eyebrow"
              data-testid="hero-badge"
            >
              <span>{t('hero.badge')}</span>
            </motion.div>

            <h1 className="brand-hero-title" data-testid="hero-title">
              {t('hero.title1')} {t('hero.title2')}{' '}
              <span className="brand-result">{t('hero.title3')}</span>
            </h1>

            <p className="brand-hero-subtitle" data-testid="hero-subtitle">
              {t('hero.subtitle')}
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3">
              <button
                onClick={scrollToContact}
                className="brand-button"
                data-testid="hero-cta-primary"
              >
                <span>{t('hero.cta1')}</span>
              </button>
              <a
                href="https://wa.me/34611436663?text=Hola,%20me%20gustaría%20saber%20más%20sobre%20sus%20servicios"
                target="_blank"
                rel="noopener noreferrer"
                className="brand-secondary"
                data-testid="hero-cta-whatsapp"
              >
                WhatsApp
              </a>
            </div>
          </motion.div>

          <motion.div
            style={{ y, scale }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="brand-hero-phones relative"
            data-testid="hero-mockup-container"
          >
            <div className="flex gap-3 xl:gap-5 items-center justify-center">
              {heroImages.map((src, i) => (
                <motion.figure
                  key={i}
                  initial={{ rotate: HERO_ROTATIONS[i] }}
                  whileHover={{ rotate: HERO_ROTATIONS[i], y: -4 }}
                  transition={{ duration: 0.24 }}
                  className="brand-phone relative"
                  style={{ transformOrigin: 'center', zIndex: HERO_Z[i] }}
                  data-testid={`hero-image-${i}`}
                >
                  <img
                    src={src}
                    alt={HERO_ALTS[i]}
                    className="w-full h-full object-contain"
                    loading="lazy"
                    decoding="async"
                  />
                </motion.figure>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;