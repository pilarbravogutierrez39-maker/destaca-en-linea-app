import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LogOut, Loader2, CreditCard, RefreshCw, Store, Globe, Layers,
  CheckCircle2, Clock, Building2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useClientAuth, portalApi } from '@/context/ClientAuthContext';

const LOGO = 'https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/q28vbdrh_logo_blanco_2000x800.png';

const PRODUCT_META = {
  online_store: { icon: Store, label: 'Tienda Online' },
  custom_website: { icon: Globe, label: 'Web a Medida' },
  custom: { icon: Layers, label: 'Proyecto' },
};

const money = (v, c) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: (c || 'eur').toUpperCase() }).format(v || 0);

function ProjectCard({ project, onCheckout, busy }) {
  const meta = PRODUCT_META[project.product_key] || PRODUCT_META.custom;
  const Icon = meta.icon;
  const isPending = project.payment_status === 'pending';
  const subActive = project.subscription_status === 'active';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-900/70 border border-white/10 rounded-2xl p-6 flex flex-col"
      data-testid={`project-card-${project.id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold leading-tight" data-testid={`project-name-${project.id}`}>{project.name}</h3>
            <span className="text-xs text-violet-300">{meta.label}</span>
          </div>
        </div>
        {isPending ? (
          <span className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 whitespace-nowrap" data-testid={`project-status-${project.id}`}>
            <Clock className="w-3 h-3" /> Pendiente
          </span>
        ) : (
          <span className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 whitespace-nowrap" data-testid={`project-status-${project.id}`}>
            <CheckCircle2 className="w-3 h-3" /> Pagado
          </span>
        )}
      </div>

      <p className="text-slate-400 text-sm mt-4 leading-relaxed">{project.description}</p>

      <div className="grid grid-cols-2 gap-3 mt-5">
        <div className="bg-slate-800/50 rounded-xl px-4 py-3">
          <p className="text-[11px] uppercase tracking-wide text-slate-500">Valor total</p>
          <p className="text-white font-semibold">{money(project.total_amount, project.currency)}</p>
        </div>
        <div className="bg-slate-800/50 rounded-xl px-4 py-3">
          <p className="text-[11px] uppercase tracking-wide text-slate-500">Anticipo</p>
          <p className="text-white font-semibold">{money(project.deposit_amount, project.currency)}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <Button
          disabled={!isPending || !!busy}
          onClick={() => onCheckout(project.id, 'deposit')}
          className="w-full bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white rounded-full disabled:opacity-40 disabled:cursor-not-allowed"
          data-testid={`pay-deposit-btn-${project.id}`}
        >
          {busy === 'deposit' ? <Loader2 className="w-4 h-4 animate-spin" /> : (<><CreditCard className="w-4 h-4 mr-2" /> Pagar Anticipo del Proyecto</>)}
        </Button>

        {subActive ? (
          <div className="w-full text-center text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-full py-2.5 flex items-center justify-center gap-2" data-testid={`sub-active-${project.id}`}>
            <CheckCircle2 className="w-4 h-4" /> Mantenimiento activo
          </div>
        ) : (
          <Button
            variant="outline"
            disabled={!isPending || !!busy}
            onClick={() => onCheckout(project.id, 'subscription')}
            className="w-full border-violet-500/40 bg-transparent text-violet-200 hover:bg-violet-500/10 hover:text-white rounded-full disabled:opacity-40 disabled:cursor-not-allowed"
            data-testid={`subscribe-btn-${project.id}`}
          >
            {busy === 'subscription' ? <Loader2 className="w-4 h-4 animate-spin" /> : (<><RefreshCw className="w-4 h-4 mr-2" /> Suscribirse al Mantenimiento</>)}
          </Button>
        )}
      </div>
    </motion.div>
  );
}

export default function ClientDashboardPage() {
  const { client, logout } = useClientAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState({});

  const load = useCallback(async () => {
    try {
      const { data } = await portalApi.get('/projects');
      setProjects(data);
    } catch (e) {
      toast.error('No se pudieron cargar los proyectos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCheckout = async (projectId, kind) => {
    setBusy((b) => ({ ...b, [projectId]: kind }));
    try {
      const endpoint = kind === 'deposit' ? '/checkout/deposit' : '/checkout/subscription';
      const { data } = await portalApi.post(endpoint, {
        project_id: projectId,
        origin_url: window.location.origin,
      });
      window.location.href = data.checkout_url;
    } catch (err) {
      toast.error(err.response?.data?.detail || 'No se pudo iniciar el pago');
      setBusy((b) => ({ ...b, [projectId]: null }));
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/portal/login');
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <img src={LOGO} alt="Destaca en Línea" className="h-11 w-auto" />
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-white text-sm font-medium flex items-center gap-1.5 justify-end" data-testid="client-company-name">
                <Building2 className="w-3.5 h-3.5 text-violet-400" />{client?.razon_social}
              </p>
              <p className="text-slate-500 text-xs">{client?.contact_name}</p>
            </div>
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="text-slate-300 hover:text-white hover:bg-white/5"
              data-testid="logout-button"
            >
              <LogOut className="w-4 h-4 sm:mr-2" /> <span className="hidden sm:inline">Salir</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white" data-testid="dashboard-title">Mis Proyectos / Pedidos</h1>
          <p className="text-slate-400 mt-1">Gestiona el estado y los pagos de tus proyectos con Destaca en Línea.</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-24" data-testid="projects-loading">
            <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-24 text-slate-500" data-testid="projects-empty">
            Aún no tienes proyectos asignados.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6" data-testid="projects-grid">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} onCheckout={handleCheckout} busy={busy[p.id]} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
