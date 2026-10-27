import { useState, useEffect, useCallback } from 'react';
import { Plus, Copy, Trash2, BarChart3, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { api, formatDate } from '../adminApi';
import { btnPrimary, EmptyState } from '../AdminUI';
import { StatusBadge, pct } from './ui';
import CampaignEditor from './CampaignEditor';
import CampaignReport from './CampaignReport';

const CampaignRow = ({ c, onOpen, onDuplicate, onDelete }) => (
  <div className="p-4 flex flex-col lg:flex-row lg:items-center gap-3 hover:bg-white/5 transition-colors" data-testid={`campaign-row-${c.id}`}>
    <button onClick={() => onOpen(c)} className="flex-1 min-w-0 text-left" data-testid={`open-campaign-${c.id}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium text-white text-sm">{c.name}</span>
        <StatusBadge status={c.status} testId={`campaign-status-${c.id}`} />
      </div>
      <p className="text-xs text-slate-400 mt-0.5 truncate">{c.subject}</p>
      <p className="text-[11px] text-slate-500 mt-0.5">{formatDate(c.started_at || c.created_at)}</p>
    </button>
    {c.status !== 'draft' && (
      <div className="grid grid-cols-4 gap-3 text-center text-xs lg:w-80">
        <div><p className="text-white font-semibold">{c.stats.sent}</p><p className="text-slate-500">Enviados</p></div>
        <div><p className="text-white font-semibold">{pct(c.stats.opened, c.stats.sent)}</p><p className="text-slate-500">Aperturas</p></div>
        <div><p className="text-white font-semibold">{pct(c.stats.clicked, c.stats.sent)}</p><p className="text-slate-500">Clics</p></div>
        <div><p className="text-white font-semibold">{c.stats.unsubscribed}</p><p className="text-slate-500">Bajas</p></div>
      </div>
    )}
    <div className="flex gap-1 self-end lg:self-auto">
      <button onClick={() => onOpen(c)} title={c.status === 'draft' ? 'Editar' : 'Ver informe'} className="p-2 text-slate-400 hover:text-white transition-colors" data-testid={`campaign-open-btn-${c.id}`}>
        {c.status === 'draft' ? <Pencil size={15} /> : <BarChart3 size={15} />}
      </button>
      <button onClick={() => onDuplicate(c)} title="Duplicar" className="p-2 text-slate-400 hover:text-white transition-colors" data-testid={`duplicate-campaign-${c.id}`}><Copy size={15} /></button>
      {!['sending', 'preparing'].includes(c.status) && (
        <button onClick={() => onDelete(c)} title="Eliminar" className="p-2 text-slate-500 hover:text-red-400 transition-colors" data-testid={`delete-campaign-${c.id}`}><Trash2 size={15} /></button>
      )}
    </div>
  </div>
);

const CampaignsTab = () => {
  const [items, setItems] = useState([]);
  const [view, setView] = useState({ type: 'list' });

  const load = useCallback(async () => {
    try { setItems(await api('/api/admin/marketing/campaigns')); } catch (err) { toast.error(err.message); }
  }, []);
  useEffect(() => { if (view.type === 'list') load(); }, [load, view.type]);

  const open = (c) => setView(c.status === 'draft' ? { type: 'edit', id: c.id } : { type: 'report', id: c.id });
  const duplicate = async (c) => {
    try {
      const copy = await api(`/api/admin/marketing/campaigns/${c.id}/duplicate`, { method: 'POST' });
      toast.success('Campaña duplicada como borrador');
      setView({ type: 'edit', id: copy.id });
    } catch (err) { toast.error(err.message); }
  };
  const remove = async (c) => {
    if (!window.confirm(`¿Eliminar la campaña "${c.name}" y sus estadísticas?`)) return;
    try { await api(`/api/admin/marketing/campaigns/${c.id}`, { method: 'DELETE' }); toast.success('Campaña eliminada'); load(); } catch (err) { toast.error(err.message); }
  };
  const back = () => setView({ type: 'list' });

  if (view.type === 'edit') return <CampaignEditor id={view.id} onBack={back} onSent={(id) => setView({ type: 'report', id })} />;
  if (view.type === 'report') return <CampaignReport id={view.id} onBack={back} onDuplicate={duplicate} />;

  return (
    <div data-testid="marketing-campaigns-tab">
      <button onClick={() => setView({ type: 'edit', id: null })} className={`${btnPrimary} mb-4`} data-testid="new-campaign-btn"><Plus size={16} />Nueva campaña</button>
      <div className="rounded-2xl bg-slate-900/60 border border-white/5 overflow-hidden divide-y divide-white/5" data-testid="campaigns-list">
        {items.length === 0 ? <EmptyState text="Aún no has creado campañas. Pulsa «Nueva campaña» para redactar tu primer correo informativo." /> :
          items.map((c) => <CampaignRow key={c.id} c={c} onOpen={open} onDuplicate={duplicate} onDelete={remove} />)}
      </div>
    </div>
  );
};

export default CampaignsTab;
