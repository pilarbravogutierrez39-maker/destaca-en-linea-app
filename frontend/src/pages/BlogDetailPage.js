import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Clock, ArrowLeft, User, Tag, Calendar } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DOMPurify from 'dompurify';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ChatBot from '@/components/ChatBot';
import { useSeo, breadcrumbLd, DEFAULT_OG_IMAGE } from '@/lib/seo';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const BlogDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const seoDescription = blog?.meta_description || blog?.excerpt || '';
  useSeo({
    title: blog ? `${blog.meta_title || blog.title} | Destaca en Línea` : '',
    description: seoDescription,
    path: `/blog/${slug}`,
    image: blog?.cover_image || DEFAULT_OG_IMAGE,
    type: 'article',
    jsonLd: blog && {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BlogPosting',
          headline: blog.title,
          description: seoDescription,
          image: blog.cover_image || DEFAULT_OG_IMAGE,
          datePublished: blog.created_at,
          dateModified: blog.updated_at || blog.created_at,
          author: { '@type': 'Organization', name: blog.author || 'Destaca en Línea' },
          publisher: { '@id': 'https://destacaenlinea.com/#organization' },
          mainEntityOfPage: `https://destacaenlinea.com/blog/${slug}`,
        },
        breadcrumbLd([['Inicio', '/'], ['Blog', '/blog'], [blog.title, `/blog/${slug}`]]),
      ],
    },
  });

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        // Use only the language code (es, en, fr) without region (en-US -> en)
        const lang = i18n.language.split('-')[0];
        const response = await fetch(`${API_URL}/api/blogs/${slug}?lang=${lang}`);
        if (!response.ok) {
          if (response.status === 404) {
            navigate('/blog');
            return;
          }
          throw new Error('Error loading blog');
        }
        const data = await response.json();
        setBlog(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [slug, i18n.language, navigate]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(i18n.language === 'es' ? 'es-ES' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950">
        <Navbar />
        <main className="pt-24 pb-20">
          <div className="container mx-auto px-6 py-20 text-center">
            <div className="animate-spin w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-slate-400">{t('common.loading')}</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen bg-slate-950">
        <Navbar />
        <main className="pt-24 pb-20">
          <div className="container mx-auto px-6 py-20 text-center">
            <p className="text-red-400 mb-4">{t('common.error')}</p>
            <Link to="/blog" className="text-violet-400 hover:text-violet-300">
              {t('common.back')} → {t('nav.blog')}
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      
      <main className="pt-24 pb-20">
        {/* Hero Section */}
        <section className="relative py-12 md:py-20 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-violet-900/20 via-transparent to-transparent" />
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-fuchsia-600/10 rounded-full blur-3xl" />
          
          <div className="container mx-auto px-6 relative z-10">
            {/* Back Button */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="mb-8"
            >
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 text-slate-400 hover:text-violet-400 transition-colors"
              >
                <ArrowLeft size={18} />
                <span>{t('common.back')} {t('nav.blog')}</span>
              </Link>
            </motion.div>

            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-4xl"
            >
              {blog.category && (
                <span className="inline-block px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-sm font-medium mb-6">
                  {blog.category}
                </span>
              )}
              
              <h1 className="font-outfit text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
                {blog.title}
              </h1>
              
              {blog.excerpt && (
                <p className="text-lg md:text-xl text-slate-400 leading-relaxed mb-8">
                  {blog.excerpt}
                </p>
              )}
              
              {/* Meta Info */}
              <div className="flex flex-wrap items-center gap-6 text-sm text-slate-500">
                <span className="flex items-center gap-2">
                  <User size={16} />
                  {blog.author}
                </span>
                <span className="flex items-center gap-2">
                  <Calendar size={16} />
                  {formatDate(blog.created_at)}
                </span>
                <span className="flex items-center gap-2">
                  <Clock size={16} />
                  5 {t('blog.readTime')}
                </span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Cover Image */}
        {blog.cover_image && (
          <section className="container mx-auto px-6 mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="rounded-2xl overflow-hidden"
            >
              <img
                src={blog.cover_image}
                alt={blog.title}
                className="w-full h-64 md:h-96 object-cover"
              />
            </motion.div>
          </section>
        )}

        {/* Content */}
        <section className="container mx-auto px-6">
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="max-w-4xl mx-auto"
          >
            <div 
              className="prose prose-lg prose-invert prose-violet max-w-none
                prose-headings:font-outfit prose-headings:text-white
                prose-h2:text-2xl prose-h2:md:text-3xl prose-h2:font-bold prose-h2:mt-12 prose-h2:mb-6
                prose-h3:text-xl prose-h3:md:text-2xl prose-h3:font-semibold prose-h3:mt-8 prose-h3:mb-4
                prose-p:text-slate-300 prose-p:leading-relaxed prose-p:mb-6
                prose-a:text-violet-400 prose-a:no-underline hover:prose-a:text-violet-300
                prose-strong:text-white prose-strong:font-semibold
                prose-ul:text-slate-300 prose-ul:my-6
                prose-ol:text-slate-300 prose-ol:my-6
                prose-li:my-2
                prose-blockquote:border-l-violet-500 prose-blockquote:bg-slate-900/50 prose-blockquote:py-4 prose-blockquote:px-6 prose-blockquote:rounded-r-lg prose-blockquote:text-slate-300 prose-blockquote:italic
                prose-code:text-violet-400 prose-code:bg-slate-800 prose-code:px-2 prose-code:py-1 prose-code:rounded
                prose-pre:bg-slate-900 prose-pre:border prose-pre:border-white/10
                prose-img:rounded-xl prose-img:my-8"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(blog.content || '') }}
            />

            {/* Tags */}
            {blog.tags && blog.tags.length > 0 && (
              <div className="mt-12 pt-8 border-t border-white/10">
                <div className="flex flex-wrap items-center gap-2">
                  <Tag size={16} className="text-slate-500" />
                  {blog.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 rounded-full bg-slate-800 text-slate-400 text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.article>
        </section>

        {/* CTA Section */}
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
              </Link>
            </div>
          </motion.div>
        </section>
      </main>

      <Footer />
      <ChatBot />
    </div>
  );
};

export default BlogDetailPage;
