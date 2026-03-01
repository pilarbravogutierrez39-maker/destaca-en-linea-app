import { motion } from 'framer-motion';

const logos = [
  'https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/1-YBgj5QZkvefR3WGJ.png',
  'https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/2-m5K8e5E9Qei7eBR6.png',
  'https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/4-YKb82ejkXECPReOQ.png',
  'https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/3-YNqMZa7k3Gu5MrM4.png',
  'https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/5-AMqDMBEkZ3cMzXXv.png',
  'https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/6-AE07O8nkWZhD3aKj.png',
  'https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/7-Yg24gZve4jfn1WDo.png',
  'https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/8-AzGMkJLwN3c2r6rb.png',
  'https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/9-mv0P9nB6n7tjo3eg.png',
  'https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/10-A0xv2aOJjbUb31Ox.png',
  'https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/11-mjE401Na7xH376Zq.png',
  'https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/12-mxB206On4jCq1Pp1.png',
  'https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/13-AR01njNkM3txnbNq.png',
];

const LogoCarousel = () => {
  const duplicatedLogos = [...logos, ...logos];

  return (
    <section className="relative py-20 bg-background overflow-hidden" data-testid="logo-carousel-section">
      <div className="max-w-7xl mx-auto px-6 md:px-12 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h3 className="font-outfit font-bold text-3xl md:text-4xl text-white mb-4">
            Confían en Nosotros
          </h3>
          <p className="text-lg text-slate-300">
            Herramientas y plataformas con las que trabajamos
          </p>
        </motion.div>
      </div>

      <div className="relative">
        <div className="absolute left-0 top-0 bottom-0 w-[15%] bg-gradient-to-r from-[#020617] via-[#020617] to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-[15%] bg-gradient-to-l from-[#020617] via-[#020617] to-transparent z-10 pointer-events-none" />
        
        <div className="flex overflow-hidden whitespace-nowrap py-4">
          <motion.div
            className="flex"
            animate={{
              x: [0, '-50%'],
            }}
            transition={{
              x: {
                repeat: Infinity,
                repeatType: 'loop',
                duration: 30,
                ease: 'linear',
              },
            }}
          >
            {duplicatedLogos.map((logo, index) => (
              <div
                key={index}
                className="flex-shrink-0 mx-6"
              >
                <img
                  src={logo}
                  alt={`Logo ${index + 1}`}
                  className="h-16 w-auto object-contain grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300 hover:scale-110"
                  style={{
                    filter: 'grayscale(90%)',
                  }}
                />
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default LogoCarousel;