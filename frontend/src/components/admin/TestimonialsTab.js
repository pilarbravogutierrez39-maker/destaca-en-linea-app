import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, Save, Star } from 'lucide-react';
import { toast } from 'sonner';
import { api, resolveImg } from './adminApi';
import { Modal, Field, inputCls, btnPrimary, EmptyState, ImageInput } from './AdminUI';

const EMPTY_FORM = { name: '', company: '', role: '', text: '', rating: 5, image_url: '', order: 0, active: true };

const TestimonialsTab = () => {
  const [items, setItems] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = useCallback(() => api('/api/admin/testimonials').then(setItems).catch(() => toast.error('Error cargando testimonios')), []);
  useEffect(() => { load(); }, [load]);

  const openModal = (item = null) => {
    setEditing(item);
    setForm(item ? { ...EMPTY_FORM, ...item } : { ...EMPTY_FORM, order: items.length + 1 });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, rating: Number(form.rating), order: Number(form.order) || 0 };
    delete payload.id; delete payload.created_at;
    try {
      if (editing) {
        await api(`/api/admin/testimonials/${editing.id}`, { method: 'PUT', body: payload });
        toast.success('Testimonio actualizado');
      } else {
        await api('/api/admin/testimonials', { method: 'POST', body: payload });
        toast.success('Testimonio creado');
      }
      setShowModal(false);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`¿Eliminar el testimonio de "${item.name}"?`)) return;
    try {
      await api(`/api/admin/testimonials/${item.id}`, { method: 'DELETE' });
      toast.success('Testimonio eliminado');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div data-testid="testimonials-tab">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-slate-500">Testimonios de clientes para reforzar la prueba social.</p>
        <button onClick={() => openModal()} className={btnPrimary} data-testid="add-testimonial-button">
          <Plus size={16} /> Nuevo Testimonio
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl bg-slate-900/60 border border-white/5"><EmptyState text="No hay testimonios todavía" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <div key={item.id} className="p-5 bg-slate-900/60 border border-white/5 rounded-2xl" data-testid={`testimonial-${item.id}`}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-3">
                  {item.image_url ? (
                    <img src={resolveImg(item.image_url)} alt={item.name} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-violet-600/30 flex items-center justify-center text-violet-300 font-semibold text-sm">
                      {item.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h4 className="text-sm font-semibold text-white">{item.name}</h4>
                    <p className="text-xs text-slate-500">{[item.role, item.company].filter(Boolean).join(' · ')}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openModal(item)} className="p-1.5 text-slate-400 hover:text-violet-400" data-testid={`edit-testimonial-${item.id}`}><Edit2 size={14} /></button>
                  <button onClick={() => remove(item)} className="p-1.5 text-slate-400 hover:text-red-400" data-testid={`delete-testimonial-${item.id}`}><Trash2 size={14} /></button>
                </div>
              </div>
              <div className="flex gap-0.5 mb-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={13} className={i < item.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'} />
                ))}
              </div>
              <p className="text-sm text-slate-400 line-clamp-3">"{item.text}"</p>
              {!item.active && <span className="inline-block mt-2 px-2 py-0.5 bg-slate-700 text-slate-400 text-[10px] rounded-full">Oculto</span>}
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <Modal title={editing ? 'Editar Testimonio' : 'Nuevo Testimonio'} onClose={() => setShowModal(false)} testId="testimonial-modal">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Nombre *">
                <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className={inputCls} required data-testid="testimonial-name-input" />
              </Field>
              <Field label="Empresa">
                <input value={form.company} onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))} className={inputCls} data-testid="testimonial-company-input" />
              </Field>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Cargo">
                <input value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))} className={inputCls} placeholder="ej: CEO" data-testid="testimonial-role-input" />
              </Field>
              <Field label="Valoración (1-5)">
                <select value={form.rating} onChange={(e) => setForm((p) => ({ ...p, rating: e.target.value }))} className={inputCls} data-testid="testimonial-rating-select">
                  {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} estrellas</option>)}
                </select>
              </Field>
            </div>
            <Field label="Testimonio *">
              <textarea value={form.text} onChange={(e) => setForm((p) => ({ ...p, text: e.target.value }))} rows={4} className={`${inputCls} resize-none`} required data-testid="testimonial-text-input" />
            </Field>
            <Field label="Foto (opcional)">
              <ImageInput value={form.image_url} onChange={(v) => setForm((p) => ({ ...p, image_url: v }))} testId="testimonial-image-input" />
            </Field>
            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
              <input type="checkbox" checked={form.active} onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))} className="accent-violet-600 w-4 h-4" data-testid="testimonial-active-checkbox" />
              Visible
            </label>
            <button type="submit" className={`${btnPrimary} w-full py-3`} data-testid="testimonial-submit-button">
              <Save size={16} /> {editing ? 'Guardar Cambios' : 'Crear Testimonio'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default TestimonialsTab;
