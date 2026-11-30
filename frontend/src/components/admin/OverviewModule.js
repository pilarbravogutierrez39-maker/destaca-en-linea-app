import { useState, useEffect, useCallback } from 'react';
import { Users, Eye, MousePointerClick, TrendingUp, Mail, Save, BarChart3 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar } from 'recharts';
import { toast } from 'sonner';
import { api, formatDate } from './adminApi';
import { inputCls, EmptyState } from './AdminUI';

const StatCard = ({ icon: Icon, label, value, accent, testId }) => (
  <div className="p-5 rounded-2xl bg-slate-900/60 border border-white/5" data-testid={testId}>
    <div className="flex items-center gap-3 mb-3">
      <div className={`w-9 h-9 rounded-lg ${accent} flex items-center justify-center`}>
        <Icon size={18} className="text-white" />
      </div>
      <span className="text-xs text-slate-400 uppercase tracking-wide">{label}</span>
    </div>
    <p className="text-3xl font-bold text-white font-outfit">{value}</p>
  </div>
);

const OverviewModule = () => {
  const [data, setData] = useState(null);
  const [days, setDays] = useState(30);
  const [ga4Id, setGa4Id] = useState('');
  const [gscProp, setGscProp] = useState('');

  const load = useCallback(async (d) => {
    try {
      const res = await api(`/api/admin/analytics/overview?days=${d}`);
      setData(res);
      setGa4Id(res.integrations.ga4_measurement_id || '');
      setGscProp(res.integrations.gsc_property || '');
    } catch (err) {
      toast.error('Error cargando analíticas');
    }
  }, []);

  useEffect(() => { load(days); }, [days, load]);

  const saveIntegrations = async () => {
    try {
      await api('/api/admin/analytics/integrations', { method: 'POST', body: { ga4_measurement_id: ga4Id, gsc_property: gscProp } });
      toast.success('Integraciones guardadas');
      load(days);
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (!data) return <div className="p-12 text-center text-slate-500">Cargando métricas...</div>;

  const chartData = data.timeseries.map((t) => ({ ...t, day: t.date.slice(5) }));

  return (
    <div className="space-y-6" data-testid="overview-module">
      {/* Period selector */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="font-outfit font-semibold text-lg text-white">Métricas en tiempo real</h2>
        <div className="flex gap-1 bg-slate-800/60 p-1 rounded-lg">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${days === d ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}
              data-testid={`period-${d}`}
            >
              {d} días
            </button>
          ))}
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Visitantes únicos" value={data.totals.visitors} accent="bg-violet-600" testId="stat-visitors" />
        <StatCard icon={Eye} label="Páginas vistas" value={data.totals.pageviews} accent="bg-cyan-600" testId="stat-pageviews" />
        <StatCard icon={Mail} label="Leads recibidos" value={data.totals.leads} accent="bg-fuchsia-600" testId="stat-leads" />
        <StatCard icon={TrendingUp} label="Tasa de conversión" value={`${data.totals.conversion_rate}%`} accent="bg-emerald-600" testId="stat-conversion" />
      </div>

      {/* Traffic chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/60 border border-white/5">
          <h3 className="text-sm font-semibold text-white mb-4">Tráfico web</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="gPv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--brand-action)" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="var(--brand-action)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gVi" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--brand-border)" />
                <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} allowDecimals={false} />
                <Tooltip contentStyle={{ background: 'var(--brand-surface)', color: 'var(--brand-ink)', border: '1px solid var(--brand-border)', borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="pageviews" name="Páginas vistas" stroke="var(--brand-action)" fill="url(#gPv)" strokeWidth={2} />
                <Area type="monotone" dataKey="visitors" name="Visitantes" stroke="#007f88" fill="url(#gVi)" strokeWidth={2} strokeDasharray="5 3" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-white/5">
          <h3 className="text-sm font-semibold text-white mb-4">Leads por día</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--brand-border)" />
                <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 10 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} allowDecimals={false} />
                <Tooltip contentStyle={{ background: 'var(--brand-surface)', color: 'var(--brand-ink)', border: '1px solid var(--brand-border)', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="leads" name="Leads" fill="var(--brand-action)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Top pages */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-white/5" data-testid="top-pages-card">
          <h3 className="text-sm font-semibold text-white mb-4">Páginas más visitadas</h3>
          {data.top_pages.length === 0 ? (
            <EmptyState text="Aún no hay datos de tráfico" />
          ) : (
            <div className="space-y-2">
              {data.top_pages.map((p) => (
                <div key={p.path} className="flex items-center justify-between text-sm">
                  <span className="text-slate-300 truncate mr-2">{p.path}</span>
                  <span className="text-violet-400 font-semibold">{p.views}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent leads */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-white/5" data-testid="recent-leads-card">
          <h3 className="text-sm font-semibold text-white mb-4">Solicitudes recientes</h3>
          {data.recent_leads.length === 0 ? (
            <EmptyState text="Sin solicitudes recientes" />
          ) : (
            <div className="space-y-3">
              {data.recent_leads.map((l) => (
                <div key={l.id} className="text-sm">
                  <p className="text-white font-medium">{l.nombre} <span className="text-slate-500">· {l.empresa}</span></p>
                  <p className="text-xs text-slate-500">{l.interes_principal} · {formatDate(l.created_at)}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Integrations */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-white/5" data-testid="integrations-card">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={16} className="text-violet-400" />
            <h3 className="text-sm font-semibold text-white">Conectores externos</h3>
          </div>
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-slate-400">Google Analytics 4 (Measurement ID)</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${data.integrations.ga4_connected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-400'}`}>
                  {data.integrations.ga4_connected ? 'Configurado' : 'Sin conectar'}
                </span>
              </div>
              <input value={ga4Id} onChange={(e) => setGa4Id(e.target.value)} className={inputCls} placeholder="G-XXXXXXXXXX" data-testid="ga4-input" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-slate-400">Search Console (Propiedad)</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${data.integrations.gsc_connected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-400'}`}>
                  {data.integrations.gsc_connected ? 'Configurado' : 'Sin conectar'}
                </span>
              </div>
              <input value={gscProp} onChange={(e) => setGscProp(e.target.value)} className={inputCls} placeholder="https://destacaenlinea.com" data-testid="gsc-input" />
            </div>
            <button onClick={saveIntegrations} className="w-full flex items-center justify-center gap-2 py-2 bg-slate-800 border border-slate-700 hover:border-violet-500 text-slate-200 text-sm rounded-xl transition-colors" data-testid="save-integrations-btn">
              <Save size={14} /> Guardar conectores
            </button>
            <p className="text-[10px] text-slate-500 flex items-center gap-1"><MousePointerClick size={10} /> Los datos mostrados arriba provienen del rastreo propio del sitio.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverviewModule;
