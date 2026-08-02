import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, Save, Megaphone, Calendar, Ticket } from 'lucide-react';
import { toast } from 'sonner';
import { api, formatDate, resolveImg } from './adminApi';
import { Modal, Field, inputCls, btnPrimary, EmptyState, ImageInput } from './AdminUI';

const EMPTY_FORM = {
  title: '', description: '', image_url: '', discount_text: '', coupon_code: '',
  cta_text: 'Ver oferta', cta_link: '#contacto', badge_text: '', start_date: '', end_date: '',
  active: true, show_countdown: true,
};

const promoStatus = (p) => {
  if (!p.active) return { label: 'Inactiva', cls: 'bg-slate-600/30 text-slate-400' };
  const now = new Date();
  if (p.start_date && new Date(p.start_date) > now) return { label: 'Programada', cls: 'bg-amber-500/20 text-amber-300' };
  if (p.end_date && new Date(p.end_date) < now) return { label: 'Expirada', cls: 'bg-red-500/20 text-red-300' };
  return { label: 'Activa', cls: 'bg-emerald-500/20 text-emerald-300' };
};

const PromotionsModule = () => {
  const [promos, setPromos] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = useCallback(() => api('/api/admin/promotions').then(setPromos).catch(() => toast.error('Error cargando promociones')), []);
  useEffect(() => { load(); }, [load]);

  const openModal = (promo = null) => {
    setEditing(promo);
    setForm(promo ? { ...EMPTY_FORM, ...promo, start_date: promo.start_date ? promo.start_date.slice(0, 16) : '', end_date: promo.end_date ? promo.end_date.slice(0, 16) : '' } : EMPTY_FORM);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, start_date: form.start_date || null, end_date: form.end_date || null };
    delete payload.id; delete payload.created_at;
    try {
      if (editing) {
        await api(`/api/admin/promotions/${editing.id}`, { method: 'PUT', body: payload });
        toast.success('Promoción actualizada');
      } else {
        await api('/api/admin/promotions', { method: 'POST', body: payload });
        toast.success('Promoción creada');
      }
      setShowModal(false);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggle = async (promo) => {
    try {
      const res = await api(`/api/admin/promotions/${promo.id}/toggle`, { method: 'PATCH' });
      toast.success(res.active ? 'Promoción activada' : 'Promoción desactivada');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async (promo) => {
    if (!window.confirm(`¿Eliminar la promoción "${promo.title}"?`)) return;
    try {
      await api(`/api/admin/promotions/${promo.id}`, { method: 'DELETE' });
      toast.success('Promoción eliminada');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div data-testid="promotions-module">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-outfit font-semibold text-lg text-white">Promociones y Ofertas</h2>
          <p className="text-xs text-slate-500 mt-1">La promoción activa se muestra automáticamente como popup en la web y la promociona el chatbot Iván.</p>
        </div>
        <button onClick={() => openModal()} className={btnPrimary} data-testid="add-promo-button">
          <Plus size={16} /> Nueva Promoción
        </button>
      </div>

      {promos.length === 0 ? (
        <div className="rounded-2xl bg-slate-900/60 border border-white/5">
          <EmptyState text="No hay promociones. Crea la primera para mostrarla en la web." />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {promos.map((promo) => {
            const status = promoStatus(promo);
            return (
              <div key={promo.id} className="rounded-2xl bg-slate-900/60 border border-white/5 overflow-hidden" data-testid={`promo-card-${promo.id}`}>
                {promo.image_url && (
                  <div className="h-32 bg-slate-800 overflow-hidden">
                    <img src={resolveImg(promo.image_url)} alt={promo.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <Megaphone size={16} className="text-violet-400 flex-shrink-0" />
                      <h3 className="font-semibold text-white">{promo.title}</h3>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${status.cls}`} data-testid={`promo-status-${promo.id}`}>{status.label}</span>
                  </div>
                  {promo.description && <p className="text-sm text-slate-400 line-clamp-2 mb-3">{promo.description}</p>}
                  <div className="flex flex-wrap gap-3 text-xs text-slate-500 mb-4">
                    {promo.discount_text && <span className="text-amber-400 font-semibold">{promo.discount_text}</span>}
                    {promo.coupon_code && <span className="flex items-center gap-1"><Ticket size={12} /> {promo.coupon_code}</span>}
                    {promo.end_date && <span className="flex items-center gap-1"><Calendar size={12} /> hasta {formatDate(promo.end_date)}</span>}
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => toggle(promo)}
                      className={`relative w-11 h-6 rounded-full transition-colors ${promo.active ? 'bg-emerald-500' : 'bg-slate-700'}`}
                      title={promo.active ? 'Desactivar' : 'Activar'}
                      data-testid={`toggle-promo-${promo.id}`}
                    >
                      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all ${promo.active ? 'left-[22px]' : 'left-0.5'}`} />
                    </button>
                    <div className="flex gap-1">
                      <button onClick={() => openModal(promo)} className="p-2 text-slate-400 hover:text-violet-400 transition-colors" data-testid={`edit-promo-${promo.id}`}>
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => remove(promo)} className="p-2 text-slate-400 hover:text-red-400 transition-colors" data-testid={`delete-promo-${promo.id}`}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal title={editing ? 'Editar Promoción' : 'Nueva Promoción'} onClose={() => setShowModal(false)} testId="promo-modal">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Título *">
                <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className={inputCls} required data-testid="promo-title-input" />
              </Field>
              <Field label="Etiqueta / Badge">
                <input value={form.badge_text} onChange={(e) => setForm((p) => ({ ...p, badge_text: e.target.value }))} className={inputCls} placeholder="ej: Oferta limitada" data-testid="promo-badge-input" />
              </Field>
            </div>
            <Field label="Descripción">
              <textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} rows={3} className={`${inputCls} resize-none`} data-testid="promo-description-input" />
            </Field>
            <Field label="Banner / Imagen">
              <ImageInput value={form.image_url} onChange={(v) => setForm((p) => ({ ...p, image_url: v }))} testId="promo-image-input" />
            </Field>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Descuento (texto destacado)">
                <input value={form.discount_text} onChange={(e) => setForm((p) => ({ ...p, discount_text: e.target.value }))} className={inputCls} placeholder="ej: -30% en tu primera web" data-testid="promo-discount-input" />
              </Field>
              <Field label="Código de cupón">
                <input value={form.coupon_code} onChange={(e) => setForm((p) => ({ ...p, coupon_code: e.target.value }))} className={inputCls} placeholder="ej: DESTACA30" data-testid="promo-coupon-input" />
              </Field>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Texto del botón (CTA)">
                <input value={form.cta_text} onChange={(e) => setForm((p) => ({ ...p, cta_text: e.target.value }))} className={inputCls} data-testid="promo-cta-text-input" />
              </Field>
              <Field label="Enlace del CTA">
                <input value={form.cta_link} onChange={(e) => setForm((p) => ({ ...p, cta_link: e.target.value }))} className={inputCls} placeholder="#contacto o https://..." data-testid="promo-cta-link-input" />
              </Field>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Fecha de inicio">
                <input type="datetime-local" value={form.start_date} onChange={(e) => setForm((p) => ({ ...p, start_date: e.target.value }))} className={inputCls} data-testid="promo-start-input" />
              </Field>
              <Field label="Fecha de fin">
                <input type="datetime-local" value={form.end_date} onChange={(e) => setForm((p) => ({ ...p, end_date: e.target.value }))} className={inputCls} data-testid="promo-end-input" />
              </Field>
            </div>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))} className="accent-violet-600 w-4 h-4" data-testid="promo-active-checkbox" />
                Activa
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                <input type="checkbox" checked={form.show_countdown} onChange={(e) => setForm((p) => ({ ...p, show_countdown: e.target.checked }))} className="accent-violet-600 w-4 h-4" data-testid="promo-countdown-checkbox" />
                Mostrar contador regresivo
              </label>
            </div>
            <button type="submit" className={`${btnPrimary} w-full py-3`} data-testid="promo-submit-button">
              <Save size={16} /> {editing ? 'Guardar Cambios' : 'Crear Promoción'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default PromotionsModule;
