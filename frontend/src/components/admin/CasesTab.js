import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, Save, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { api, resolveImg } from './adminApi';
import { Modal, Field, inputCls, btnPrimary, EmptyState, ImageInput } from './AdminUI';

const EMPTY_FORM = { title: '', category: '', location: '', url: '', description: '', results: ['', '', ''], image_url: '' };

const CasesTab = () => {
  const [cases, setCases] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = useCallback(() => api('/api/admin/success-cases').then(setCases).catch(() => toast.error('Error cargando casos')), []);
  useEffect(() => { load(); }, [load]);

  const openModal = (caso = null) => {
    setEditing(caso);
    setForm(caso
      ? { title: caso.title, category: caso.category, location: caso.location, url: caso.url, description: caso.description, results: [...caso.results, '', ''].slice(0, 3), image_url: caso.image_url || '' }
      : EMPTY_FORM);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, results: form.results.filter((r) => r.trim() !== '') };
    try {
      if (editing) {
        await api(`/api/admin/success-cases/${editing.id}`, { method: 'PUT', body: payload });
        toast.success('Caso actualizado');
      } else {
        await api('/api/admin/success-cases', { method: 'POST', body: payload });
        toast.success('Caso creado');
      }
      setShowModal(false);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async (caso) => {
    if (!window.confirm(`¿Eliminar el caso "${caso.title}"?`)) return;
    try {
      await api(`/api/admin/success-cases/${caso.id}`, { method: 'DELETE' });
      toast.success('Caso eliminado');
      setCases((prev) => prev.filter((c) => c.id !== caso.id));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div data-testid="cases-tab">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-slate-500">Proyectos y casos de éxito mostrados en la web.</p>
        <button onClick={() => openModal()} className={btnPrimary} data-testid="add-case-button">
          <Plus size={16} /> Nuevo Caso
        </button>
      </div>

      {cases.length === 0 ? (
        <div className="rounded-2xl bg-slate-900/60 border border-white/5"><EmptyState text="No hay casos de éxito" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cases.map((caso) => (
            <div key={caso.id} className="bg-slate-900/60 border border-white/5 rounded-2xl overflow-hidden" data-testid={`case-${caso.id}`}>
              {caso.image_url && (
                <div className="h-36 bg-slate-800 overflow-hidden">
                  <img src={resolveImg(caso.image_url)} alt={caso.title} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-white text-sm">{caso.title}</h3>
                  <div className="flex gap-1">
                    <button onClick={() => openModal(caso)} className="p-1.5 text-slate-400 hover:text-violet-400" data-testid={`edit-case-${caso.id}`}><Edit2 size={14} /></button>
                    <button onClick={() => remove(caso)} className="p-1.5 text-slate-400 hover:text-red-400" data-testid={`delete-case-${caso.id}`}><Trash2 size={14} /></button>
                  </div>
                </div>
                <p className="text-xs text-violet-400 mb-1">{caso.category} · {caso.location}</p>
                <p className="text-xs text-slate-400 line-clamp-2 mb-2">{caso.description}</p>
                {caso.url && (
                  <a href={caso.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300" data-testid={`preview-case-${caso.id}`}>
                    <ExternalLink size={11} /> Ver proyecto
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <Modal title={editing ? 'Editar Caso de Éxito' : 'Nuevo Caso de Éxito'} onClose={() => setShowModal(false)} testId="case-modal">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Título *">
                <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className={inputCls} required data-testid="case-title-input" />
              </Field>
              <Field label="Categoría *">
                <input value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className={inputCls} placeholder="ej: E-commerce, SAP..." required data-testid="case-category-input" />
              </Field>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Ubicación *">
                <input value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} className={inputCls} placeholder="ej: Madrid, España" required data-testid="case-location-input" />
              </Field>
              <Field label="URL del Proyecto">
                <input type="url" value={form.url} onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))} className={inputCls} placeholder="https://..." data-testid="case-url-input" />
              </Field>
            </div>
            <Field label="Descripción / Especificaciones técnicas *">
              <textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} rows={3} className={`${inputCls} resize-none`} required data-testid="case-description-input" />
            </Field>
            <Field label="Imagen">
              <ImageInput value={form.image_url} onChange={(v) => setForm((p) => ({ ...p, image_url: v }))} testId="case-image-input" />
            </Field>
            <Field label="Resultados destacados">
              {form.results.map((result, index) => (
                <input
                  key={index}
                  value={result}
                  onChange={(e) => {
                    const newResults = [...form.results];
                    newResults[index] = e.target.value;
                    setForm((p) => ({ ...p, results: newResults }));
                  }}
                  className={`${inputCls} mb-2`}
                  placeholder={`Resultado ${index + 1}`}
                  data-testid={`case-result-${index}-input`}
                />
              ))}
            </Field>
            <button type="submit" className={`${btnPrimary} w-full py-3`} data-testid="case-submit-button">
              <Save size={16} /> {editing ? 'Guardar Cambios' : 'Crear Caso'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default CasesTab;
