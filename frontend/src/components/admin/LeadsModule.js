import { useState, useEffect, useCallback } from 'react';
import { Trash2, Mail, Phone, Building, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { api, formatDate, LEAD_STATUSES } from './adminApi';
import { SubTabs, EmptyState } from './AdminUI';

const statusInfo = (status) => LEAD_STATUSES.find((s) => s.value === status) || LEAD_STATUSES[0];

const StatusSelect = ({ lead, type, onChanged }) => {
  const handleChange = async (e) => {
    const status = e.target.value;
    const endpoint = type === 'chat' ? `/api/admin/chatbot-leads/${lead.id}/status` : `/api/admin/leads/${lead.id}/status`;
    try {
      await api(endpoint, { method: 'PATCH', body: { status } });
      toast.success(`Lead marcado como "${statusInfo(status).label}"`);
      onChanged(lead.id, status);
    } catch (err) {
      toast.error(err.message);
    }
  };
  return (
    <select
      value={lead.status || 'nuevo'}
      onChange={handleChange}
      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border-0 focus:outline-none cursor-pointer ${statusInfo(lead.status || 'nuevo').cls}`}
      style={{ backgroundColor: 'rgba(30,41,59,0.9)' }}
      data-testid={`lead-status-select-${lead.id}`}
    >
      {LEAD_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
    </select>
  );
};

const LeadsModule = () => {
  const [tab, setTab] = useState('form');
  const [filter, setFilter] = useState('todos');
  const [leads, setLeads] = useState([]);
  const [chatLeads, setChatLeads] = useState([]);

  const load = useCallback(async () => {
    try {
      const [l, cl] = await Promise.all([api('/api/admin/leads'), api('/api/admin/chatbot-leads')]);
      setLeads(l);
      setChatLeads(cl);
    } catch {
      toast.error('Error cargando leads');
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const updateLocal = (setter) => (id, status) => setter((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));

  const remove = async (lead, type) => {
    if (!window.confirm('¿Eliminar este lead?')) return;
    const endpoint = type === 'chat' ? `/api/admin/chatbot-leads/${lead.id}` : `/api/admin/leads/${lead.id}`;
    try {
      await api(endpoint, { method: 'DELETE' });
      toast.success('Lead eliminado');
      if (type === 'chat') setChatLeads((prev) => prev.filter((l) => l.id !== lead.id));
      else setLeads((prev) => prev.filter((l) => l.id !== lead.id));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const source = tab === 'form' ? leads : chatLeads;
  const filtered = filter === 'todos' ? source : source.filter((l) => (l.status || 'nuevo') === filter);

  return (
    <div data-testid="leads-module">
      <h2 className="font-outfit font-semibold text-lg text-white mb-4">Leads y Contactos (CRM)</h2>
      <SubTabs
        tabs={[
          { id: 'form', label: 'Formulario', count: leads.length },
          { id: 'chat', label: 'Chatbot', count: chatLeads.length },
        ]}
        active={tab}
        onChange={setTab}
      />

      {/* Status filters */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {[{ value: 'todos', label: 'Todos' }, ...LEAD_STATUSES].map((s) => (
          <button
            key={s.value}
            onClick={() => setFilter(s.value)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${filter === s.value ? 'bg-violet-600 text-white' : 'bg-slate-800/60 text-slate-400 hover:text-white'}`}
            data-testid={`filter-${s.value}`}
          >
            {s.label}
            <span className="ml-1.5 opacity-60">
              {s.value === 'todos' ? source.length : source.filter((l) => (l.status || 'nuevo') === s.value).length}
            </span>
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-slate-900/60 border border-white/5 overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState text="No hay leads con este filtro" />
        ) : (
          <div className="divide-y divide-white/5">
            {filtered.map((lead) => (
              <div key={lead.id} className="p-5 hover:bg-white/5 transition-colors" data-testid={`lead-${lead.id}`}>
                {tab === 'form' ? (
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex-1 space-y-1.5 min-w-0">
                      <h3 className="font-semibold text-white text-sm">{lead.nombre}</h3>
                      <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1"><Building size={12} />{lead.empresa}</span>
                        <span className="flex items-center gap-1"><Mail size={12} />{lead.email}</span>
                        <span className="flex items-center gap-1"><Phone size={12} />{lead.telefono}</span>
                        <span className="flex items-center gap-1"><Calendar size={12} />{formatDate(lead.created_at)}</span>
                      </div>
                      <p className="text-xs text-slate-500">
                        <span className="text-violet-400">{lead.interes_principal}</span> · Presupuesto: {lead.presupuesto_mensual}
                      </p>
                      {lead.mensaje && <p className="text-xs text-slate-500 line-clamp-2">{lead.mensaje}</p>}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <StatusSelect lead={lead} type="form" onChanged={updateLocal(setLeads)} />
                      <button onClick={() => remove(lead, 'form')} className="p-2 text-slate-500 hover:text-red-400 transition-colors" data-testid={`delete-lead-${lead.id}`}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Mail size={14} className="text-violet-400" />
                        <span className="text-white text-sm font-medium truncate">{lead.email}</span>
                        <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] rounded-full">{lead.source}</span>
                      </div>
                      <p className="text-xs text-slate-500 flex items-center gap-1"><Calendar size={11} />{formatDate(lead.created_at)}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <StatusSelect lead={lead} type="chat" onChanged={updateLocal(setChatLeads)} />
                      <button onClick={() => remove(lead, 'chat')} className="p-2 text-slate-500 hover:text-red-400 transition-colors" data-testid={`delete-chat-lead-${lead.id}`}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadsModule;
