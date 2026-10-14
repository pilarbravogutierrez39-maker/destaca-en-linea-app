import { useState, useEffect, useCallback } from 'react';
import { ImageIcon, Save } from 'lucide-react';
import { toast } from 'sonner';
import { api } from './adminApi';
import { ImageInput, btnPrimary } from './AdminUI';

const SiteModule = () => {
  const [images, setImages] = useState(['', '', '']);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await api('/api/site-settings');
      const imgs = data.hero_images || [];
      setImages([imgs[0] || '', imgs[1] || '', imgs[2] || '']);
    } catch {
      toast.error('Error cargando la configuración del sitio');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const setImage = (i) => (val) => setImages((prev) => prev.map((v, idx) => (idx === i ? val : v)));

  const save = async () => {
    setSaving(true);
    try {
      await api('/api/admin/site-settings', { method: 'PUT', body: { hero_images: images } });
      toast.success('Imágenes del Hero actualizadas');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div data-testid="site-module" className="max-w-3xl">
      <div className="mb-6">
        <h2 className="font-outfit font-semibold text-lg text-white">Imágenes del Hero</h2>
        <p className="text-sm text-slate-400">
          Edita las 3 imágenes que aparecen en la cabecera de la página de inicio. Pega un enlace externo
          (https://…) o elige una imagen de tu biblioteca.
        </p>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-500 text-sm">Cargando…</div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-5">
            {images.map((img, i) => (
              <div key={i} className="rounded-2xl bg-slate-900/60 border border-white/5 p-5" data-testid={`hero-image-field-${i}`}>
                <div className="flex items-center gap-2 mb-3 text-sm font-medium text-slate-300">
                  <ImageIcon size={15} className="text-violet-400" />
                  Imagen {i + 1}
                </div>
                <ImageInput value={img} onChange={setImage(i)} testId={`hero-image-input-${i}`} />
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button onClick={save} disabled={saving} className={btnPrimary} data-testid="site-save-btn">
              <Save size={16} />
              {saving ? 'Guardando…' : 'Guardar cambios'}
            </button>
            <p className="text-xs text-slate-500">Los cambios se verán en la web de inmediato.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SiteModule;
