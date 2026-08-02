import { useState, useEffect } from 'react';
import { X, ImagePlus, UploadCloud } from 'lucide-react';
import { toast } from 'sonner';
import { api, resolveImg } from './adminApi';

export const inputCls =
  'w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 text-sm';

export const btnPrimary =
  'flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity';

export const Field = ({ label, children, className = '' }) => (
  <div className={className}>
    <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">{label}</label>
    {children}
  </div>
);

export const Modal = ({ title, onClose, children, wide = false, testId }) => (
  <div
    className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
    onClick={onClose}
  >
    <div
      className={`w-full ${wide ? 'max-w-4xl' : 'max-w-2xl'} bg-slate-900 border border-white/10 rounded-2xl overflow-hidden max-h-[90vh] overflow-y-auto`}
      onClick={(e) => e.stopPropagation()}
      data-testid={testId}
    >
      <div className="p-5 border-b border-white/10 flex items-center justify-between sticky top-0 bg-slate-900 z-10">
        <h3 className="font-outfit font-semibold text-lg text-white">{title}</h3>
        <button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition-colors" data-testid="modal-close-btn">
          <X size={18} />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </div>
  </div>
);

export const SubTabs = ({ tabs, active, onChange }) => (
  <div className="flex gap-2 mb-6 overflow-x-auto">
    {tabs.map((tab) => (
      <button
        key={tab.id}
        onClick={() => onChange(tab.id)}
        className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
          active === tab.id ? 'bg-violet-600 text-white' : 'bg-slate-800/60 text-slate-400 hover:text-white'
        }`}
        data-testid={`subtab-${tab.id}`}
      >
        {tab.label}
        {tab.count !== undefined && (
          <span className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] ${active === tab.id ? 'bg-white/20' : 'bg-slate-700'}`}>
            {tab.count}
          </span>
        )}
      </button>
    ))}
  </div>
);

export const EmptyState = ({ text }) => (
  <div className="p-12 text-center text-slate-500 text-sm">{text}</div>
);

export const MediaPickerModal = ({ onSelect, onClose }) => {
  const [media, setMedia] = useState([]);
  const [uploading, setUploading] = useState(false);

  const load = () => api('/api/admin/media').then(setMedia).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const doc = await api('/api/admin/media/upload', { method: 'POST', body: formData, isForm: true });
      toast.success('Imagen subida');
      onSelect(doc.url);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const images = media.filter((m) => (m.content_type || '').startsWith('image'));

  return (
    <Modal title="Seleccionar de la Biblioteca de Medios" onClose={onClose} wide testId="media-picker-modal">
      <label className={`${btnPrimary} cursor-pointer mb-4 w-fit`}>
        <UploadCloud size={16} />
        {uploading ? 'Subiendo...' : 'Subir nueva imagen'}
        <input type="file" accept="image/*" className="hidden" onChange={handleUpload} data-testid="media-picker-upload-input" />
      </label>
      {images.length === 0 ? (
        <EmptyState text="No hay imágenes en la biblioteca. Sube la primera." />
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
          {images.map((m) => (
            <button
              key={m.id}
              onClick={() => onSelect(m.url)}
              className="group relative aspect-square rounded-lg overflow-hidden border border-white/10 hover:border-violet-500 transition-colors"
              data-testid={`media-picker-item-${m.id}`}
            >
              <img src={resolveImg(m.url)} alt={m.original_name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-violet-600/0 group-hover:bg-violet-600/30 transition-colors" />
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
};

export const ImageInput = ({ value, onChange, placeholder = 'https://... o /api/uploads/...', testId }) => {
  const [showPicker, setShowPicker] = useState(false);
  return (
    <>
      <div className="flex gap-2">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className={inputCls}
          placeholder={placeholder}
          data-testid={testId}
        />
        <button
          type="button"
          onClick={() => setShowPicker(true)}
          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-300 hover:text-white hover:border-violet-500 transition-colors flex items-center gap-1.5 text-sm whitespace-nowrap"
          title="Elegir de la biblioteca"
          data-testid={testId ? `${testId}-picker-btn` : undefined}
        >
          <ImagePlus size={16} />
          Galería
        </button>
        {value && (
          <div className="w-11 h-11 bg-slate-800 rounded-xl overflow-hidden border border-slate-700 flex-shrink-0">
            <img src={resolveImg(value)} alt="Preview" className="w-full h-full object-cover" onError={(e) => (e.target.style.display = 'none')} />
          </div>
        )}
      </div>
      {showPicker && (
        <MediaPickerModal
          onSelect={(url) => { onChange(url); setShowPicker(false); }}
          onClose={() => setShowPicker(false)}
        />
      )}
    </>
  );
};
