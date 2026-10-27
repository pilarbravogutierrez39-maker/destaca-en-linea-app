import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Clock, User, ArrowRight, Tag, BookOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ChatBot from '@/components/ChatBot';
import { useSeo, breadcrumbLd } from '@/lib/seo';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const BlogsPage = () => {
  const { t, i18n } = useTranslation();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useSeo({
    title: 'Blog de Marketing Digital | Destaca en Línea',
    description: 'Guías y consejos de marketing digital, SEO, Google Ads, email marketing y desarrollo web para hacer crecer tu negocio en internet.',
    path: '/blog',
    jsonLd: breadcrumbLd([['Inicio', '/'], ['Blog', '/blog']]),
  });

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true);
        // Use only the language code (es, en, fr) without region (en-US -> en)
        const lang = i18n.language.split('-')[0];
        const response = await fetch(`${API_URL}/api/blogs?lang=${lang}`);
        if (!response.ok) throw new Error('Error loading blogs');
        const data = await response.json();
        setBlogs(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, [i18n.language]);

  const featuredPost = blogs.length > 0 ? blogs[0] : null;
  const otherPosts = blogs.slice(1);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(i18n.language === 'es' ? 'es-ES' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      
      <main className="pt-24 pb-20">
        {/* Hero Section */}
        <section className="relative py-16 md:py-24 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-violet-900/20 via-transparent to-transparent" />
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-fuchsia-600/10 rounded-full blur-3xl" />
          
          <div className="container mx-auto px-6 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center max-w-3xl mx-auto"
            >
              <span className="inline-block px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-sm font-medium mb-6">
                {t('blog.badge')}
              </span>
              <h1 className="font-outfit text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
                {t('blog.title')}{' '}
                <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                  {t('blog.titleHighlight')}
                </span>
              </h1>
              <p className="text-lg text-slate-400 leading-relaxed">
                {t('blog.subtitle')}
              </p>
            </motion.div>
          </div>
        </section>

        {/* Loading State */}
        {loading && (
          <div className="container mx-auto px-6 py-20 text-center">
            <div className="animate-spin w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-slate-400">{t('common.loading')}</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="container mx-auto px-6 py-20 text-center">
            <p className="text-red-400">{t('common.error')}: {error}</p>
          </div>
        )}

        {/* Featured Post */}
        {!loading && !error && featuredPost && (
          <section className="container mx-auto px-6 mb-16">
            <motion.article
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative group"
            >
              <Link to={`/blog/${featuredPost.slug}`} className="block">
                <div className="grid md:grid-cols-2 gap-8 bg-slate-900/50 rounded-3xl overflow-hidden border border-white/5 hover:border-violet-500/30 transition-all duration-500">
                  <div className="relative h-64 md:h-auto overflow-hidden">
                    <img
                      src={featuredPost.cover_image || 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=800'}
                      alt={featuredPost.title}
                      className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent md:bg-gradient-to-r" />
                    <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-violet-600 text-white text-xs font-medium">
                      {featuredPost.category}
                    </span>
                  </div>
                  
                  <div className="p-8 flex flex-col justify-center">
                    <div className="flex items-center gap-4 text-sm text-slate-400 mb-4">
                      <span className="flex items-center gap-1">
                        <User size={14} />
                        {featuredPost.author}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        5 {t('blog.readTime')}
                      </span>
                    </div>
                    
                    <h2 className="font-outfit text-2xl md:text-3xl font-bold text-white mb-4 group-hover:text-violet-400 transition-colors">
                      {featuredPost.title}
                    </h2>
                    
                    <p className="text-slate-400 mb-6 line-clamp-3">
                      {featuredPost.excerpt}
                    </p>
                    
                    <div className="flex items-center gap-2 text-violet-400 font-medium">
                      <span>{t('blog.readFull')}</span>
                      <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.article>
          </section>
        )}

        {/* Other Posts Grid */}
        {!loading && !error && otherPosts.length > 0 && (
          <section className="container mx-auto px-6">
            <h2 className="font-outfit text-2xl font-bold text-white mb-8">
              {t('blog.moreArticles')}
            </h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {otherPosts.map((post, index) => (
                <motion.article
                  key={post._id || post.slug}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 * index }}
                  className="group"
                >
                  <Link to={`/blog/${post.slug}`} className="block">
                    <div className="bg-slate-900/30 rounded-2xl overflow-hidden border border-white/5 hover:border-violet-500/30 transition-all duration-300 h-full flex flex-col">
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={post.cover_image || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800'}
                          alt={post.title}
                          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />
                        <span className="absolute top-3 left-3 px-2 py-1 rounded-full bg-violet-600/80 text-white text-xs font-medium">
                          {post.category}
                        </span>
                      </div>
                      
                      <div className="p-6 flex-1 flex flex-col">
                        <div className="flex items-center gap-3 text-xs text-slate-500 mb-3">
                          <span className="flex items-center gap-1">
                            <User size={12} />
                            {post.author}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock size={12} />
                            5 {t('blog.readTime')}
                          </span>
                        </div>
                        
                        <h3 className="font-outfit text-lg font-semibold text-white mb-3 group-hover:text-violet-400 transition-colors line-clamp-2">
                          {post.title}
                        </h3>
                        
                        <p className="text-slate-400 text-sm mb-4 line-clamp-3 flex-1">
                          {post.excerpt}
                        </p>
                        
                        <div className="flex items-center gap-1 text-violet-400 text-sm font-medium mt-auto">
                          <span>{t('common.readMore')}</span>
                          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.article>
              ))}
            </div>
          </section>
        )}

        {/* No Blogs */}
        {!loading && !error && blogs.length === 0 && (
          <div className="container mx-auto px-6 py-20 text-center">
            <BookOpen size={48} className="mx-auto text-slate-600 mb-4" />
            <p className="text-slate-400">{t('admin.noData')}</p>
          </div>
        )}

        {/* CTA Section */}
        {!loading && blogs.length > 0 && (
          <section className="container mx-auto px-6 mt-20">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-900/50 to-fuchsia-900/50 border border-white/10 p-8 md:p-12"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/20 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-fuchsia-500/20 rounded-full blur-3xl" />
              
              <div className="relative z-10 text-center max-w-2xl mx-auto">
                <h2 className="font-outfit text-2xl md:text-3xl font-bold text-white mb-4">
                  {t('blog.cta.title')}
                </h2>
                <p className="text-slate-300 mb-8">
                  {t('blog.cta.subtitle')}
                </p>
                <Link
                  to="/#contacto"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-medium transition-all duration-300 shadow-lg hover:shadow-violet-500/25"
                >
                  {t('blog.cta.button')}
                  <ArrowRight size={18} />
                </Link>
              </div>
            </motion.div>
          </section>
        )}
      </main>

      <Footer />
      <ChatBot />
    </div>
  );
};

export default BlogsPage;
