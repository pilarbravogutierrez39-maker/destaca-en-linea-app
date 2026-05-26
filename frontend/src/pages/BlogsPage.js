import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Clock, User, ArrowRight, Tag } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ChatBot from '@/components/ChatBot';
import { useEffect } from 'react';

// Blog posts data
const blogPosts = [
  {
    id: 'claude-code-empresas-rrhh',
    title: 'Claude Code para Empresas',
    subtitle: 'Cómo Claude Code transforma el desarrollo de aplicaciones web empresariales y automatiza procesos de Recursos Humanos en grandes equipos',
    excerpt: 'En 2026, el 75% de las empresas ya usan Claude Code. Descubre cómo esta herramienta de codificación agéntica de Anthropic puede revolucionar el desarrollo de apps web y la automatización de RRHH.',
    author: 'Iván Marcelo Flores Bejarano',
    date: '2026-05-20',
    readTime: '15 min',
    category: 'IA Empresarial',
    tags: ['Claude Code', 'Anthropic', 'RRHH', 'Automatización', 'Apps Empresariales'],
    image: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&h=500&fit=crop',
    featured: true,
    stats: {
      conversion: '75%',
      development: '3x'
    }
  },
  {
    id: 'ia-ecommerce-automatiza-escala-vende',
    title: 'IA que vende productos reales',
    subtitle: 'Cómo la inteligencia artificial transforma el desarrollo de apps web para empresas que comercializan productos físicos',
    excerpt: 'Desde el primer clic hasta la puerta del cliente. Descubre cómo la IA está revolucionando el e-commerce con automatización, personalización a escala y herramientas que han demostrado ROI real.',
    author: 'Iván Marcelo Flores Bejarano',
    date: '2026-03-15',
    readTime: '12 min',
    category: 'E-commerce',
    tags: ['IA', 'Automatización', 'E-commerce', 'Apps Web'],
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=500&fit=crop',
    featured: false,
    stats: {
      conversion: '+47%',
      development: '-60%'
    }
  }
];

const BlogsPage = () => {
  useEffect(() => {
    document.title = 'Blog de Marketing Digital | Destaca en Línea';
  }, []);

  const featuredPost = blogPosts.find(post => post.featured);
  const otherPosts = blogPosts.filter(post => !post.featured);

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      
      <main className="pt-24 pb-20">
        {/* Hero Section */}
        <section className="px-4 md:px-8 lg:px-16 mb-16">
          <div className="max-w-7xl mx-auto text-center">
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-block px-4 py-2 bg-violet-500/10 border border-violet-500/20 rounded-full text-violet-400 text-sm font-medium mb-6"
            >
              Blog de Destaca en Línea
            </motion.span>
            
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="font-outfit font-bold text-4xl md:text-5xl lg:text-6xl text-white mb-6"
            >
              Conocimiento que{' '}
              <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                Impulsa Resultados
              </span>
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-slate-400 text-lg max-w-2xl mx-auto"
            >
              Guías profesionales, estrategias probadas y las últimas tendencias en marketing digital, 
              e-commerce e inteligencia artificial para hacer crecer tu negocio.
            </motion.p>
          </div>
        </section>

        {/* Featured Post */}
        {featuredPost && (
          <section className="px-4 md:px-8 lg:px-16 mb-20">
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Link to={`/blog/${featuredPost.id}`}>
                  <div className="relative bg-slate-900/50 rounded-3xl overflow-hidden border border-white/10 hover:border-violet-500/30 transition-all group">
                    <div className="grid lg:grid-cols-2 gap-0">
                      {/* Image */}
                      <div className="relative h-64 lg:h-auto overflow-hidden">
                        <img
                          src={featuredPost.image}
                          alt={featuredPost.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-transparent to-transparent lg:bg-gradient-to-l" />
                        
                        {/* Featured badge */}
                        <div className="absolute top-4 left-4">
                          <span className="px-3 py-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-xs font-semibold rounded-full">
                            Guía Profesional · 2026
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-8 lg:p-12 flex flex-col justify-center">
                        <div className="flex flex-wrap gap-2 mb-4">
                          {featuredPost.tags.slice(0, 3).map((tag, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 bg-white/5 text-slate-400 text-xs rounded-full"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        <h2 className="font-outfit font-bold text-2xl md:text-3xl lg:text-4xl text-white mb-4 group-hover:text-violet-400 transition-colors">
                          {featuredPost.title}
                        </h2>
                        
                        <p className="text-slate-400 text-lg mb-6 line-clamp-3">
                          {featuredPost.subtitle}
                        </p>

                        {/* Stats */}
                        <div className="flex gap-6 mb-6">
                          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-4 py-2">
                            <p className="text-emerald-400 font-bold text-xl">{featuredPost.stats.conversion}</p>
                            <p className="text-slate-500 text-xs">Conversión</p>
                          </div>
                          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg px-4 py-2">
                            <p className="text-blue-400 font-bold text-xl">{featuredPost.stats.development}</p>
                            <p className="text-slate-500 text-xs">Desarrollo</p>
                          </div>
                        </div>

                        {/* Meta */}
                        <div className="flex items-center gap-4 text-sm text-slate-500">
                          <div className="flex items-center gap-2">
                            <User size={14} />
                            <span>{featuredPost.author}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock size={14} />
                            <span>{featuredPost.readTime} de lectura</span>
                          </div>
                        </div>

                        <div className="mt-6 flex items-center gap-2 text-violet-400 font-medium group-hover:gap-4 transition-all">
                          <span>Leer artículo completo</span>
                          <ArrowRight size={18} />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            </div>
          </section>
        )}

        {/* Other Posts Grid */}
        {otherPosts.length > 0 && (
          <section className="px-4 md:px-8 lg:px-16">
            <div className="max-w-7xl mx-auto">
              <h2 className="font-outfit font-bold text-2xl text-white mb-8">
                Más artículos
              </h2>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {otherPosts.map((post, idx) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * idx }}
                  >
                    <Link to={`/blog/${post.id}`}>
                      <div className="bg-slate-900/50 rounded-2xl overflow-hidden border border-white/10 hover:border-violet-500/30 transition-all group h-full">
                        <div className="relative h-48 overflow-hidden">
                          <img
                            src={post.image}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute top-3 left-3">
                            <span className="px-2 py-1 bg-slate-900/80 text-violet-400 text-xs rounded-full">
                              {post.category}
                            </span>
                          </div>
                        </div>

                        <div className="p-6">
                          <h3 className="font-outfit font-semibold text-lg text-white mb-2 group-hover:text-violet-400 transition-colors line-clamp-2">
                            {post.title}
                          </h3>
                          <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                            {post.excerpt}
                          </p>

                          <div className="flex items-center justify-between text-xs text-slate-500">
                            <span>{post.author}</span>
                            <span>{post.readTime}</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CTA Section */}
        <section className="px-4 md:px-8 lg:px-16 mt-20">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-violet-600/20 to-fuchsia-600/20 rounded-3xl p-8 md:p-12 border border-violet-500/20 text-center"
            >
              <h2 className="font-outfit font-bold text-2xl md:text-3xl text-white mb-4">
                ¿Quieres implementar estas estrategias?
              </h2>
              <p className="text-slate-300 mb-8 max-w-2xl mx-auto">
                Nuestro equipo de expertos puede ayudarte a transformar tu negocio con las últimas 
                tecnologías en marketing digital e inteligencia artificial.
              </p>
              <Link
                to="/#contacto"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-semibold rounded-full transition-all"
              >
                Solicitar Consultoría Gratuita
                <ArrowRight size={18} />
              </Link>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
      <ChatBot />
    </div>
  );
};

export default BlogsPage;
