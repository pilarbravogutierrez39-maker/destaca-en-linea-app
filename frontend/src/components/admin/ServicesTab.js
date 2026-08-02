import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Edit2, Trash2, Save, Mail, Target, Globe, ShoppingCart, Workflow, TrendingUp, Code, Cpu, Database, Bot, Megaphone, Settings, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from './adminApi';
import { Modal, Field, inputCls, btnPrimary, EmptyState } from './AdminUI';

export const SERVICE_ICONS = { Mail, Target, Globe, ShoppingCart, Workflow, TrendingUp, Code, Cpu, Database, Bot, Megaphone, Settings, BarChart3 };

const GRADIENTS = [
  { value: 'from-violet-600 to-purple-600', label: 'Violeta' },
  { value: 'from-blue-600 to-cyan-600', label: 'Azul' },
  { value: 'from-fuchsia-600 to-pink-600', label: 'Fucsia' },
  { value: 'from-emerald-600 to-teal-600', label: 'Esmeralda' },
  { value: 'from-orange-600 to-red-600', label: 'Naranja' },
  { value: 'from-indigo-600 to-violet-600', label: 'Índigo' },
  { value: 'from-amber-500 to-orange-600', label: 'Ámbar' },
];

const EMPTY_FORM = { title: '', description: '', icon: 'Globe', gradient: GRADIENTS[0].value, slug: '', order: 0, active: true };

const ServicesTab = () => {
  const { t } = useTranslation();
  const [services, setServices] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = useCallback(() => api('/api/admin/services').then(setServices).catch(() => toast.error('Error cargando servicios')), []);
  useEffect(() => { load(); }, [load]);

  const displayTitle = (svc) => svc.title || (svc.title_key ? t(svc.title_key) : '');
  const displayDesc = (svc) => svc.description || (svc.desc_key ? t(svc.desc_key) : '');

  const openModal = (svc = null) => {
    setEditing(svc);
    setForm(svc
      ? { title: displayTitle(svc), description: displayDesc(svc), icon: svc.icon, gradient: svc.gradient, slug: svc.slug, order: svc.order, active: svc.active }
      : { ...EMPTY_FORM, order: services.length + 1 });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, title_key: '', desc_key: '', order: Number(form.order) || 0, slug: form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') };
    try {
      if (editing) {
        await api(`/api/admin/services/${editing.id}`, { method: 'PUT', body: payload });
        toast.success('Servicio actualizado');
      } else {
        await api('/api/admin/services', { method: 'POST', body: payload });
        toast.success('Servicio creado');
      }
      setShowModal(false);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleActive = async (svc) => {
    try {
      await api(`/api/admin/services/${svc.id}`, {
        method: 'PUT',
        body: { title: svc.title, description: svc.description, title_key: svc.title_key, desc_key: svc.desc_key, icon: svc.icon, gradient: svc.gradient, slug: svc.slug, order: svc.order, active: !svc.active },
      });
      toast.success(!svc.active ? 'Servicio visible en la web' : 'Servicio oculto');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async (svc) => {
    if (!window.confirm(`¿Eliminar el servicio "${displayTitle(svc)}"?`)) return;
    try {
      await api(`/api/admin/services/${svc.id}`, { method: 'DELETE' });
      toast.success('Servicio eliminado');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div data-testid="services-tab">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-slate-500">Estos servicios se muestran en la sección "Servicios" de la web.</p>
        <button onClick={() => openModal()} className={btnPrimary} data-testid="add-service-button">
          <Plus size={16} /> Nuevo Servicio
        </button>
      </div>

      <div className="rounded-2xl bg-slate-900/60 border border-white/5 overflow-hidden">
        {services.length === 0 ? (
          <EmptyState text="No hay servicios" />
        ) : (
          <div className="divide-y divide-white/5">
            {services.map((svc) => {
              const Icon = SERVICE_ICONS[svc.icon] || Globe;
              return (
                <div key={svc.id} className="p-4 flex items-center gap-4 hover:bg-white/5 transition-colors" data-testid={`service-row-${svc.id}`}>
                  <span className="text-xs text-slate-600 w-5 text-center">{svc.order}</span>
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${svc.gradient} flex items-center justify-center flex-shrink-0`}>
                    <Icon size={18} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-white truncate">{displayTitle(svc)}</h4>
                    <p className="text-xs text-slate-500 truncate">{displayDesc(svc)}</p>
                  </div>
                  <span className="text-[10px] text-slate-600 hidden md:inline">/{svc.slug}</span>
                  <button
                    onClick={() => toggleActive(svc)}
                    className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${svc.active ? 'bg-emerald-500' : 'bg-slate-700'}`}
                    data-testid={`toggle-service-${svc.id}`}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${svc.active ? 'left-[22px]' : 'left-0.5'}`} />
                  </button>
                  <button onClick={() => openModal(svc)} className="p-1.5 text-slate-400 hover:text-violet-400" data-testid={`edit-service-${svc.id}`}><Edit2 size={15} /></button>
                  <button onClick={() => remove(svc)} className="p-1.5 text-slate-400 hover:text-red-400" data-testid={`delete-service-${svc.id}`}><Trash2 size={15} /></button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showModal && (
        <Modal title={editing ? 'Editar Servicio' : 'Nuevo Servicio'} onClose={() => setShowModal(false)} testId="service-modal">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Título *">
              <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className={inputCls} required data-testid="service-title-input" />
            </Field>
            <Field label="Descripción *">
              <textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} rows={3} className={`${inputCls} resize-none`} required data-testid="service-description-input" />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Icono">
                <select value={form.icon} onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))} className={inputCls} data-testid="service-icon-select">
                  {Object.keys(SERVICE_ICONS).map((i) => <option key={i} value={i}>{i}</option>)}
                </select>
              </Field>
              <Field label="Color">
                <select value={form.gradient} onChange={(e) => setForm((p) => ({ ...p, gradient: e.target.value }))} className={inputCls} data-testid="service-gradient-select">
                  {GRADIENTS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Slug (enlace de detalle)">
                <input value={form.slug} onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))} className={inputCls} placeholder="desarrollo-sap" data-testid="service-slug-input" />
              </Field>
              <Field label="Orden">
                <input type="number" value={form.order} onChange={(e) => setForm((p) => ({ ...p, order: e.target.value }))} className={inputCls} data-testid="service-order-input" />
              </Field>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
              <input type="checkbox" checked={form.active} onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))} className="accent-violet-600 w-4 h-4" data-testid="service-active-checkbox" />
              Visible en la web
            </label>
            <button type="submit" className={`${btnPrimary} w-full py-3`} data-testid="service-submit-button">
              <Save size={16} /> {editing ? 'Guardar Cambios' : 'Crear Servicio'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default ServicesTab;
