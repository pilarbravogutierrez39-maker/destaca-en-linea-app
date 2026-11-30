import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, Save, ExternalLink, Eye, EyeOff, Bold, Italic, List, Link as LinkIcon, Quote, Code, ImagePlus } from 'lucide-react';
import { toast } from 'sonner';
import DOMPurify from 'dompurify';
import { api, formatDate } from './adminApi';
import { Modal, Field, inputCls, btnPrimary, EmptyState, ImageInput } from './AdminUI';

const EMPTY_FORM = {
  title: '', slug: '', excerpt: '', content: '', cover_image: '',
  author: 'Destaca en Línea', category: 'Marketing Digital', tags: [],
  published: true, meta_title: '', meta_description: '',
};

const CATEGORIES = ['Marketing Digital', 'SEO', 'Desarrollo Web', 'SAP', 'Automatizaciones', 'IA', 'E-commerce'];

const BlogsModule = () => {
  const [blogs, setBlogs] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [tagsInput, setTagsInput] = useState('');

  const load = useCallback(() => api('/api/admin/blogs').then(setBlogs).catch(() => toast.error('Error cargando blogs')), []);
  useEffect(() => { load(); }, [load]);

  const insertFormatting = (format) => {
    const textarea = document.getElementById('blog-content-textarea');
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = form.content.substring(start, end);
    let newText = '';
    switch (format) {
      case 'bold': newText = `<strong>${selectedText || 'texto'}</strong>`; break;
      case 'italic': newText = `<em>${selectedText || 'texto'}</em>`; break;
      case 'h2': newText = `<h2>${selectedText || 'Título'}</h2>`; break;
      case 'h3': newText = `<h3>${selectedText || 'Subtítulo'}</h3>`; break;
      case 'ul': newText = `<ul>\n<li>${selectedText || 'Elemento'}</li>\n</ul>`; break;
      case 'p': newText = `<p>${selectedText || 'Párrafo'}</p>`; break;
      case 'blockquote': newText = `<blockquote>${selectedText || 'Cita'}</blockquote>`; break;
      case 'code': newText = `<pre><code>${selectedText || 'código aquí'}</code></pre>`; break;
      case 'link': {
        const url = prompt('Introduce la URL:', 'https://');
        if (!url) return;
        newText = `<a href="${url}">${selectedText || 'texto del enlace'}</a>`;
        break;
      }
      case 'image': {
        const imgUrl = prompt('URL de la imagen:', 'https://');
        if (!imgUrl) return;
        const altText = prompt('Texto alternativo:', 'Imagen');
        newText = `<img src="${imgUrl}" alt="${altText || 'Imagen'}" class="w-full rounded-lg my-4" />`;
        break;
      }
      default: return;
    }
    const newContent = form.content.substring(0, start) + newText + form.content.substring(end);
    setForm((prev) => ({ ...prev, content: newContent }));
  };

  const openModal = (blog = null) => {
    setEditing(blog);
    setShowPreview(false);
    if (blog) {
      setForm({ ...EMPTY_FORM, ...blog });
      setTagsInput((blog.tags || []).join(', '));
    } else {
      setForm(EMPTY_FORM);
      setTagsInput('');
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const slug = form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const payload = {
      ...form,
      slug,
      tags: tagsInput.split(',').map((t) => t.trim()).filter(Boolean),
    };
    delete payload.id; delete payload.created_at; delete payload.updated_at;
    try {
      if (editing) {
        await api(`/api/admin/blogs/${editing.id}`, { method: 'PUT', body: payload });
        toast.success('Blog actualizado');
      } else {
        await api('/api/admin/blogs', { method: 'POST', body: payload });
        toast.success('Blog creado');
      }
      setShowModal(false);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async (blog) => {
    if (!window.confirm(`¿Eliminar el blog "${blog.title}"?`)) return;
    try {
      await api(`/api/admin/blogs/${blog.id}`, { method: 'DELETE' });
      toast.success('Blog eliminado');
      setBlogs((prev) => prev.filter((b) => b.id !== blog.id));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const togglePublished = async (blog) => {
    try {
      await api(`/api/admin/blogs/${blog.id}`, { method: 'PUT', body: { published: !blog.published } });
      toast.success(!blog.published ? 'Blog publicado' : 'Blog pasado a borrador');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toolbarBtn = 'px-2 py-1 bg-slate-700 text-slate-300 rounded text-xs hover:bg-slate-600';

  return (
    <div data-testid="blogs-module">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-outfit font-semibold text-lg text-white">Blog y Contenidos</h2>
          <p className="text-xs text-slate-500 mt-1">Artículos sobre Marketing, SAP, Web y Automatizaciones con optimización SEO.</p>
        </div>
        <button onClick={() => openModal()} className={btnPrimary} data-testid="add-blog-button">
          <Plus size={16} /> Nuevo Artículo
        </button>
      </div>

      <div className="rounded-2xl bg-slate-900/60 border border-white/5 overflow-hidden">
        {blogs.length === 0 ? (
          <EmptyState text="No hay artículos todavía" />
        ) : (
          <div className="divide-y divide-white/5">
            {blogs.map((blog) => (
              <div key={blog.id} className="p-5 hover:bg-white/5 transition-colors" data-testid={`blog-${blog.id}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1.5 flex-wrap">
                      <h3 className="font-semibold text-white">{blog.title}</h3>
                      <button
                        onClick={() => togglePublished(blog)}
                        className={`px-2 py-0.5 text-[10px] rounded-full font-semibold transition-colors ${blog.published ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30' : 'bg-slate-500/20 text-slate-300 hover:bg-slate-500/30'}`}
                        title="Cambiar estado"
                        data-testid={`toggle-publish-${blog.id}`}
                      >
                        {blog.published ? 'Publicado' : 'Borrador'}
                      </button>
                    </div>
                    <p className="text-sm text-slate-400 line-clamp-1 mb-1.5">{blog.excerpt}</p>
                    <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                      <span className="text-violet-400">{blog.category}</span>
                      <span>{blog.author}</span>
                      <span>{formatDate(blog.created_at)}</span>
                      {(blog.tags || []).slice(0, 4).map((t) => (
                        <span key={t} className="px-1.5 py-0.5 bg-slate-800 rounded text-[10px]">#{t}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <a href={`/blog/${blog.slug}`} target="_blank" rel="noopener noreferrer" className="p-2 text-slate-400 hover:text-violet-400 transition-colors" title="Ver blog" data-testid={`preview-blog-${blog.id}`}>
                      <ExternalLink size={16} />
                    </a>
                    <button onClick={() => openModal(blog)} className="p-2 text-slate-400 hover:text-violet-400 transition-colors" data-testid={`edit-blog-${blog.id}`}>
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => remove(blog)} className="p-2 text-slate-400 hover:text-red-400 transition-colors" data-testid={`delete-blog-${blog.id}`}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <Modal title={editing ? 'Editar Artículo' : 'Nuevo Artículo'} onClose={() => setShowModal(false)} wide testId="blog-modal">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Título *">
                <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className={inputCls} required data-testid="blog-title-input" />
              </Field>
              <Field label="Slug (URL)">
                <input value={form.slug} onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))} className={inputCls} placeholder="se-genera-automaticamente" data-testid="blog-slug-input" />
              </Field>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Categoría">
                <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className={inputCls} data-testid="blog-category-select">
                  {!CATEGORIES.includes(form.category) && form.category && <option value={form.category}>{form.category}</option>}
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Autor">
                <input value={form.author} onChange={(e) => setForm((p) => ({ ...p, author: e.target.value }))} className={inputCls} data-testid="blog-author-input" />
              </Field>
              <Field label="Estado">
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, published: !p.published }))}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-colors ${form.published ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-300'}`}
                  data-testid="blog-published-toggle"
                >
                  {form.published ? <Eye size={16} /> : <EyeOff size={16} />}
                  {form.published ? 'Publicado' : 'Borrador'}
                </button>
              </Field>
            </div>
            <Field label="Imagen destacada">
              <ImageInput value={form.cover_image} onChange={(v) => setForm((p) => ({ ...p, cover_image: v }))} testId="blog-cover-input" />
            </Field>
            <Field label="Etiquetas (separadas por comas)">
              <input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} className={inputCls} placeholder="marketing, seo, sap" data-testid="blog-tags-input" />
            </Field>
            <Field label="Extracto *">
              <textarea value={form.excerpt} onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))} rows={2} className={`${inputCls} resize-none`} required data-testid="blog-excerpt-input" />
            </Field>

            {/* SEO */}
            <div className="p-4 rounded-xl bg-slate-800/40 border border-white/5 space-y-3">
              <p className="text-xs font-semibold text-violet-400 uppercase tracking-wide">Optimización SEO</p>
              <Field label="Meta título">
                <input value={form.meta_title} onChange={(e) => setForm((p) => ({ ...p, meta_title: e.target.value }))} className={inputCls} placeholder="Título para Google (50-60 caracteres)" maxLength={70} data-testid="blog-meta-title-input" />
              </Field>
              <Field label="Meta descripción">
                <textarea value={form.meta_description} onChange={(e) => setForm((p) => ({ ...p, meta_description: e.target.value }))} rows={2} className={`${inputCls} resize-none`} placeholder="Descripción para Google (150-160 caracteres)" maxLength={170} data-testid="blog-meta-desc-input" />
              </Field>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wide">Contenido * (HTML)</label>
                <button type="button" onClick={() => setShowPreview(!showPreview)} className="flex items-center gap-1 px-3 py-1 bg-violet-600/30 text-violet-300 rounded-lg text-xs hover:bg-violet-600/50 transition-colors" data-testid="toggle-preview-btn">
                  {showPreview ? <EyeOff size={12} /> : <Eye size={12} />}
                  {showPreview ? 'Editor' : 'Vista Previa'}
                </button>
              </div>
              {!showPreview ? (
                <>
                  <div className="mb-2 flex flex-wrap gap-1">
                    <button type="button" onClick={() => insertFormatting('h2')} className={toolbarBtn} data-testid="blog-format-h2">H2</button>
                    <button type="button" onClick={() => insertFormatting('h3')} className={toolbarBtn} data-testid="blog-format-h3">H3</button>
                    <button type="button" onClick={() => insertFormatting('p')} className={toolbarBtn} data-testid="blog-format-paragraph">P</button>
                    <button type="button" onClick={() => insertFormatting('bold')} className={toolbarBtn} data-testid="blog-format-bold" title="Negrita"><Bold size={12} /></button>
                    <button type="button" onClick={() => insertFormatting('italic')} className={toolbarBtn} data-testid="blog-format-italic" title="Cursiva"><Italic size={12} /></button>
                    <button type="button" onClick={() => insertFormatting('ul')} className={toolbarBtn} data-testid="blog-format-list" title="Lista"><List size={12} /></button>
                    <button type="button" onClick={() => insertFormatting('link')} className={toolbarBtn} data-testid="blog-format-link" title="Enlace"><LinkIcon size={12} /></button>
                    <button type="button" onClick={() => insertFormatting('blockquote')} className={toolbarBtn} data-testid="blog-format-quote" title="Cita"><Quote size={12} /></button>
                    <button type="button" onClick={() => insertFormatting('image')} className={toolbarBtn} data-testid="blog-format-image" title="Imagen"><ImagePlus size={12} /></button>
                    <button type="button" onClick={() => insertFormatting('code')} className={toolbarBtn} data-testid="blog-format-code" title="Código"><Code size={12} /></button>
                  </div>
                  <textarea
                    id="blog-content-textarea"
                    value={form.content}
                    onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
                    rows={12}
                    className={`${inputCls} font-mono`}
                    placeholder="<h2>Título del artículo</h2>&#10;<p>Escribe el contenido de tu blog aquí...</p>"
                    data-testid="blog-content-editor"
                  />
                </>
              ) : (
                <div className="w-full min-h-[300px] px-4 py-4 bg-white border border-slate-700 rounded-xl text-slate-900 overflow-auto prose prose-sm max-w-none" data-testid="blog-preview-panel">
                  {form.content ? <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(form.content) }} /> : <p className="text-slate-400 italic">El contenido aparecerá aquí...</p>}
                </div>
              )}
            </div>

            <button type="submit" className={`${btnPrimary} w-full py-3`} data-testid="blog-submit-button">
              <Save size={16} /> {editing ? 'Guardar Cambios' : 'Crear Artículo'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default BlogsModule;
