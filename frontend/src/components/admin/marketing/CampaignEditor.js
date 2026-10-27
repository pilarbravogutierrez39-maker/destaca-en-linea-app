import { useState, useEffect } from 'react';
import { ArrowLeft, Save, Send, FlaskConical, Users } from 'lucide-react';
import DOMPurify from 'dompurify';
import { toast } from 'sonner';
import { api, API_URL } from '../adminApi';
import { Field, inputCls, btnPrimary, ImageInput } from '../AdminUI';
import { btnGhost } from './ui';
import { RichEditor } from './RichEditor';

const BLANK = {
  name: '', subject: '', preheader: '', title: '', body_html: '<p>Hola {{nombre}},</p><p>Escribe aquí tu mensaje...</p>',
  image_url: '', button_text: '', button_url: '', audience_tags: [],
};
const FIELDS = Object.keys(BLANK);

const AudiencePicker = ({ tags, selected, onChange, count }) => {
  const toggle = (t) => onChange(selected.includes(t) ? selected.filter((x) => x !== t) : [...selected, t]);
  return (
    <div data-testid="audience-picker">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => onChange([])} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${selected.length === 0 ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`} data-testid="audience-all">
          Todos los suscritos
        </button>
        {tags.map((t) => (
          <button key={t} type="button" onClick={() => toggle(t)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${selected.includes(t) ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`} data-testid={`audience-tag-${t}`}>
            {t}
          </button>
        ))}
      </div>
      <p className="mt-2 text-sm text-slate-300 flex items-center gap-1.5" data-testid="audience-count"><Users size={14} className="text-violet-400" />Se enviará a <strong>{count}</strong> contactos suscritos</p>
    </div>
  );
};

const CampaignEditor = ({ id, onBack, onSent }) => {
  const [campaignId, setCampaignId] = useState(id);
  const [form, setForm] = useState(BLANK);
  const [tags, setTags] = useState([]);
  const [count, setCount] = useState(0);
  const [previewHtml, setPreviewHtml] = useState('');
  const [testEmail, setTestEmail] = useState('info@destacaenlinea.com');
  const [busy, setBusy] = useState('');

  useEffect(() => {
    api('/api/admin/marketing/contacts?limit=1').then((d) => setTags(d.tags)).catch(() => {});
    if (id) api(`/api/admin/marketing/campaigns/${id}`).then((c) => setForm(Object.fromEntries(FIELDS.map((k) => [k, c[k] ?? BLANK[k]])))).catch((e) => toast.error(e.message));
  }, [id]);

  useEffect(() => {
    api(`/api/admin/marketing/campaigns/audience-count?tags=${encodeURIComponent(form.audience_tags.join(','))}`).then((d) => setCount(d.count)).catch(() => {});
  }, [form.audience_tags]);

  useEffect(() => {
    const t = setTimeout(() => {
      api(`/api/admin/marketing/campaigns/preview?base_url=${encodeURIComponent(API_URL)}`, { method: 'POST', body: { ...form, name: form.name || 'x', subject: form.subject || 'x' } })
        .then((d) => setPreviewHtml(d.html)).catch(() => {});
    }, 500);
    return () => clearTimeout(t);
  }, [form]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (quiet = false) => {
    if (!form.name.trim() || !form.subject.trim()) { toast.error('Indica un nombre interno y el asunto'); return null; }
    const body = { ...form, body_html: DOMPurify.sanitize(form.body_html) };
    const c = await api(campaignId ? `/api/admin/marketing/campaigns/${campaignId}` : '/api/admin/marketing/campaigns', { method: campaignId ? 'PUT' : 'POST', body });
    setCampaignId(c.id);
    if (!quiet) toast.success('Borrador guardado');
    return c.id;
  };

  const action = (name, fn) => async () => {
    setBusy(name);
    try { await fn(); } catch (err) { toast.error(err.message); } finally { setBusy(''); }
  };

  const sendTest = action('test', async () => {
    const cid = await save(true);
    if (!cid) return;
    await api(`/api/admin/marketing/campaigns/${cid}/test`, { method: 'POST', body: { email: testEmail, base_url: API_URL } });
    toast.success(`Prueba enviada a ${testEmail}`);
  });

  const sendAll = action('send', async () => {
    const cid = await save(true);
    if (!cid) return;
    if (!window.confirm(`¿Enviar "${form.subject}" a ${count} contactos? Esta acción no se puede deshacer.`)) return;
    await api(`/api/admin/marketing/campaigns/${cid}/send`, { method: 'POST', body: { base_url: API_URL } });
    toast.success('Envío iniciado');
    onSent(cid);
  });

  return (
    <div data-testid="campaign-editor">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white mb-4" data-testid="campaign-editor-back"><ArrowLeft size={16} />Volver a campañas</button>
      <div className="grid xl:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Field label="Nombre interno *"><input value={form.name} onChange={set('name')} placeholder="Newsletter noviembre" className={inputCls} data-testid="campaign-name-input" /></Field>
          <Field label="Asunto del correo *"><input value={form.subject} onChange={set('subject')} placeholder="Novedades para {{nombre}}" className={inputCls} data-testid="campaign-subject-input" /></Field>
          <Field label="Texto de vista previa (opcional)"><input value={form.preheader} onChange={set('preheader')} placeholder="Se ve junto al asunto en la bandeja de entrada" className={inputCls} data-testid="campaign-preheader-input" /></Field>
          <Field label="Imagen de cabecera (opcional)"><ImageInput value={form.image_url} onChange={(v) => setForm({ ...form, image_url: v })} testId="campaign-image-input" /></Field>
          <Field label="Título"><input value={form.title} onChange={set('title')} placeholder="Hola {{nombre}}, tenemos novedades" className={inputCls} data-testid="campaign-title-input" /></Field>
          <Field label="Mensaje"><RichEditor value={form.body_html} onChange={(v) => setForm((f) => ({ ...f, body_html: v }))} testId="campaign-body-editor" /></Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Texto del botón (opcional)"><input value={form.button_text} onChange={set('button_text')} placeholder="Ver oferta" className={inputCls} data-testid="campaign-button-text-input" /></Field>
            <Field label="Enlace del botón"><input value={form.button_url} onChange={set('button_url')} placeholder="https://destacaenlinea.com/..." className={inputCls} data-testid="campaign-button-url-input" /></Field>
          </div>
          <Field label="Destinatarios"><AudiencePicker tags={tags} selected={form.audience_tags} onChange={(v) => setForm({ ...form, audience_tags: v })} count={count} /></Field>

          <div className="rounded-2xl bg-slate-900/60 border border-white/5 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <input type="email" value={testEmail} onChange={(e) => setTestEmail(e.target.value)} className={inputCls} data-testid="campaign-test-email-input" />
              <button onClick={sendTest} disabled={!!busy} className={`${btnGhost} whitespace-nowrap`} data-testid="campaign-send-test-btn"><FlaskConical size={16} />{busy === 'test' ? 'Enviando...' : 'Enviarme una prueba'}</button>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <button onClick={action('save', () => save())} disabled={!!busy} className={`${btnGhost} flex-1`} data-testid="campaign-save-btn"><Save size={16} />Guardar borrador</button>
              <button onClick={sendAll} disabled={!!busy || count === 0} className={`${btnPrimary} flex-1 disabled:opacity-50`} data-testid="campaign-send-btn"><Send size={16} />{busy === 'send' ? 'Iniciando...' : `Enviar a ${count} contactos`}</button>
            </div>
          </div>
        </div>
        <div className="xl:sticky xl:top-4 self-start">
          <p className="text-xs uppercase tracking-wide text-slate-500 mb-2">Vista previa (con nombre de ejemplo)</p>
          <iframe title="Vista previa del correo" srcDoc={previewHtml} sandbox="" className="w-full h-[640px] rounded-2xl bg-white border border-white/10" data-testid="campaign-preview-frame" />
        </div>
      </div>
    </div>
  );
};

export default CampaignEditor;
