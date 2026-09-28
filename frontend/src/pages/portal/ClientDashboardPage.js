import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LogOut, Loader2, CreditCard, RefreshCw, Store, Globe, Layers,
  CheckCircle2, Clock, Building2, X, FileText, Download, Receipt,
  Wrench, Bug, Search, Sparkles, Headphones,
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

const PAY_STATUS = {
  pending: { label: 'Pendiente', cls: 'bg-amber-500/15 text-amber-300', Icon: Clock },
  partial: { label: 'Pago parcial', cls: 'bg-sky-500/15 text-sky-300', Icon: Clock },
  paid: { label: 'Pagado', cls: 'bg-emerald-500/15 text-emerald-300', Icon: CheckCircle2 },
};

const MAINT_FEATURES = [
  { icon: Bug, text: 'Solución de bugs y errores del sitio' },
  { icon: RefreshCw, text: 'Actualizaciones de seguridad y plugins' },
  { icon: Search, text: 'Mejoras de posicionamiento (SEO)' },
  { icon: Sparkles, text: 'Cambios y ajustes de contenido' },
  { icon: Headphones, text: 'Soporte técnico prioritario' },
];

const money = (v, c) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: (c || 'eur').toUpperCase() }).format(Number(v) || 0);

function DepositModal({ project, onClose, onConfirm, busy }) {
  const total = Number(project.total_amount) || 0;
  const paid = Number(project.amount_paid) || 0;
  const remaining = Number(project.amount_remaining ?? total - paid) || 0;
  const options = [30, 50, 100].map((pct) => ({
    pct,
    amount: Math.min(Math.round((total * pct) / 100 * 100) / 100, remaining),
  }));
  const [selected, setSelected] = useState(options[0].pct);

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-slate-900 border border-white/10 rounded-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        data-testid="deposit-modal"
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <h3 className="font-semibold text-white">Pagar anticipo</h3>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white" data-testid="deposit-modal-close"><X size={18} /></button>
        </div>
        <div className="p-5">
          <p className="text-slate-400 text-sm mb-1">{project.name}</p>
          <div className="flex justify-between text-xs text-slate-500 mb-5">
            <span>Total: <span className="text-white">{money(total, project.currency)}</span></span>
            <span>Restante: <span className="text-violet-300">{money(remaining, project.currency)}</span></span>
          </div>

          <p className="text-slate-300 text-sm font-medium mb-3">Elige el porcentaje a pagar:</p>
          <div className="grid grid-cols-3 gap-3 mb-6">
            {options.map((o) => (
              <button
                key={o.pct}
                onClick={() => setSelected(o.pct)}
                disabled={o.amount <= 0}
                className={`rounded-xl border p-3 text-center transition-colors disabled:opacity-30 disabled:cursor-not-allowed ${
                  selected === o.pct ? 'border-violet-500 bg-violet-500/15' : 'border-white/10 bg-slate-800/60 hover:border-white/20'
                }`}
                data-testid={`deposit-pct-${o.pct}`}
              >
                <div className="text-white font-bold text-lg">{o.pct}%</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{money(o.amount, project.currency)}</div>
              </button>
            ))}
          </div>

          <Button
            disabled={!!busy}
            onClick={() => onConfirm(selected)}
            className="w-full bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white rounded-full py-6"
            data-testid="deposit-confirm-btn"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : (<><CreditCard className="w-4 h-4 mr-2" /> Continuar al pago seguro</>)}
          </Button>
          <p className="text-[11px] text-slate-500 text-center mt-3">Pago seguro procesado por Stripe · factura a nombre de tu empresa.</p>
        </div>
      </motion.div>
    </div>
  );
}

function ProjectCard({ project, onDeposit, onSubscribe, busy }) {
  const meta = PRODUCT_META[project.product_key] || PRODUCT_META.custom;
  const Icon = meta.icon;
  const st = PAY_STATUS[project.payment_status] || PAY_STATUS.pending;
  const StIcon = st.Icon;
  const total = Number(project.total_amount) || 0;
  const paid = Number(project.amount_paid) || 0;
  const remaining = Number(project.amount_remaining ?? total - paid) || 0;
  const canPay = remaining > 0.009;
  const subActive = project.subscription_status === 'active';
  const pct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;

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
        <span className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${st.cls}`} data-testid={`project-status-${project.id}`}>
          <StIcon className="w-3 h-3" /> {st.label}
        </span>
      </div>

      <p className="text-slate-400 text-sm mt-4 leading-relaxed">{project.description}</p>

      <div className="grid grid-cols-2 gap-3 mt-5">
        <div className="bg-slate-800/50 rounded-xl px-4 py-3">
          <p className="text-[11px] uppercase tracking-wide text-slate-500">Valor total</p>
          <p className="text-white font-semibold">{money(total, project.currency)}</p>
        </div>
        <div className="bg-slate-800/50 rounded-xl px-4 py-3">
          <p className="text-[11px] uppercase tracking-wide text-slate-500">{canPay ? 'Pendiente' : 'Pagado'}</p>
          <p className="text-white font-semibold">{money(canPay ? remaining : total, project.currency)}</p>
        </div>
      </div>

      {paid > 0 && (
        <div className="mt-4">
          <div className="flex justify-between text-[11px] text-slate-400 mb-1">
            <span>Pagado {money(paid, project.currency)}</span>
            <span>{pct}%</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3">
        <Button
          disabled={!canPay || !!busy}
          onClick={() => onDeposit(project)}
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
            disabled={!!busy}
            onClick={() => onSubscribe(project.id)}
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

function InvoiceRow({ inv }) {
  const url = inv.invoice_pdf || inv.hosted_invoice_url || inv.receipt_url;
  const concept = inv.type === 'subscription'
    ? 'Mantenimiento web'
    : inv.type === 'maintenance'
      ? 'Mantenimiento y Soporte'
      : `Anticipo${inv.percentage ? ` (${inv.percentage}%)` : ''}`;
  return (
    <div className="flex items-center justify-between gap-3 p-4 hover:bg-white/5 transition-colors" data-testid={`invoice-row-${inv.session_id}`}>
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-lg bg-violet-500/15 flex items-center justify-center shrink-0">
          <Receipt className="w-4 h-4 text-violet-300" />
        </div>
        <div className="min-w-0">
          <p className="text-white text-sm font-medium truncate">{inv.project_name} · {concept}</p>
          <p className="text-xs text-slate-500">{inv.date ? new Date(inv.date).toLocaleDateString('es-ES') : ''}</p>
        </div>
      </div>
      <div className="flex items-center gap-4 shrink-0">
        <span className="text-white text-sm font-semibold">{inv.amount ? money(inv.amount, inv.currency) : ''}</span>
        {url ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-violet-300 hover:text-violet-200 text-sm" data-testid={`invoice-download-${inv.session_id}`}>
            <Download className="w-4 h-4" /> Descargar
          </a>
        ) : (
          <span className="text-xs text-slate-600">—</span>
        )}
      </div>
    </div>
  );
}

function MaintenanceCard({ active, busy, onSubscribe }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-900/70 border border-white/10 rounded-3xl overflow-hidden"
      data-testid="maintenance-card"
    >
      <div className="p-8 bg-gradient-to-br from-violet-600/20 to-pink-600/10 border-b border-white/10">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center">
            <Wrench className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Mantenimiento y Soporte Web Mensual</h2>
            <p className="text-violet-200 text-sm">Soporte manual gestionado por nuestro equipo</p>
          </div>
        </div>
        <p className="text-slate-300 text-sm leading-relaxed mt-3">
          Nos encargamos del cuidado continuo de tu sitio web con intervención manual de nuestros especialistas.
          Suscripción mensual que puedes cancelar cuando quieras.
        </p>
      </div>

      <div className="p-8">
        <ul className="space-y-3 mb-8">
          {MAINT_FEATURES.map((f, i) => {
            const FIcon = f.icon;
            return (
              <li key={i} className="flex items-center gap-3 text-slate-200 text-sm">
                <span className="w-8 h-8 rounded-lg bg-violet-500/15 flex items-center justify-center shrink-0">
                  <FIcon className="w-4 h-4 text-violet-300" />
                </span>
                {f.text}
              </li>
            );
          })}
        </ul>

        {active ? (
          <div className="w-full text-center text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-full py-3 flex items-center justify-center gap-2" data-testid="maintenance-active">
            <CheckCircle2 className="w-4 h-4" /> Suscripción activa · gracias por confiar en nosotros
          </div>
        ) : (
          <Button
            disabled={!!busy}
            onClick={onSubscribe}
            className="w-full bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white rounded-full py-6"
            data-testid="maintenance-subscribe-btn"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : (<><CreditCard className="w-4 h-4 mr-2" /> Suscribirme al Mantenimiento</>)}
          </Button>
        )}
        <p className="text-[11px] text-slate-500 text-center mt-3">
          Pago seguro con Stripe · se te enviará un recibo por correo cada mes.
        </p>
      </div>
    </motion.div>
  );
}

export default function ClientDashboardPage() {
  const { client, logout, refresh } = useClientAuth();
  const navigate = useNavigate();
  const isIndividual = client?.account_type === 'individual';

  const [projects, setProjects] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [maintActive, setMaintActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState({});
  const [maintBusy, setMaintBusy] = useState(false);
  const [depositProject, setDepositProject] = useState(null);

  const load = useCallback(async () => {
    try {
      if (isIndividual) {
        const [m, inv] = await Promise.all([
          portalApi.get('/maintenance').catch(() => ({ data: { status: 'none' } })),
          portalApi.get('/invoices').catch(() => ({ data: [] })),
        ]);
        setMaintActive(m.data.status === 'active');
        setInvoices(inv.data);
      } else {
        const [p, inv] = await Promise.all([
          portalApi.get('/projects'),
          portalApi.get('/invoices').catch(() => ({ data: [] })),
        ]);
        setProjects(p.data);
        setInvoices(inv.data);
      }
    } catch (e) {
      toast.error('No se pudieron cargar los datos');
    } finally {
      setLoading(false);
    }
  }, [isIndividual]);

  useEffect(() => { load(); }, [load]);

  const startDeposit = async (projectId, percentage) => {
    setBusy((b) => ({ ...b, [projectId]: 'deposit' }));
    try {
      const { data } = await portalApi.post('/checkout/deposit', {
        project_id: projectId, origin_url: window.location.origin, percentage,
      });
      window.location.href = data.checkout_url;
    } catch (err) {
      toast.error(err.response?.data?.detail || 'No se pudo iniciar el pago');
      setBusy((b) => ({ ...b, [projectId]: null }));
    }
  };

  const handleSubscribe = async (projectId) => {
    setBusy((b) => ({ ...b, [projectId]: 'subscription' }));
    try {
      const { data } = await portalApi.post('/checkout/subscription', {
        project_id: projectId, origin_url: window.location.origin,
      });
      window.location.href = data.checkout_url;
    } catch (err) {
      toast.error(err.response?.data?.detail || 'No se pudo iniciar la suscripción');
      setBusy((b) => ({ ...b, [projectId]: null }));
    }
  };

  const subscribeMaintenance = async () => {
    setMaintBusy(true);
    try {
      const { data } = await portalApi.post('/checkout/maintenance', { origin_url: window.location.origin });
      window.location.href = data.checkout_url;
    } catch (err) {
      toast.error(err.response?.data?.detail || 'No se pudo iniciar la suscripción');
      setMaintBusy(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/portal/login');
  };

  const displayName = client?.razon_social || client?.name || client?.contact_name;

  return (
    <div className="min-h-screen bg-slate-950">
      <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <img src={LOGO} alt="Destaca en Línea" className="h-11 w-auto" />
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-white text-sm font-medium flex items-center gap-1.5 justify-end" data-testid="client-company-name">
                <Building2 className="w-3.5 h-3.5 text-violet-400" />{displayName}
              </p>
              <p className="text-slate-500 text-xs">{isIndividual ? 'Cuenta particular' : client?.contact_name}</p>
            </div>
            <Button variant="ghost" onClick={handleLogout} className="text-slate-300 hover:text-white hover:bg-white/5" data-testid="logout-button">
              <LogOut className="w-4 h-4 sm:mr-2" /> <span className="hidden sm:inline">Salir</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white" data-testid="dashboard-title">
            {isIndividual ? 'Mi Servicio de Soporte' : 'Mis Proyectos / Pedidos'}
          </h1>
          <p className="text-slate-400 mt-1">
            {isIndividual
              ? 'Gestiona tu suscripción de mantenimiento y consulta tus recibos.'
              : 'Gestiona el estado y los pagos de tus proyectos con Destaca en Línea.'}
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-24" data-testid="projects-loading">
            <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
          </div>
        ) : isIndividual ? (
          <div className="max-w-2xl">
            <MaintenanceCard active={maintActive} busy={maintBusy} onSubscribe={subscribeMaintenance} />
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-20 text-slate-500 border border-dashed border-white/10 rounded-2xl" data-testid="projects-empty">
            Todavía no tienes proyectos asignados.<br />
            <span className="text-sm">Nuestro equipo los añadirá a tu cuenta en breve.</span>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6" data-testid="projects-grid">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} onDeposit={setDepositProject} onSubscribe={handleSubscribe} busy={busy[p.id]} />
            ))}
          </div>
        )}

        {/* Payment history */}
        <section className="mt-12" data-testid="invoices-section">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-5 h-5 text-violet-400" />
            <h2 className="text-xl font-bold text-white">{isIndividual ? 'Historial de Recibos' : 'Historial de Facturas'}</h2>
          </div>
          <div className="rounded-2xl bg-slate-900/60 border border-white/10 overflow-hidden">
            {invoices.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm" data-testid="invoices-empty">
                Aún no hay pagos registrados. Tus {isIndividual ? 'recibos' : 'facturas'} aparecerán aquí tras tu primer pago.
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {invoices.map((inv) => <InvoiceRow key={inv.session_id} inv={inv} />)}
              </div>
            )}
          </div>
        </section>
      </main>

      {depositProject && (
        <DepositModal
          project={depositProject}
          busy={busy[depositProject.id] === 'deposit'}
          onClose={() => setDepositProject(null)}
          onConfirm={(pct) => startDeposit(depositProject.id, pct)}
        />
      )}
    </div>
  );
}
