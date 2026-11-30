import { useState, useEffect, useCallback } from 'react';
import {
  Pencil, Trash2, Building2, UserRound, Mail, Phone, FolderKanban,
  ChevronDown, ChevronRight, ReceiptText, ExternalLink, FileText, Wrench,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, formatDate } from './adminApi';
import { Modal, Field, EmptyState, inputCls, btnPrimary } from './AdminUI';

const TYPE_BADGE = {
  business: { label: 'Empresa', cls: 'bg-violet-500/20 text-violet-300', Icon: Building2 },
  individual: { label: 'Particular', cls: 'bg-sky-500/20 text-sky-300', Icon: UserRound },
};

const fmtMoney = (amount, currency = 'eur') => {
  const n = Number(amount || 0);
  try {
    return new Intl.NumberFormat('es-ES', { style: 'currency', currency: (currency || 'eur').toUpperCase() }).format(n);
  } catch {
    return `${n.toFixed(2)} ${(currency || 'eur').toUpperCase()}`;
  }
};

const TXN_LABEL = {
  deposit: 'Anticipo de proyecto',
  subscription: 'Mantenimiento (proyecto)',
  maintenance: 'Mantenimiento y Soporte',
};

const ClientEditForm = ({ client, onSaved, onClose }) => {
  const isBiz = (client.account_type || 'business') === 'business';
  const [form, setForm] = useState({
    email: client.email || '',
    contact_name: client.contact_name || '',
    name: client.name || '',
    razon_social: client.razon_social || '',
    tax_id: client.tax_id || '',
    phone: client.phone || '',
  });
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = isBiz
        ? { email: form.email, contact_name: form.contact_name, razon_social: form.razon_social, tax_id: form.tax_id, phone: form.phone }
        : { email: form.email, name: form.name, phone: form.phone };
      await api(`/api/admin/clients/${client.id}`, { method: 'PUT', body: payload });
      toast.success('Cliente actualizado');
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Editar cliente" onClose={onClose} testId="client-form-modal">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Correo electrónico">
          <input type="email" value={form.email} onChange={set('email')} className={inputCls} required data-testid="client-email-input" />
        </Field>
        {isBiz ? (
          <>
            <Field label="Razón Social">
              <input value={form.razon_social} onChange={set('razon_social')} className={inputCls} data-testid="client-razon-input" />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="NIF / CIF / EIN">
                <input value={form.tax_id} onChange={set('tax_id')} className={inputCls} data-testid="client-taxid-input" />
              </Field>
              <Field label="Persona de contacto">
                <input value={form.contact_name} onChange={set('contact_name')} className={inputCls} data-testid="client-contact-input" />
              </Field>
            </div>
          </>
        ) : (
          <Field label="Nombre completo">
            <input value={form.name} onChange={set('name')} className={inputCls} data-testid="client-name-input" />
          </Field>
        )}
        <Field label="Teléfono">
          <input value={form.phone} onChange={set('phone')} className={inputCls} data-testid="client-phone-input" />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm text-slate-400 hover:text-white" data-testid="client-edit-cancel">Cancelar</button>
          <button type="submit" disabled={saving} className={btnPrimary} data-testid="client-save-btn">
            {saving ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

const ClientPayments = ({ clientId }) => {
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api(`/api/admin/clients/${clientId}/payments`)
      .then((data) => { if (active) setRows(data); })
      .catch(() => { if (active) setRows([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [clientId]);

  if (loading) return <div className="px-5 py-4 text-xs text-slate-500">Cargando pagos…</div>;
  if (!rows || rows.length === 0) {
    return <div className="px-5 py-4 text-xs text-slate-500">Este cliente aún no tiene pagos registrados.</div>;
  }

  return (
    <div className="px-5 pb-5 pt-1" data-testid={`client-payments-${clientId}`}>
      <div className="rounded-xl border border-white/5 overflow-hidden">
        {rows.map((p) => (
          <div key={p.session_id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-950/40 border-b border-white/5 last:border-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-sm text-white">
                {p.type === 'deposit' ? <ReceiptText size={13} className="text-violet-400" /> : <Wrench size={13} className="text-sky-400" />}
                <span className="truncate">{TXN_LABEL[p.type] || p.type}</span>
                {p.percentage ? <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300">{p.percentage}%</span> : null}
              </div>
              <div className="text-xs text-slate-500 mt-0.5 truncate">{p.project_name} · {formatDate(p.date)}</div>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <span className="text-sm font-semibold text-emerald-300">{p.amount != null ? fmtMoney(p.amount, p.currency) : '—'}</span>
              {p.invoice_pdf && (
                <a href={p.invoice_pdf} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-violet-300" title="Factura PDF" data-testid={`invoice-pdf-${p.session_id}`}>
                  <FileText size={15} />
                </a>
              )}
              {(p.hosted_invoice_url || p.receipt_url) && (
                <a href={p.hosted_invoice_url || p.receipt_url} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-violet-300" title="Ver recibo / factura" data-testid={`invoice-link-${p.session_id}`}>
                  <ExternalLink size={15} />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ClientsModule = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [expanded, setExpanded] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await api('/api/admin/clients');
      setClients(data);
    } catch {
      toast.error('Error cargando clientes');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const remove = async (c) => {
    const label = c.razon_social || c.name || c.email;
    if (!window.confirm(`¿Eliminar al cliente "${label}"?\n\nSe borrarán también sus proyectos y su historial de pagos. Esta acción no se puede deshacer.`)) return;
    try {
      await api(`/api/admin/clients/${c.id}`, { method: 'DELETE' });
      toast.success('Cliente eliminado');
      setClients((prev) => prev.filter((x) => x.id !== c.id));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const businessCount = clients.filter((c) => (c.account_type || 'business') === 'business').length;
  const individualCount = clients.filter((c) => c.account_type === 'individual').length;

  return (
    <div data-testid="clients-module">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="font-outfit font-semibold text-lg text-white">Clientes</h2>
          <p className="text-sm text-slate-400" data-testid="clients-summary">
            {clients.length} registrados · <span className="text-violet-300">{businessCount} empresas</span> · <span className="text-sky-300">{individualCount} particulares</span>
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-slate-900/60 border border-white/5 overflow-hidden">
        {loading ? (
          <EmptyState text="Cargando…" />
        ) : clients.length === 0 ? (
          <EmptyState text="Aún no hay clientes registrados." />
        ) : (
          <div className="divide-y divide-white/5">
            {clients.map((c) => {
              const badge = TYPE_BADGE[c.account_type || 'business'] || TYPE_BADGE.business;
              const BIcon = badge.Icon;
              const isOpen = expanded === c.id;
              const hasPayments = (c.payments_count || 0) > 0;
              const maintActive = c.maintenance_status === 'active';
              return (
                <div key={c.id} className="hover:bg-white/5 transition-colors" data-testid={`admin-client-${c.id}`}>
                  <div className="p-5">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-white text-sm">{c.razon_social || c.name || '—'}</h3>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1 ${badge.cls}`}>
                            <BIcon size={10} /> {badge.label}
                          </span>
                          {maintActive && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1 bg-emerald-500/20 text-emerald-300" data-testid={`maint-badge-${c.id}`}>
                              <Wrench size={10} /> Mantenimiento activo
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                          <span className="flex items-center gap-1"><Mail size={12} />{c.email}</span>
                          {c.phone ? <span className="flex items-center gap-1"><Phone size={12} />{c.phone}</span> : null}
                          {c.tax_id ? <span>NIF: {c.tax_id}</span> : null}
                          <span className="flex items-center gap-1"><FolderKanban size={12} />{c.project_count ?? 0} proyectos</span>
                          <span>{formatDate(c.created_at)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 flex-shrink-0">
                        <div className="text-right">
                          <p className="text-sm font-semibold text-emerald-300" data-testid={`client-total-${c.id}`}>{fmtMoney(c.total_paid, c.currency)}</p>
                          <p className="text-[10px] text-slate-500 uppercase tracking-wide">{c.payments_count || 0} pagos</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => setExpanded(isOpen ? null : c.id)} className="p-2 text-slate-400 hover:text-emerald-300 transition-colors" title="Ver pagos y facturas" data-testid={`toggle-payments-${c.id}`}>
                            {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                          </button>
                          <button onClick={() => setEditing(c)} className="p-2 text-slate-400 hover:text-violet-300 transition-colors" data-testid={`edit-client-${c.id}`}>
                            <Pencil size={16} />
                          </button>
                          <button onClick={() => remove(c)} className="p-2 text-slate-500 hover:text-red-400 transition-colors" data-testid={`delete-client-${c.id}`}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  {isOpen && (hasPayments ? <ClientPayments clientId={c.id} /> : (
                    <div className="px-5 pb-5 pt-0 text-xs text-slate-500">Este cliente aún no tiene pagos registrados.</div>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {editing && (
        <ClientEditForm client={editing} onSaved={load} onClose={() => setEditing(null)} />
      )}
    </div>
  );
};

export default ClientsModule;
