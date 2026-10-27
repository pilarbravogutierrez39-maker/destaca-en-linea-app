import { useState } from 'react';
import { FileSpreadsheet, UploadCloud, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { api, downloadFile } from '../adminApi';
import { Modal, Field, inputCls, btnPrimary } from '../AdminUI';

const ImportResult = ({ r }) => (
  <div className="rounded-xl bg-slate-800/60 border border-white/5 p-4 text-sm" data-testid="import-result">
    <p className="flex items-center gap-2 text-emerald-300 font-medium mb-2"><CheckCircle2 size={16} />Importación completada</p>
    <p className="text-slate-300">{r.total_rows} filas · <strong>{r.created}</strong> nuevos · <strong>{r.updated}</strong> actualizados · <strong>{r.invalid}</strong> con error</p>
    {r.errors.length > 0 && (
      <ul className="mt-3 max-h-40 overflow-y-auto text-xs text-red-300 space-y-1">
        {r.errors.map((e) => <li key={`${e.row}-${e.email}`}>Fila {e.row}: {e.email || '(vacío)'} — {e.error}</li>)}
      </ul>
    )}
  </div>
);

const ImportModal = ({ onClose, onImported }) => {
  const [file, setFile] = useState(null);
  const [tags, setTags] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const submit = async () => {
    if (!file) return toast.error('Selecciona un archivo .xlsx o .csv');
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('tags', tags);
      const r = await api('/api/admin/marketing/contacts/import', { method: 'POST', body: fd, isForm: true });
      setResult(r);
      onImported();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Importar contactos" onClose={onClose} testId="import-modal">
      <div className="space-y-4">
        <div className="rounded-xl bg-violet-500/10 border border-violet-500/20 p-4 text-sm text-slate-300">
          <p>Columnas admitidas: <strong>email</strong> (obligatoria), nombre, empresa, telefono, etiquetas. Si un email ya existe, se actualizan sus datos.</p>
          <button
            onClick={() => downloadFile('/api/admin/marketing/contacts/template', 'plantilla_contactos_destaca.xlsx').catch((e) => toast.error(e.message))}
            className="mt-2 inline-flex items-center gap-1.5 text-violet-300 hover:text-white text-sm font-medium"
            data-testid="import-download-template-btn"
          >
            <FileSpreadsheet size={15} />Descargar plantilla de ejemplo (Excel)
          </button>
        </div>
        <Field label="Archivo (.xlsx o .csv)">
          <input type="file" accept=".xlsx,.csv" onChange={(e) => { setFile(e.target.files?.[0] || null); setResult(null); }} className={`${inputCls} file:mr-3 file:rounded-lg file:border-0 file:bg-violet-600 file:px-3 file:py-1 file:text-white`} data-testid="import-file-input" />
        </Field>
        <Field label="Etiquetas para todos los importados (opcional)">
          <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="feria-2026, newsletter" className={inputCls} data-testid="import-tags-input" />
        </Field>
        <p className="text-xs text-slate-500">Importa solo contactos que hayan aceptado recibir comunicaciones (RGPD). Cada correo incluye enlace de baja.</p>
        {result && <ImportResult r={result} />}
        <button onClick={submit} disabled={busy} className={`${btnPrimary} w-full`} data-testid="import-submit-btn">
          <UploadCloud size={16} />{busy ? 'Importando...' : 'Importar contactos'}
        </button>
      </div>
    </Modal>
  );
};

export default ImportModal;
