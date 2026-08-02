import { useState, useEffect, useCallback, useRef } from 'react';
import { UploadCloud, Trash2, Copy, FileText, Film } from 'lucide-react';
import { toast } from 'sonner';
import { api, resolveImg } from './adminApi';
import { btnPrimary, EmptyState } from './AdminUI';

const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const MediaModule = () => {
  const [media, setMedia] = useState([]);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const load = useCallback(() => api('/api/admin/media').then(setMedia).catch(() => toast.error('Error cargando la biblioteca')), []);
  useEffect(() => { load(); }, [load]);

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    for (const file of files) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        await api('/api/admin/media/upload', { method: 'POST', body: formData, isForm: true });
        toast.success(`"${file.name}" subido`);
      } catch (err) {
        toast.error(`${file.name}: ${err.message}`);
      }
    }
    setUploading(false);
    if (inputRef.current) inputRef.current.value = '';
    load();
  };

  const copyUrl = (m) => {
    navigator.clipboard.writeText(m.url).then(
      () => toast.success('URL copiada al portapapeles'),
      () => toast.error('No se pudo copiar')
    );
  };

  const remove = async (m) => {
    if (!window.confirm(`¿Eliminar "${m.original_name}"?`)) return;
    try {
      await api(`/api/admin/media/${m.id}`, { method: 'DELETE' });
      toast.success('Archivo eliminado');
      setMedia((prev) => prev.filter((x) => x.id !== m.id));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div data-testid="media-module">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h2 className="font-outfit font-semibold text-lg text-white">Biblioteca de Medios</h2>
          <p className="text-xs text-slate-500 mt-1">Imágenes y archivos para usar en blogs, promociones y portafolio (máx. 10MB).</p>
        </div>
        <label className={`${btnPrimary} cursor-pointer`}>
          <UploadCloud size={16} />
          {uploading ? 'Subiendo...' : 'Subir archivos'}
          <input ref={inputRef} type="file" multiple accept="image/*,.pdf,.mp4,.webm,.svg,.ico" className="hidden" onChange={handleUpload} data-testid="media-upload-input" />
        </label>
      </div>

      {media.length === 0 ? (
        <div className="rounded-2xl bg-slate-900/60 border border-white/5"><EmptyState text="La biblioteca está vacía. Sube tu primer archivo." /></div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
          {media.map((m) => {
            const isImage = (m.content_type || '').startsWith('image');
            const isVideo = (m.content_type || '').startsWith('video');
            return (
              <div key={m.id} className="group rounded-xl bg-slate-900/60 border border-white/5 overflow-hidden" data-testid={`media-item-${m.id}`}>
                <div className="aspect-square bg-slate-800 flex items-center justify-center overflow-hidden">
                  {isImage ? (
                    <img src={resolveImg(m.url)} alt={m.original_name} className="w-full h-full object-cover" loading="lazy" />
                  ) : isVideo ? (
                    <Film size={32} className="text-slate-600" />
                  ) : (
                    <FileText size={32} className="text-slate-600" />
                  )}
                </div>
                <div className="p-2.5">
                  <p className="text-xs text-white truncate" title={m.original_name}>{m.original_name}</p>
                  <p className="text-[10px] text-slate-500 mb-2">{formatSize(m.size)}</p>
                  <div className="flex gap-1">
                    <button onClick={() => copyUrl(m)} className="flex-1 flex items-center justify-center gap-1 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] transition-colors" data-testid={`copy-media-${m.id}`}>
                      <Copy size={11} /> URL
                    </button>
                    <button onClick={() => remove(m)} className="p-1.5 bg-slate-800 hover:bg-red-900/50 text-slate-400 hover:text-red-400 rounded-lg transition-colors" data-testid={`delete-media-${m.id}`}>
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MediaModule;
