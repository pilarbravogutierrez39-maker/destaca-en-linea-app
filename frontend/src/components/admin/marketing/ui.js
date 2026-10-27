export const btnGhost =
  'flex items-center justify-center gap-2 px-3.5 py-2.5 bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-xl hover:border-violet-500 hover:text-white transition-colors disabled:opacity-50';

export const CAMPAIGN_STATUS = {
  draft: { label: 'Borrador', cls: 'bg-slate-500/20 text-slate-300' },
  preparing: { label: 'Preparando', cls: 'bg-amber-500/20 text-amber-300' },
  sending: { label: 'Enviando', cls: 'bg-amber-500/20 text-amber-300' },
  paused: { label: 'Pausada', cls: 'bg-orange-500/20 text-orange-300' },
  sent: { label: 'Enviada', cls: 'bg-emerald-500/20 text-emerald-300' },
};

export const StatusBadge = ({ status, testId }) => {
  const s = CAMPAIGN_STATUS[status] || CAMPAIGN_STATUS.draft;
  return <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${s.cls}`} data-testid={testId}>{s.label}</span>;
};

export const StatCard = ({ label, value, hint, testId }) => (
  <div className="rounded-2xl bg-slate-900/60 border border-white/5 p-4" data-testid={testId}>
    <p className="text-[11px] uppercase tracking-wide text-slate-500">{label}</p>
    <p className="font-outfit text-2xl font-semibold text-white mt-1">{value}</p>
    {hint && <p className="text-xs text-violet-300 mt-0.5">{hint}</p>}
  </div>
);

export const TagChips = ({ tags = [] }) => (
  <div className="flex flex-wrap gap-1">
    {tags.map((t) => (
      <span key={t} className="px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 text-[10px]">{t}</span>
    ))}
  </div>
);

export const pct = (part, total) => (total ? `${Math.round((part / total) * 100)}%` : '0%');

export const parseTags = (text) => text.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
