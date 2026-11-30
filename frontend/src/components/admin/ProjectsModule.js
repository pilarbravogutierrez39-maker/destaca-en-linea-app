import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Building2, RefreshCw, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { api, formatDate } from './adminApi';
import { Modal, Field, EmptyState, inputCls, btnPrimary } from './AdminUI';

const PRODUCTS = [
  { value: 'custom_website', label: 'Web a Medida' },
  { value: 'online_store', label: 'Tienda Online' },
  { value: 'custom', label: 'Proyecto personalizado' },
];

const PAY_STATUS = {
  pending: { label: 'Pendiente', cls: 'bg-amber-500/20 text-amber-300' },
  partial: { label: 'Parcial', cls: 'bg-sky-500/20 text-sky-300' },
  paid: { label: 'Pagado', cls: 'bg-emerald-500/20 text-emerald-300' },
};

const money = (v, c) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: (c || 'eur').toUpperCase() }).format(Number(v) || 0);

const emptyForm = {
  client_id: '', name: '', description: '', product_key: 'custom_website',
  currency: 'eur', total_amount: '', deposit_amount: '',
};

const ProjectForm = ({ clients, editing, onSaved, onClose }) => {
  const [form, setForm] = useState(
    editing
      ? {
          client_id: editing.client_id, name: editing.name, description: editing.description || '',
          product_key: editing.product_key || 'custom', currency: editing.currency || 'eur',
          total_amount: editing.total_amount ?? '', deposit_amount: editing.deposit_amount ?? '',
          payment_status: editing.payment_status || 'pending', amount_paid: editing.amount_paid ?? 0,
          subscription_status: editing.subscription_status || 'none',
        }
      : emptyForm
  );
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.client_id) return toast.error('Selecciona un cliente');
    setSaving(true);
    try {
      const payload = {
        ...form,
        total_amount: parseFloat(form.total_amount) || 0,
        deposit_amount: parseFloat(form.deposit_amount) || 0,
      };
      if (editing) {
        payload.amount_paid = parseFloat(form.amount_paid) || 0;
        await api(`/api/admin/projects/${editing.id}`, { method: 'PUT', body: payload });
        toast.success('Proyecto actualizado');
      } else {
        await api('/api/admin/projects', { method: 'POST', body: payload });
        toast.success('Proyecto creado');
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={editing ? 'Editar proyecto' : 'Nuevo proyecto'} onClose={onClose} testId="project-form-modal">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Cliente">
          <select value={form.client_id} onChange={set('client_id')} className={inputCls} disabled={!!editing} data-testid="project-client-select">
            <option value="">Selecciona una empresa…</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.razon_social} · {c.email}</option>
            ))}
          </select>
        </Field>
        <Field label="Nombre del proyecto">
          <input value={form.name} onChange={set('name')} className={inputCls} required placeholder="Desarrollo E-commerce B2B" data-testid="project-name-input" />
        </Field>
        <Field label="Descripción">
          <textarea value={form.description} onChange={set('description')} className={inputCls} rows={2} placeholder="Breve descripción del proyecto" data-testid="project-desc-input" />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Tipo de producto">
            <select value={form.product_key} onChange={set('product_key')} className={inputCls} data-testid="project-product-select">
              {PRODUCTS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </Field>
          <Field label="Moneda">
            <select value={form.currency} onChange={set('currency')} className={inputCls} data-testid="project-currency-select">
              <option value="eur">EUR (€)</option>
              <option value="usd">USD ($)</option>
            </select>
          </Field>
          <Field label="Importe total">
            <input type="number" step="0.01" min="0" value={form.total_amount} onChange={set('total_amount')} className={inputCls} required placeholder="4800" data-testid="project-total-input" />
          </Field>
          <Field label="Anticipo sugerido">
            <input type="number" step="0.01" min="0" value={form.deposit_amount} onChange={set('deposit_amount')} className={inputCls} placeholder="1440" data-testid="project-deposit-input" />
          </Field>
        </div>

        {editing && (
          <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-4">
            <Field label="Estado de pago">
              <select value={form.payment_status} onChange={set('payment_status')} className={inputCls} data-testid="project-paystatus-select">
                <option value="pending">Pendiente</option>
                <option value="partial">Parcial</option>
                <option value="paid">Pagado</option>
              </select>
            </Field>
            <Field label="Importe pagado">
              <input type="number" step="0.01" min="0" value={form.amount_paid} onChange={set('amount_paid')} className={inputCls} data-testid="project-amountpaid-input" />
            </Field>
            <Field label="Mantenimiento">
              <select value={form.subscription_status} onChange={set('subscription_status')} className={inputCls} data-testid="project-substatus-select">
                <option value="none">Sin suscripción</option>
                <option value="active">Activo</option>
              </select>
            </Field>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm text-slate-400 hover:text-white" data-testid="project-edit-cancel">Cancelar</button>
          <button type="submit" disabled={saving} className={btnPrimary} data-testid="project-save-btn">
            {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Crear proyecto'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

const ProjectsModule = () => {
  const [clients, setClients] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [clientFilter, setClientFilter] = useState('all');

  const load = useCallback(async () => {
    try {
      const [c, p] = await Promise.all([api('/api/admin/clients'), api('/api/admin/projects')]);
      setClients(c);
      setProjects(p);
    } catch {
      toast.error('Error cargando proyectos');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const remove = async (p) => {
    if (!window.confirm(`¿Eliminar el proyecto "${p.name}"?`)) return;
    try {
      await api(`/api/admin/projects/${p.id}`, { method: 'DELETE' });
      toast.success('Proyecto eliminado');
      setProjects((prev) => prev.filter((x) => x.id !== p.id));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filtered = clientFilter === 'all' ? projects : projects.filter((p) => p.client_id === clientFilter);

  return (
    <div data-testid="projects-module">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="font-outfit font-semibold text-lg text-white">Proyectos B2B</h2>
          <p className="text-sm text-slate-400">{clients.length} clientes · {projects.length} proyectos</p>
        </div>
        <button onClick={() => { setEditing(null); setShowForm(true); }} className={btnPrimary} data-testid="new-project-btn">
          <Plus size={16} /> Nuevo proyecto
        </button>
      </div>

      <div className="flex gap-2 mb-4 flex-wrap">
        <button onClick={() => setClientFilter('all')} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${clientFilter === 'all' ? 'bg-violet-600 text-white' : 'bg-slate-800/60 text-slate-400 hover:text-white'}`} data-testid="project-filter-all">
          Todos <span className="ml-1 opacity-60">{projects.length}</span>
        </button>
        {clients.map((c) => (
          <button key={c.id} onClick={() => setClientFilter(c.id)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${clientFilter === c.id ? 'bg-violet-600 text-white' : 'bg-slate-800/60 text-slate-400 hover:text-white'}`} data-testid={`project-filter-${c.id}`}>
            {c.razon_social} <span className="ml-1 opacity-60">{c.project_count}</span>
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-slate-900/60 border border-white/5 overflow-hidden">
        {loading ? (
          <EmptyState text="Cargando…" />
        ) : filtered.length === 0 ? (
          <EmptyState text="No hay proyectos. Crea el primero para un cliente." />
        ) : (
          <div className="divide-y divide-white/5">
            {filtered.map((p) => {
              const st = PAY_STATUS[p.payment_status] || PAY_STATUS.pending;
              const total = Number(p.total_amount) || 0;
              const paid = Number(p.amount_paid) || 0;
              const pct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;
              return (
                <div key={p.id} className="p-5 hover:bg-white/5 transition-colors" data-testid={`admin-project-${p.id}`}>
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-white text-sm">{p.name}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${st.cls}`}>{st.label}</span>
                        {p.subscription_status === 'active' && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/20 text-emerald-300 flex items-center gap-1"><RefreshCw size={10} /> Mantenimiento</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 flex items-center gap-1"><Building2 size={12} />{p.client_razon_social} · {p.client_email}</p>
                      <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                        <span>Total: <span className="text-white">{money(total, p.currency)}</span></span>
                        <span>Pagado: <span className="text-emerald-300">{money(paid, p.currency)}</span></span>
                        <span>{formatDate(p.created_at)}</span>
                      </div>
                      {paid > 0 && (
                        <div className="w-full max-w-xs h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
                          <div className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500" style={{ width: `${pct}%` }} />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button onClick={() => { setEditing(p); setShowForm(true); }} className="p-2 text-slate-400 hover:text-violet-300 transition-colors" data-testid={`edit-project-${p.id}`}>
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => remove(p)} className="p-2 text-slate-500 hover:text-red-400 transition-colors" data-testid={`delete-project-${p.id}`}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showForm && (
        <ProjectForm
          clients={clients}
          editing={editing}
          onSaved={load}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
};

export default ProjectsModule;
