import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Pause, Play, Copy, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { api, API_URL, formatDate } from '../adminApi';
import { SubTabs, EmptyState } from '../AdminUI';
import { btnGhost, StatusBadge, StatCard, pct } from './ui';

const FILTERS = [
  { id: 'all', label: 'Todos' }, { id: 'opened', label: 'Abrieron' }, { id: 'clicked', label: 'Hicieron clic' },
  { id: 'failed', label: 'Fallidos' }, { id: 'queued', label: 'Pendientes' },
];

const Recipients = ({ id, refreshKey }) => {
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, limit: 50 });

  useEffect(() => {
    api(`/api/admin/marketing/campaigns/${id}/recipients?filter=${filter}&page=${page}`).then(setData).catch(() => {});
  }, [id, filter, page, refreshKey]);

  const pages = Math.max(1, Math.ceil(data.total / data.limit));
  return (
    <div className="mt-6" data-testid="campaign-recipients">
      <SubTabs tabs={FILTERS} active={filter} onChange={(f) => { setFilter(f); setPage(1); }} />
      <div className="rounded-2xl bg-slate-900/60 border border-white/5 overflow-hidden divide-y divide-white/5">
        {data.items.length === 0 ? <EmptyState text="Sin destinatarios en este filtro" /> : data.items.map((r) => (
          <div key={r.id} className="px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-xs" data-testid={`recipient-${r.id}`}>
            <span className="flex-1 text-sm text-white break-all">{r.email}</span>
            <span className="text-slate-400">{r.status === 'sent' ? 'Enviado' : r.status === 'failed' ? `Fallido: ${r.error || ''}` : r.status === 'skipped' ? 'Omitido (baja)' : 'Pendiente'}</span>
            {r.opened_at && <span className="text-cyan-300">Abierto {formatDate(r.opened_at)}</span>}
            {r.clicked_at && <span className="text-emerald-300">Clic ({r.click_count})</span>}
            {r.unsubscribed_at && <span className="text-red-300">Se dio de baja</span>}
          </div>
        ))}
      </div>
      {data.total > data.limit && (
        <div className="flex items-center justify-end gap-2 mt-3 text-sm text-slate-400">
          <span>Página {page} de {pages}</span>
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className={btnGhost} data-testid="recipients-prev-page"><ChevronLeft size={16} /></button>
          <button disabled={page >= pages} onClick={() => setPage(page + 1)} className={btnGhost} data-testid="recipients-next-page"><ChevronRight size={16} /></button>
        </div>
      )}
    </div>
  );
};

const CampaignReport = ({ id, onBack, onDuplicate }) => {
  const [c, setC] = useState(null);
  const [tick, setTick] = useState(0);

  const load = useCallback(() => api(`/api/admin/marketing/campaigns/${id}`).then(setC).catch((e) => toast.error(e.message)), [id]);
  useEffect(() => { load(); }, [load, tick]);
  useEffect(() => {
    if (!c || !['sending', 'preparing'].includes(c.status)) return undefined;
    const t = setTimeout(() => setTick((n) => n + 1), 3000);
    return () => clearTimeout(t);
  }, [c]);

  const control = async (path, msg) => {
    try {
      await api(`/api/admin/marketing/campaigns/${id}/${path}`, { method: 'POST', body: path === 'send' ? { base_url: API_URL } : undefined });
      toast.success(msg);
      setTick((n) => n + 1);
    } catch (err) { toast.error(err.message); }
  };

  if (!c) return null;
  const s = c.stats;
  const done = s.sent + s.failed + s.skipped;
  return (
    <div data-testid="campaign-report">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white mb-4" data-testid="campaign-report-back"><ArrowLeft size={16} />Volver a campañas</button>
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 mb-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2"><h3 className="font-outfit font-semibold text-white text-lg">{c.name}</h3><StatusBadge status={c.status} testId="report-status" /></div>
          <p className="text-sm text-slate-400 break-words">{c.subject}</p>
          {c.started_at && <p className="text-xs text-slate-500 mt-0.5">Iniciada {formatDate(c.started_at)}{c.finished_at ? ` · Finalizada ${formatDate(c.finished_at)}` : ''}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {c.status === 'sending' && <button onClick={() => control('pause', 'Campaña pausada')} className={btnGhost} data-testid="pause-campaign-btn"><Pause size={16} />Pausar</button>}
          {c.status === 'paused' && <button onClick={() => control('send', 'Envío reanudado')} className={btnGhost} data-testid="resume-campaign-btn"><Play size={16} />Reanudar envío</button>}
          <button onClick={() => onDuplicate(c)} className={btnGhost} data-testid="report-duplicate-btn"><Copy size={16} />Duplicar</button>
        </div>
      </div>

      {c.last_error && c.status === 'paused' && (
        <div className="flex gap-2 items-start rounded-xl bg-orange-500/10 border border-orange-500/30 p-3 mb-5 text-sm text-orange-200" data-testid="campaign-error-banner">
          <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" />{c.last_error}
        </div>
      )}

      <div className="mb-5" data-testid="campaign-progress">
        <div className="flex justify-between text-xs text-slate-400 mb-1.5"><span>Progreso de envío</span><span>{done} / {s.total}</span></div>
        <div className="h-2 rounded-full bg-slate-800 overflow-hidden"><div className="h-full bg-gradient-to-r from-violet-600 to-fuchsia-600 transition-[width] duration-500" style={{ width: pct(done, s.total) }} /></div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <StatCard label="Destinatarios" value={s.total} testId="stat-total" />
        <StatCard label="Enviados" value={s.sent} testId="stat-sent" />
        <StatCard label="Aperturas" value={s.opened} hint={pct(s.opened, s.sent)} testId="stat-opened" />
        <StatCard label="Clics" value={s.clicked} hint={pct(s.clicked, s.sent)} testId="stat-clicked" />
        <StatCard label="Bajas" value={s.unsubscribed} testId="stat-unsubscribed" />
        <StatCard label="Fallidos" value={s.failed} testId="stat-failed" />
      </div>

      {c.link_clicks?.length > 0 && (
        <div className="mt-6 rounded-2xl bg-slate-900/60 border border-white/5 p-4" data-testid="link-clicks">
          <p className="text-xs uppercase tracking-wide text-slate-500 mb-3">Clics por enlace</p>
          {c.link_clicks.map((l) => (
            <div key={l.url} className="flex justify-between gap-3 py-1.5 text-sm"><span className="text-slate-300 break-all">{l.url}</span><span className="text-white font-semibold">{l.clicks}</span></div>
          ))}
        </div>
      )}
      <p className="text-[11px] text-slate-500 mt-3">Las aperturas son aproximadas: algunos programas de correo bloquean imágenes o las cargan automáticamente.</p>
      <Recipients id={id} refreshKey={tick} />
    </div>
  );
};

export default CampaignReport;
