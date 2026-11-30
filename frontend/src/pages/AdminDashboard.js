import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Megaphone, FileText, Briefcase, Image as ImageIcon,
  Users, ShieldCheck, LogOut, Menu, X, Globe, FolderKanban, Contact, Images, MailPlus,
} from 'lucide-react';
import { API_URL, api } from '@/components/admin/adminApi';
import OverviewModule from '@/components/admin/OverviewModule';
import PromotionsModule from '@/components/admin/PromotionsModule';
import BlogsModule from '@/components/admin/BlogsModule';
import PortfolioModule from '@/components/admin/PortfolioModule';
import MediaModule from '@/components/admin/MediaModule';
import LeadsModule from '@/components/admin/LeadsModule';
import UsersModule from '@/components/admin/UsersModule';
import ProjectsModule from '@/components/admin/ProjectsModule';
import ClientsModule from '@/components/admin/ClientsModule';
import SiteModule from '@/components/admin/SiteModule';
import MarketingModule from '@/components/admin/marketing/MarketingModule';
import { BRAND_LOGO } from '@/lib/brand';

const MODULES = [
  { id: 'overview', label: 'Panel Principal', icon: LayoutDashboard },
  { id: 'clients', label: 'Clientes', icon: Contact },
  { id: 'projects', label: 'Proyectos B2B', icon: FolderKanban },
  { id: 'promotions', label: 'Promociones', icon: Megaphone },
  { id: 'blogs', label: 'Blog y Contenido', icon: FileText },
  { id: 'portfolio', label: 'Servicios y Portafolio', icon: Briefcase },
  { id: 'site', label: 'Imágenes del Hero', icon: Images },
  { id: 'media', label: 'Biblioteca de Medios', icon: ImageIcon },
  { id: 'leads', label: 'Leads (CRM)', icon: Users },
  { id: 'marketing', label: 'Marketing (Email)', icon: MailPlus, adminOnly: true },
  { id: 'users', label: 'Usuarios y Roles', icon: ShieldCheck, adminOnly: true },
];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [activeModule, setActiveModule] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const logout = useCallback(() => {
    localStorage.removeItem('adminToken');
    setUser(null);
    setCredentials({ email: '', password: '' });
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      setChecking(false);
      return;
    }
    api('/api/admin/me')
      .then((me) => setUser(me))
      .catch(() => logout())
      .finally(() => setChecking(false));
  }, [logout]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const response = await fetch(`${API_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        localStorage.setItem('adminToken', data.token);
        setUser({ email: credentials.email, role: data.role, name: data.name });
      } else {
        setAuthError(typeof data.detail === 'string' ? data.detail : 'Credenciales incorrectas');
      }
    } catch {
      setAuthError('Error de conexión');
    }
  };

  if (checking) {
    return <div className="brand-view min-h-screen flex items-center justify-center" data-testid="admin-loading">Cargando...</div>;
  }

  // Login Screen
  if (!user) {
    return (
      <div className="brand-view brand-workspace flex items-center justify-center p-4" data-testid="admin-login-page">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="brand-auth-panel brand-surface border rounded-xl p-8">
            <div className="brand-logo-support mx-auto mb-8"><img src={BRAND_LOGO} className="brand-logo" width="156" height="62" alt="Destaca en Línea" data-testid="admin-login-logo" /></div>
            <div className="text-center mb-8">
              <h1 className="font-outfit font-bold text-3xl text-white mb-2">Panel de Control</h1>
              <p className="text-slate-400">Destaca en Línea</p>
            </div>
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                <input
                  type="email"
                  value={credentials.email}
                  onChange={(e) => setCredentials((p) => ({ ...p, email: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-colors"
                  placeholder="correo@ejemplo.com"
                  required
                  autoComplete="username"
                  data-testid="admin-email-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Contraseña</label>
                <input
                  type="password"
                  value={credentials.password}
                  onChange={(e) => setCredentials((p) => ({ ...p, password: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-colors"
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  data-testid="admin-password-input"
                />
              </div>
              {authError && <div className="text-red-400 text-sm text-center" data-testid="admin-error">{authError}</div>}
              <button
                type="submit"
                className="brand-button w-full"
                data-testid="admin-login-button"
              >
                Iniciar Sesión
              </button>
            </form>
            <div className="mt-6 text-center">
              <button onClick={() => navigate('/')} className="text-slate-400 hover:text-white text-sm transition-colors" data-testid="admin-back-to-site">
                ← Volver al sitio
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  const visibleModules = MODULES.filter((m) => !m.adminOnly || user.role === 'admin');
  const activeMeta = MODULES.find((m) => m.id === activeModule) || MODULES[0];

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-white/5">
        <img src={BRAND_LOGO} className="brand-logo mb-3" width="156" height="62" alt="Destaca en Línea" data-testid="admin-sidebar-logo" />
        <h1 className="sr-only">Destaca en Línea</h1>
        <p className="text-[11px] text-slate-500 uppercase tracking-widest mt-0.5">Panel de Control</p>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {visibleModules.map((m) => {
          const Icon = m.icon;
          const active = activeModule === m.id;
          return (
            <button
              key={m.id}
              onClick={() => { setActiveModule(m.id); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                active ? 'bg-violet-600 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
              data-testid={`nav-${m.id}`}
            >
              <Icon size={17} />
              {m.label}
            </button>
          );
        })}
      </nav>
      <div className="p-3 border-t border-white/5 space-y-1">
        <a href="/" target="_blank" rel="noopener noreferrer" className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-slate-400 hover:bg-white/5 hover:text-white transition-colors" data-testid="admin-view-site-link">
          <Globe size={17} /> Ver sitio web
        </a>
        <button onClick={logout} className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-slate-400 hover:bg-red-900/30 hover:text-red-300 transition-colors" data-testid="logout-button">
          <LogOut size={17} /> Cerrar sesión
        </button>
      </div>
    </div>
  );

  return (
    <div className="brand-view brand-workspace flex" data-testid="admin-dashboard">
      {/* Desktop sidebar */}
      <aside className="brand-dark hidden lg:block w-64 border-r border-white/5 fixed inset-y-0 left-0 z-40">
        <Sidebar />
      </aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <aside className="brand-dark relative w-64 border-r border-white/10">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-3 p-3 text-slate-400" aria-label="Cerrar menú" data-testid="admin-sidebar-close"><X size={18} /></button>
            <Sidebar />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 lg:ml-64 min-w-0">
        <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-xl border-b border-white/5 px-4 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-slate-400 hover:text-white" data-testid="mobile-menu-btn">
              <Menu size={20} />
            </button>
            <h2 className="font-outfit font-semibold text-white">{activeMeta.label}</h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm text-white font-medium leading-tight">{user.name || user.email}</p>
              <p className={`text-[10px] uppercase font-bold ${user.role === 'admin' ? 'text-violet-400' : 'text-cyan-400'}`} data-testid="user-role-badge">
                {user.role === 'admin' ? 'Administrador' : 'Editor'}
              </p>
            </div>
            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white ${user.role === 'admin' ? 'bg-violet-600' : 'bg-cyan-600'}`}>
              {(user.name || user.email).charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="p-4 lg:p-8">
          {activeModule === 'overview' && <OverviewModule />}
          {activeModule === 'clients' && <ClientsModule />}
          {activeModule === 'projects' && <ProjectsModule />}
          {activeModule === 'promotions' && <PromotionsModule />}
          {activeModule === 'blogs' && <BlogsModule />}
          {activeModule === 'portfolio' && <PortfolioModule />}
          {activeModule === 'site' && <SiteModule />}
          {activeModule === 'media' && <MediaModule />}
          {activeModule === 'leads' && <LeadsModule />}
          {activeModule === 'marketing' && user.role === 'admin' && <MarketingModule />}
          {activeModule === 'users' && user.role === 'admin' && <UsersModule currentUser={user} />}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
