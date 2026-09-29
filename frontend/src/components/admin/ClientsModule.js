import { useState, useEffect, useCallback } from 'react';
import { Pencil, Trash2, Building2, UserRound, Mail, Phone, FolderKanban } from 'lucide-react';
import { toast } from 'sonner';
import { api, formatDate } from './adminApi';
import { Modal, Field, EmptyState, inputCls, btnPrimary } from './AdminUI';

const TYPE_BADGE = {
  business: { label: 'Empresa', cls: 'bg-violet-500/20 text-violet-300', Icon: Building2 },
  individual: { label: 'Particular', cls: 'bg-sky-500/20 text-sky-300', Icon: UserRound },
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
          <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm text-slate-400 hover:text-white">Cancelar</button>
          <button type="submit" disabled={saving} className={btnPrimary} data-testid="client-save-btn">
            {saving ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

const ClientsModule = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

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

  return (
    <div data-testid="clients-module">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="font-outfit font-semibold text-lg text-white">Clientes B2B</h2>
          <p className="text-sm text-slate-400">{clients.length} clientes registrados</p>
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
              return (
                <div key={c.id} className="p-5 hover:bg-white/5 transition-colors" data-testid={`admin-client-${c.id}`}>
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-white text-sm">{c.razon_social || c.name || '—'}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1 ${badge.cls}`}>
                          <BIcon size={10} /> {badge.label}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1"><Mail size={12} />{c.email}</span>
                        {c.phone ? <span className="flex items-center gap-1"><Phone size={12} />{c.phone}</span> : null}
                        {c.tax_id ? <span>NIF: {c.tax_id}</span> : null}
                        <span className="flex items-center gap-1"><FolderKanban size={12} />{c.project_count ?? 0} proyectos</span>
                        <span>{formatDate(c.created_at)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button onClick={() => setEditing(c)} className="p-2 text-slate-400 hover:text-violet-300 transition-colors" data-testid={`edit-client-${c.id}`}>
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => remove(c)} className="p-2 text-slate-500 hover:text-red-400 transition-colors" data-testid={`delete-client-${c.id}`}>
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

      {editing && (
        <ClientEditForm client={editing} onSaved={load} onClose={() => setEditing(null)} />
      )}
    </div>
  );
};

export default ClientsModule;
