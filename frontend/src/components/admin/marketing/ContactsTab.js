import { useState, useEffect, useCallback } from 'react';
import { Plus, Upload, Download, FileSpreadsheet, RefreshCw, Search, Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { api, downloadFile } from '../adminApi';
import { inputCls, btnPrimary, EmptyState } from '../AdminUI';
import { btnGhost, StatCard, TagChips } from './ui';
import ContactFormModal from './ContactFormModal';
import ImportModal from './ImportModal';

const LIMIT = 50;
const EMPTY = { items: [], total: 0, tags: [], summary: { total: '…', subscribed: '…', unsubscribed: '…' } };

const ContactRow = ({ c, onEdit, onDelete }) => (
  <div className="p-4 flex flex-col md:flex-row md:items-center gap-3 hover:bg-white/5 transition-colors" data-testid={`contact-row-${c.id}`}>
    <div className="flex-1 min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-white break-all">{c.email}</span>
        <span className={`px-2 py-0.5 rounded-full text-[10px] ${c.subscribed ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300'}`}>
          {c.subscribed ? 'Suscrito' : 'Baja'}
        </span>
      </div>
      <p className="text-xs text-slate-400 mt-0.5">{[c.nombre, c.empresa, c.telefono].filter(Boolean).join(' · ') || 'Sin datos adicionales'} · <span className="text-slate-500">{c.source}</span></p>
      <div className="mt-1.5"><TagChips tags={c.tags} /></div>
    </div>
    <div className="flex gap-1 self-end md:self-auto">
      <button onClick={() => onEdit(c)} className="p-2 text-slate-400 hover:text-white transition-colors" data-testid={`edit-contact-${c.id}`}><Pencil size={15} /></button>
      <button onClick={() => onDelete(c)} className="p-2 text-slate-500 hover:text-red-400 transition-colors" data-testid={`delete-contact-${c.id}`}><Trash2 size={15} /></button>
    </div>
  </div>
);

const ContactsTab = () => {
  const [data, setData] = useState(EMPTY);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [importing, setImporting] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => { setQuery(search); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    const params = new URLSearchParams({ search: query, tag, status, page, limit: LIMIT });
    try { setData(await api(`/api/admin/marketing/contacts?${params}`)); } catch (err) { toast.error(err.message); }
  }, [query, tag, status, page]);
  useEffect(() => { load(); }, [load]);

  const remove = async (c) => {
    if (!window.confirm(`¿Eliminar a ${c.email} de la base de datos?`)) return;
    try { await api(`/api/admin/marketing/contacts/${c.id}`, { method: 'DELETE' }); toast.success('Contacto eliminado'); load(); } catch (err) { toast.error(err.message); }
  };

  const sync = async () => {
    setSyncing(true);
    try {
      const r = await api('/api/admin/marketing/contacts/sync', { method: 'POST' });
      toast.success(`Sincronizado: ${r.created} nuevos, ${r.updated} actualizados`);
      load();
    } catch (err) { toast.error(err.message); } finally { setSyncing(false); }
  };

  const download = (path, name) => downloadFile(path, name).catch((err) => toast.error(err.message));
  const pages = Math.max(1, Math.ceil(data.total / LIMIT));

  return (
    <div data-testid="marketing-contacts-tab">
      <div className="grid grid-cols-3 gap-3 mb-5">
        <StatCard label="Contactos" value={data.summary.total} testId="contacts-total" />
        <StatCard label="Suscritos" value={data.summary.subscribed} testId="contacts-subscribed" />
        <StatCard label="Bajas" value={data.summary.unsubscribed} testId="contacts-unsubscribed" />
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <button onClick={() => setEditing({})} className={btnPrimary} data-testid="add-contact-btn"><Plus size={16} />Nuevo contacto</button>
        <button onClick={() => setImporting(true)} className={btnGhost} data-testid="import-contacts-btn"><Upload size={16} />Importar Excel/CSV</button>
        <button onClick={() => download('/api/admin/marketing/contacts/template', 'plantilla_contactos_destaca.xlsx')} className={btnGhost} data-testid="download-template-btn"><FileSpreadsheet size={16} />Plantilla de ejemplo</button>
        <button onClick={() => download('/api/admin/marketing/contacts/export', 'contactos_destaca.xlsx')} className={btnGhost} data-testid="export-contacts-btn"><Download size={16} />Exportar</button>
        <button onClick={sync} disabled={syncing} className={btnGhost} data-testid="sync-contacts-btn"><RefreshCw size={16} className={syncing ? 'animate-spin' : ''} />Traer leads y clientes</button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por email, nombre o empresa" className={`${inputCls} pl-10`} data-testid="contacts-search-input" />
        </div>
        <select value={tag} onChange={(e) => { setTag(e.target.value); setPage(1); }} className={`${inputCls} sm:w-48`} data-testid="contacts-tag-filter">
          <option value="">Todas las etiquetas</option>
          {data.tags.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={`${inputCls} sm:w-40`} data-testid="contacts-status-filter">
          <option value="all">Todos</option>
          <option value="subscribed">Suscritos</option>
          <option value="unsubscribed">Bajas</option>
        </select>
      </div>

      <div className="rounded-2xl bg-slate-900/60 border border-white/5 overflow-hidden divide-y divide-white/5" data-testid="contacts-list">
        {data.items.length === 0 ? <EmptyState text="No hay contactos. Importa tu Excel o pulsa «Traer leads y clientes»." /> :
          data.items.map((c) => <ContactRow key={c.id} c={c} onEdit={setEditing} onDelete={remove} />)}
      </div>

      {data.total > LIMIT && (
        <div className="flex items-center justify-between mt-4 text-sm text-slate-400" data-testid="contacts-pagination">
          <span>{data.total} contactos · Página {page} de {pages}</span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} className={btnGhost} data-testid="contacts-prev-page"><ChevronLeft size={16} /></button>
            <button disabled={page >= pages} onClick={() => setPage(page + 1)} className={btnGhost} data-testid="contacts-next-page"><ChevronRight size={16} /></button>
          </div>
        </div>
      )}

      {editing && <ContactFormModal contact={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
      {importing && <ImportModal onClose={() => setImporting(false)} onImported={load} />}
    </div>
  );
};

export default ContactsTab;
