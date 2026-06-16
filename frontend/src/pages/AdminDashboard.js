import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  MessageSquare, 
  Award, 
  LogOut, 
  Trash2, 
  Plus, 
  Edit2, 
  X, 
  Save,
  Image,
  ExternalLink,
  Mail,
  Phone,
  Building,
  Calendar,
  RefreshCw,
  FileText,
  Eye,
  EyeOff,
  Bold,
  Italic,
  List,
  Link as LinkIcon,
  Quote,
  Code,
  ImagePlus
} from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState('leads');
  const [loading, setLoading] = useState(false);
  
  // Data states
  const [leads, setLeads] = useState([]);
  const [chatbotLeads, setChatbotLeads] = useState([]);
  const [successCases, setSuccessCases] = useState([]);
  const [blogs, setBlogs] = useState([]);
  
  // Modal states
  const [showCaseModal, setShowCaseModal] = useState(false);
  const [editingCase, setEditingCase] = useState(null);
  const [caseForm, setCaseForm] = useState({
    title: '',
    category: '',
    location: '',
    url: '',
    description: '',
    results: ['', '', ''],
    image_url: ''
  });
  
  // Blog modal states
  const [showBlogModal, setShowBlogModal] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [blogForm, setBlogForm] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    cover_image: '',
    author: 'Destaca en Línea',
    category: 'Marketing Digital',
    tags: [],
    published: true
  });

  // Simple formatting functions for the blog editor
  const insertFormatting = (format) => {
    const textarea = document.getElementById('blog-content-textarea');
    if (!textarea) return;
    
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = blogForm.content.substring(start, end);
    let newText = '';
    
    switch (format) {
      case 'bold':
        newText = `<strong>${selectedText || 'texto'}</strong>`;
        break;
      case 'italic':
        newText = `<em>${selectedText || 'texto'}</em>`;
        break;
      case 'h2':
        newText = `<h2>${selectedText || 'Título'}</h2>`;
        break;
      case 'h3':
        newText = `<h3>${selectedText || 'Subtítulo'}</h3>`;
        break;
      case 'ul':
        newText = `<ul>\n<li>${selectedText || 'Elemento'}</li>\n</ul>`;
        break;
      case 'link':
        const url = prompt('Introduce la URL:', 'https://');
        if (url) {
          newText = `<a href="${url}">${selectedText || 'texto del enlace'}</a>`;
        } else {
          return;
        }
        break;
      case 'p':
        newText = `<p>${selectedText || 'Párrafo'}</p>`;
        break;
      case 'blockquote':
        newText = `<blockquote>${selectedText || 'Cita'}</blockquote>`;
        break;
      case 'image':
        const imgUrl = prompt('URL de la imagen:', 'https://');
        if (imgUrl) {
          const altText = prompt('Texto alternativo:', 'Imagen');
          newText = `<img src="${imgUrl}" alt="${altText || 'Imagen'}" class="w-full rounded-lg my-4" />`;
        } else {
          return;
        }
        break;
      case 'code':
        newText = `<pre><code>${selectedText || 'código aquí'}</code></pre>`;
        break;
      default:
        return;
    }
    
    const newContent = blogForm.content.substring(0, start) + newText + blogForm.content.substring(end);
    setBlogForm(prev => ({ ...prev, content: newContent }));
  };

  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) return {};
    return {
      'Authorization': `Bearer ${token}`
    };
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const headers = getAuthHeaders();
      
      const [leadsRes, chatLeadsRes, casesRes, blogsRes] = await Promise.all([
        fetch(`${API_URL}/api/admin/leads`, { headers }),
        fetch(`${API_URL}/api/admin/chatbot-leads`, { headers }),
        fetch(`${API_URL}/api/admin/success-cases`, { headers }),
        fetch(`${API_URL}/api/admin/blogs`, { headers })
      ]);

      if (leadsRes.ok) setLeads(await leadsRes.json());
      if (chatLeadsRes.ok) setChatbotLeads(await chatLeadsRes.json());
      if (casesRes.ok) setSuccessCases(await casesRes.json());
      if (blogsRes.ok) setBlogs(await blogsRes.json());
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      setIsAuthenticated(true);
      fetchData();
    }
  }, [fetchData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    
    try {
      const response = await fetch(`${API_URL}/api/admin/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: credentials.email,
          password: credentials.password
        })
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('adminToken', data.token);
        setIsAuthenticated(true);
        fetchData();
      } else {
        const errorData = await response.json().catch(() => ({}));
        setAuthError(errorData.detail || 'Credenciales incorrectas');
      }
    } catch (error) {
      setAuthError('Error de conexión');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsAuthenticated(false);
    setCredentials({ email: '', password: '' });
  };

  const deleteLead = async (leadId, type) => {
    if (!window.confirm('¿Estás seguro de eliminar este lead?')) return;
    
    const endpoint = type === 'chat' 
      ? `${API_URL}/api/admin/chatbot-leads/${leadId}`
      : `${API_URL}/api/admin/leads/${leadId}`;
    
    try {
      const response = await fetch(endpoint, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        if (type === 'chat') {
          setChatbotLeads(prev => prev.filter(l => l.id !== leadId));
        } else {
          setLeads(prev => prev.filter(l => l.id !== leadId));
        }
      }
    } catch (error) {
      console.error('Error deleting lead:', error);
    }
  };

  const openCaseModal = (caseData = null) => {
    if (caseData) {
      setEditingCase(caseData);
      setCaseForm({
        title: caseData.title,
        category: caseData.category,
        location: caseData.location,
        url: caseData.url,
        description: caseData.description,
        results: [...caseData.results, '', ''].slice(0, 3),
        image_url: caseData.image_url || ''
      });
    } else {
      setEditingCase(null);
      setCaseForm({
        title: '',
        category: '',
        location: '',
        url: '',
        description: '',
        results: ['', '', ''],
        image_url: ''
      });
    }
    setShowCaseModal(true);
  };

  const handleCaseSubmit = async (e) => {
    e.preventDefault();
    
    const payload = {
      ...caseForm,
      results: caseForm.results.filter(r => r.trim() !== '')
    };

    try {
      const url = editingCase 
        ? `${API_URL}/api/admin/success-cases/${editingCase.id}`
        : `${API_URL}/api/admin/success-cases`;
      
      const response = await fetch(url, {
        method: editingCase ? 'PUT' : 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setShowCaseModal(false);
        fetchData();
      }
    } catch (error) {
      console.error('Error saving case:', error);
    }
  };

  const deleteCase = async (caseId) => {
    if (!window.confirm('¿Estás seguro de eliminar este caso de éxito?')) return;
    
    try {
      const response = await fetch(`${API_URL}/api/admin/success-cases/${caseId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        setSuccessCases(prev => prev.filter(c => c.id !== caseId));
      }
    } catch (error) {
      console.error('Error deleting case:', error);
    }
  };

  // Blog functions
  const openBlogModal = (blogData = null) => {
    if (blogData) {
      setEditingBlog(blogData);
      setBlogForm({
        title: blogData.title,
        slug: blogData.slug,
        excerpt: blogData.excerpt,
        content: blogData.content,
        cover_image: blogData.cover_image || '',
        author: blogData.author || 'Destaca en Línea',
        category: blogData.category || 'Marketing Digital',
        tags: blogData.tags || [],
        published: blogData.published !== false
      });
    } else {
      setEditingBlog(null);
      setBlogForm({
        title: '',
        slug: '',
        excerpt: '',
        content: '',
        cover_image: '',
        author: 'Destaca en Línea',
        category: 'Marketing Digital',
        tags: [],
        published: true
      });
    }
    setShowBlogModal(true);
  };

  const handleBlogSubmit = async (e) => {
    e.preventDefault();
    
    // Auto-generate slug if empty
    const slug = blogForm.slug || blogForm.title.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    
    const payload = {
      ...blogForm,
      slug
    };

    try {
      const url = editingBlog 
        ? `${API_URL}/api/admin/blogs/${editingBlog.id}`
        : `${API_URL}/api/admin/blogs`;
      
      const response = await fetch(url, {
        method: editingBlog ? 'PUT' : 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setShowBlogModal(false);
        fetchData();
      }
    } catch (error) {
      console.error('Error saving blog:', error);
    }
  };

  const deleteBlog = async (blogId) => {
    if (!window.confirm('¿Estás seguro de eliminar este blog?')) return;
    
    try {
      const response = await fetch(`${API_URL}/api/admin/blogs/${blogId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        setBlogs(prev => prev.filter(b => b.id !== blogId));
      }
    } catch (error) {
      console.error('Error deleting blog:', error);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4" data-testid="admin-login-page">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
            <div className="text-center mb-8">
              <h1 className="font-outfit font-bold text-3xl text-white mb-2">
                Admin Dashboard
              </h1>
              <p className="text-slate-400">Destaca en Línea</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={credentials.email}
                  onChange={(e) => setCredentials(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-colors"
                  placeholder="correo@ejemplo.com"
                  required
                  autoComplete="username"
                  data-testid="admin-email-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Contraseña
                </label>
                <input
                  type="password"
                  value={credentials.password}
                  onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-colors"
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  data-testid="admin-password-input"
                />
              </div>

              {authError && (
                <div className="text-red-400 text-sm text-center" data-testid="admin-error">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold rounded-xl hover:opacity-90 transition-opacity"
                data-testid="admin-login-button"
              >
                Iniciar Sesión
              </button>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={() => navigate('/')}
                className="text-slate-400 hover:text-white text-sm transition-colors"
              >
                ← Volver al sitio
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // Dashboard
  return (
    <div className="min-h-screen bg-slate-950" data-testid="admin-dashboard">
      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="font-outfit font-bold text-xl text-white">
              Admin Dashboard
            </h1>
            <span className="text-xs text-slate-500 hidden sm:inline">
              Destaca en Línea
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={fetchData}
              disabled={loading}
              className="p-2 text-slate-400 hover:text-white transition-colors"
              title="Actualizar datos"
              data-testid="refresh-button"
            >
              <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-white transition-colors"
              data-testid="logout-button"
            >
              <LogOut size={18} />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {[
            { id: 'leads', label: 'Leads Formulario', icon: Users, count: leads.length },
            { id: 'chatbot', label: 'Leads Chatbot', icon: MessageSquare, count: chatbotLeads.length },
            { id: 'cases', label: 'Casos de Éxito', icon: Award, count: successCases.length },
            { id: 'blogs', label: 'Blogs', icon: FileText, count: blogs.length }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
              data-testid={`tab-${tab.id}`}
            >
              <tab.icon size={18} />
              {tab.label}
              <span className={`px-2 py-0.5 rounded-full text-xs ${
                activeTab === tab.id ? 'bg-white/20' : 'bg-slate-700'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'leads' && (
            <motion.div
              key="leads"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              data-testid="leads-section"
            >
              <div className="bg-slate-900/50 border border-white/5 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-white/5">
                  <h2 className="font-outfit font-semibold text-xl text-white">
                    Leads del Formulario de Contacto
                  </h2>
                </div>
                
                {leads.length === 0 ? (
                  <div className="p-12 text-center text-slate-400">
                    No hay leads registrados
                  </div>
                ) : (
                  <div className="divide-y divide-white/5">
                    {leads.map((lead) => (
                      <div key={lead.id} className="p-6 hover:bg-white/5 transition-colors" data-testid={`lead-${lead.id}`}>
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-3">
                              <h3 className="font-semibold text-white">{lead.nombre}</h3>
                              <span className="px-2 py-0.5 bg-violet-500/20 text-violet-300 text-xs rounded-full">
                                {lead.status || 'nuevo'}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                              <span className="flex items-center gap-1.5">
                                <Building size={14} />
                                {lead.empresa}
                              </span>
                              <span className="flex items-center gap-1.5">
                                <Mail size={14} />
                                {lead.email}
                              </span>
                              <span className="flex items-center gap-1.5">
                                <Phone size={14} />
                                {lead.telefono}
                              </span>
                              <span className="flex items-center gap-1.5">
                                <Calendar size={14} />
                                {formatDate(lead.created_at)}
                              </span>
                            </div>
                            {lead.mensaje && (
                              <p className="text-slate-500 text-sm mt-2 line-clamp-2">
                                {lead.mensaje}
                              </p>
                            )}
                          </div>
                          <button
                            onClick={() => deleteLead(lead.id, 'form')}
                            className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                            title="Eliminar lead"
                            data-testid={`delete-lead-${lead.id}`}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'chatbot' && (
            <motion.div
              key="chatbot"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              data-testid="chatbot-section"
            >
              <div className="bg-slate-900/50 border border-white/5 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-white/5">
                  <h2 className="font-outfit font-semibold text-xl text-white">
                    Leads del Chatbot (Lead Magnet)
                  </h2>
                </div>
                
                {chatbotLeads.length === 0 ? (
                  <div className="p-12 text-center text-slate-400">
                    No hay leads del chatbot
                  </div>
                ) : (
                  <div className="divide-y divide-white/5">
                    {chatbotLeads.map((lead) => (
                      <div key={lead.id} className="p-6 hover:bg-white/5 transition-colors" data-testid={`chat-lead-${lead.id}`}>
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-3">
                              <Mail size={16} className="text-violet-400" />
                              <span className="text-white font-medium">{lead.email}</span>
                              <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-xs rounded-full">
                                {lead.source}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-slate-500">
                              <Calendar size={14} />
                              {formatDate(lead.created_at)}
                            </div>
                          </div>
                          <button
                            onClick={() => deleteLead(lead.id, 'chat')}
                            className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                            title="Eliminar lead"
                            data-testid={`delete-chat-lead-${lead.id}`}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'cases' && (
            <motion.div
              key="cases"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              data-testid="cases-section"
            >
              <div className="bg-slate-900/50 border border-white/5 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-white/5 flex items-center justify-between">
                  <h2 className="font-outfit font-semibold text-xl text-white">
                    Casos de Éxito
                  </h2>
                  <button
                    onClick={() => openCaseModal()}
                    className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors"
                    data-testid="add-case-button"
                  >
                    <Plus size={18} />
                    Añadir Caso
                  </button>
                </div>
                
                {successCases.length === 0 ? (
                  <div className="p-12 text-center text-slate-400">
                    No hay casos de éxito
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
                    {successCases.map((caso) => (
                      <div 
                        key={caso.id} 
                        className="bg-slate-800/50 border border-white/5 rounded-xl overflow-hidden"
                        data-testid={`case-${caso.id}`}
                      >
                        {caso.image_url && (
                          <div className="h-40 bg-slate-700 overflow-hidden">
                            <img 
                              src={caso.image_url} 
                              alt={caso.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="p-4">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <h3 className="font-semibold text-white">{caso.title}</h3>
                            <div className="flex gap-1">
                              <button
                                onClick={() => openCaseModal(caso)}
                                className="p-1.5 text-slate-400 hover:text-violet-400 transition-colors"
                                title="Editar"
                                data-testid={`edit-case-${caso.id}`}
                              >
                                <Edit2 size={16} />
                              </button>
                              <button
                                onClick={() => deleteCase(caso.id)}
                                className="p-1.5 text-slate-400 hover:text-red-400 transition-colors"
                                title="Eliminar"
                                data-testid={`delete-case-${caso.id}`}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                          <p className="text-xs text-violet-400 mb-1">{caso.category}</p>
                          <p className="text-xs text-slate-500 mb-2">{caso.location}</p>
                          <p className="text-sm text-slate-400 line-clamp-2 mb-3">
                            {caso.description}
                          </p>
                          {caso.url && (
                            <a
                              href={caso.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300"
                            >
                              <ExternalLink size={12} />
                              Ver proyecto
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'blogs' && (
            <motion.div
              key="blogs"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              data-testid="blogs-section"
            >
              <div className="bg-slate-900/50 border border-white/5 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-white/5 flex items-center justify-between">
                  <h2 className="font-outfit font-semibold text-xl text-white">
                    Blogs
                  </h2>
                  <button
                    onClick={() => openBlogModal()}
                    className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors"
                    data-testid="add-blog-button"
                  >
                    <Plus size={18} />
                    Añadir Blog
                  </button>
                </div>
                
                {blogs.length === 0 ? (
                  <div className="p-12 text-center text-slate-400">
                    No hay blogs
                  </div>
                ) : (
                  <div className="divide-y divide-white/5">
                    {blogs.map((blog) => (
                      <div key={blog.id} className="p-6 hover:bg-white/5 transition-colors" data-testid={`blog-${blog.id}`}>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold text-white">{blog.title}</h3>
                              <span className={`px-2 py-0.5 text-xs rounded-full ${blog.published ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-500/20 text-slate-300'}`}>
                                {blog.published ? 'Publicado' : 'Borrador'}
                              </span>
                            </div>
                            <p className="text-sm text-slate-400 mb-2">{blog.excerpt}</p>
                            <div className="flex items-center gap-4 text-xs text-slate-500">
                              <span>{blog.category}</span>
                              <span>•</span>
                              <span>{blog.author}</span>
                              <span>•</span>
                              <span>{formatDate(blog.created_at)}</span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <a
                              href={`/blog/${blog.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 text-slate-400 hover:text-violet-400 transition-colors"
                              title="Ver blog"
                            >
                              <ExternalLink size={18} />
                            </a>
                            <button
                              onClick={() => openBlogModal(blog)}
                              className="p-2 text-slate-400 hover:text-violet-400 transition-colors"
                              title="Editar"
                              data-testid={`edit-blog-${blog.id}`}
                            >
                              <Edit2 size={18} />
                            </button>
                            <button
                              onClick={() => deleteBlog(blog.id)}
                              className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                              title="Eliminar"
                              data-testid={`delete-blog-${blog.id}`}
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Case Modal */}
      <AnimatePresence>
        {showCaseModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowCaseModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-2xl bg-slate-900 border border-white/10 rounded-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
              data-testid="case-modal"
            >
              <div className="p-6 border-b border-white/10 flex items-center justify-between">
                <h3 className="font-outfit font-semibold text-xl text-white">
                  {editingCase ? 'Editar Caso de Éxito' : 'Nuevo Caso de Éxito'}
                </h3>
                <button
                  onClick={() => setShowCaseModal(false)}
                  className="p-2 text-slate-400 hover:text-white transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleCaseSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Título *
                    </label>
                    <input
                      type="text"
                      value={caseForm.title}
                      onChange={(e) => setCaseForm(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                      required
                      data-testid="case-title-input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Categoría *
                    </label>
                    <input
                      type="text"
                      value={caseForm.category}
                      onChange={(e) => setCaseForm(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                      placeholder="ej: E-commerce, Restaurante..."
                      required
                      data-testid="case-category-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Ubicación *
                    </label>
                    <input
                      type="text"
                      value={caseForm.location}
                      onChange={(e) => setCaseForm(prev => ({ ...prev, location: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                      placeholder="ej: Madrid, España"
                      required
                      data-testid="case-location-input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      URL del Proyecto
                    </label>
                    <input
                      type="url"
                      value={caseForm.url}
                      onChange={(e) => setCaseForm(prev => ({ ...prev, url: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                      placeholder="https://..."
                      data-testid="case-url-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Descripción *
                  </label>
                  <textarea
                    value={caseForm.description}
                    onChange={(e) => setCaseForm(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 resize-none"
                    required
                    data-testid="case-description-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    URL de Imagen
                  </label>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <input
                        type="url"
                        value={caseForm.image_url}
                        onChange={(e) => setCaseForm(prev => ({ ...prev, image_url: e.target.value }))}
                        className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                        placeholder="https://ejemplo.com/imagen.jpg"
                        data-testid="case-image-input"
                      />
                    </div>
                    {caseForm.image_url && (
                      <div className="w-12 h-12 bg-slate-800 rounded-xl overflow-hidden border border-slate-700">
                        <img 
                          src={caseForm.image_url} 
                          alt="Preview" 
                          className="w-full h-full object-cover"
                          onError={(e) => e.target.style.display = 'none'}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Resultados Destacados
                  </label>
                  {caseForm.results.map((result, index) => (
                    <input
                      key={index}
                      type="text"
                      value={result}
                      onChange={(e) => {
                        const newResults = [...caseForm.results];
                        newResults[index] = e.target.value;
                        setCaseForm(prev => ({ ...prev, results: newResults }));
                      }}
                      className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 mb-2"
                      placeholder={`Resultado ${index + 1}`}
                      data-testid={`case-result-${index}-input`}
                    />
                  ))}
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCaseModal(false)}
                    className="flex-1 py-3 bg-slate-800 text-slate-300 font-medium rounded-xl hover:bg-slate-700 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                    data-testid="case-submit-button"
                  >
                    <Save size={18} />
                    {editingCase ? 'Guardar Cambios' : 'Crear Caso'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Blog Modal */}
      <AnimatePresence>
        {showBlogModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowBlogModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-4xl bg-slate-900 border border-white/10 rounded-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
              data-testid="blog-modal"
            >
              <div className="p-6 border-b border-white/10 flex items-center justify-between">
                <h3 className="font-outfit font-semibold text-xl text-white">
                  {editingBlog ? 'Editar Blog' : 'Nuevo Blog'}
                </h3>
                <button
                  onClick={() => setShowBlogModal(false)}
                  className="p-2 text-slate-400 hover:text-white transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleBlogSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Título *
                    </label>
                    <input
                      type="text"
                      value={blogForm.title}
                      onChange={(e) => setBlogForm(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                      required
                      data-testid="blog-title-input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Slug (URL)
                    </label>
                    <input
                      type="text"
                      value={blogForm.slug}
                      onChange={(e) => setBlogForm(prev => ({ ...prev, slug: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                      placeholder="se-genera-automaticamente"
                      data-testid="blog-slug-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Categoría
                    </label>
                    <input
                      type="text"
                      value={blogForm.category}
                      onChange={(e) => setBlogForm(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                      data-testid="blog-category-input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Autor
                    </label>
                    <input
                      type="text"
                      value={blogForm.author}
                      onChange={(e) => setBlogForm(prev => ({ ...prev, author: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                      data-testid="blog-author-input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Estado
                    </label>
                    <button
                      type="button"
                      onClick={() => setBlogForm(prev => ({ ...prev, published: !prev.published }))}
                      className={`w-full px-4 py-2.5 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors ${
                        blogForm.published 
                          ? 'bg-emerald-600 text-white' 
                          : 'bg-slate-700 text-slate-300'
                      }`}
                      data-testid="blog-published-toggle"
                    >
                      {blogForm.published ? <Eye size={18} /> : <EyeOff size={18} />}
                      {blogForm.published ? 'Publicado' : 'Borrador'}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Imagen de Portada (URL)
                  </label>
                  <input
                    type="url"
                    value={blogForm.cover_image}
                    onChange={(e) => setBlogForm(prev => ({ ...prev, cover_image: e.target.value }))}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                    placeholder="https://ejemplo.com/imagen.jpg"
                    data-testid="blog-cover-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Extracto *
                  </label>
                  <textarea
                    value={blogForm.excerpt}
                    onChange={(e) => setBlogForm(prev => ({ ...prev, excerpt: e.target.value }))}
                    rows={2}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 resize-none"
                    placeholder="Breve descripción del artículo..."
                    required
                    data-testid="blog-excerpt-input"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-slate-300">
                      Contenido * (HTML)
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPreview(!showPreview)}
                      className="flex items-center gap-1 px-3 py-1 bg-violet-600/30 text-violet-300 rounded-lg text-xs hover:bg-violet-600/50 transition-colors"
                      data-testid="toggle-preview-btn"
                    >
                      {showPreview ? <EyeOff size={14} /> : <Eye size={14} />}
                      {showPreview ? 'Editor' : 'Vista Previa'}
                    </button>
                  </div>
                  
                  {!showPreview ? (
                    <>
                      <div className="mb-2 flex flex-wrap gap-1">
                        <button type="button" onClick={() => insertFormatting('h2')} className="px-2 py-1 bg-slate-700 text-slate-300 rounded text-xs hover:bg-slate-600" title="Título H2">H2</button>
                        <button type="button" onClick={() => insertFormatting('h3')} className="px-2 py-1 bg-slate-700 text-slate-300 rounded text-xs hover:bg-slate-600" title="Subtítulo H3">H3</button>
                        <button type="button" onClick={() => insertFormatting('p')} className="px-2 py-1 bg-slate-700 text-slate-300 rounded text-xs hover:bg-slate-600" title="Párrafo">P</button>
                        <button type="button" onClick={() => insertFormatting('bold')} className="px-2 py-1 bg-slate-700 text-slate-300 rounded text-xs hover:bg-slate-600" title="Negrita"><Bold size={12} /></button>
                        <button type="button" onClick={() => insertFormatting('italic')} className="px-2 py-1 bg-slate-700 text-slate-300 rounded text-xs hover:bg-slate-600" title="Cursiva"><Italic size={12} /></button>
                        <button type="button" onClick={() => insertFormatting('ul')} className="px-2 py-1 bg-slate-700 text-slate-300 rounded text-xs hover:bg-slate-600" title="Lista"><List size={12} /></button>
                        <button type="button" onClick={() => insertFormatting('link')} className="px-2 py-1 bg-slate-700 text-slate-300 rounded text-xs hover:bg-slate-600" title="Enlace"><LinkIcon size={12} /></button>
                        <button type="button" onClick={() => insertFormatting('blockquote')} className="px-2 py-1 bg-slate-700 text-slate-300 rounded text-xs hover:bg-slate-600" title="Cita"><Quote size={12} /></button>
                        <button type="button" onClick={() => insertFormatting('image')} className="px-2 py-1 bg-slate-700 text-slate-300 rounded text-xs hover:bg-slate-600" title="Imagen"><ImagePlus size={12} /></button>
                        <button type="button" onClick={() => insertFormatting('code')} className="px-2 py-1 bg-slate-700 text-slate-300 rounded text-xs hover:bg-slate-600" title="Código"><Code size={12} /></button>
                      </div>
                      <textarea
                        id="blog-content-textarea"
                        value={blogForm.content}
                        onChange={(e) => setBlogForm(prev => ({ ...prev, content: e.target.value }))}
                        rows={12}
                        className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 font-mono text-sm"
                        placeholder="<h2>Título del artículo</h2>
<p>Escribe el contenido de tu blog aquí...</p>"
                        data-testid="blog-content-editor"
                      />
                    </>
                  ) : (
                    <div 
                      className="w-full min-h-[300px] px-4 py-4 bg-white border border-slate-700 rounded-xl text-slate-900 overflow-auto prose prose-sm max-w-none"
                      data-testid="blog-preview-panel"
                    >
                      {blogForm.content ? (
                        <div 
                          dangerouslySetInnerHTML={{ __html: blogForm.content }}
                          className="blog-preview-content"
                        />
                      ) : (
                        <p className="text-slate-400 italic">El contenido aparecerá aquí...</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowBlogModal(false)}
                    className="flex-1 py-3 bg-slate-800 text-slate-300 font-medium rounded-xl hover:bg-slate-700 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                    data-testid="blog-submit-button"
                  >
                    <Save size={18} />
                    {editingBlog ? 'Guardar Cambios' : 'Crear Blog'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
