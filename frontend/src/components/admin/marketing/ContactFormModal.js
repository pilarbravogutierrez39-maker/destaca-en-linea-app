import { useState } from 'react';
import { toast } from 'sonner';
import { api } from '../adminApi';
import { Modal, Field, inputCls, btnPrimary } from '../AdminUI';
import { parseTags } from './ui';

const ContactFormModal = ({ contact, onClose, onSaved }) => {
  const isNew = !contact.id;
  const [form, setForm] = useState({
    email: contact.email || '', nombre: contact.nombre || '', empresa: contact.empresa || '',
    telefono: contact.telefono || '', tags: (contact.tags || []).join(', '), subscribed: contact.subscribed ?? true,
  });
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = { ...form, tags: parseTags(form.tags) };
      await api(isNew ? '/api/admin/marketing/contacts' : `/api/admin/marketing/contacts/${contact.id}`, { method: isNew ? 'POST' : 'PUT', body });
      toast.success(isNew ? 'Contacto añadido' : 'Contacto actualizado');
      onSaved();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={isNew ? 'Nuevo contacto' : 'Editar contacto'} onClose={onClose} testId="contact-form-modal">
      <form onSubmit={save} className="grid sm:grid-cols-2 gap-4">
        <Field label="Email *" className="sm:col-span-2">
          <input type="email" required value={form.email} onChange={set('email')} className={inputCls} data-testid="contact-email-input" />
        </Field>
        <Field label="Nombre"><input value={form.nombre} onChange={set('nombre')} className={inputCls} data-testid="contact-nombre-input" /></Field>
        <Field label="Empresa"><input value={form.empresa} onChange={set('empresa')} className={inputCls} data-testid="contact-empresa-input" /></Field>
        <Field label="Teléfono"><input value={form.telefono} onChange={set('telefono')} className={inputCls} data-testid="contact-telefono-input" /></Field>
        <Field label="Etiquetas (separadas por comas)"><input value={form.tags} onChange={set('tags')} placeholder="restaurantes, madrid" className={inputCls} data-testid="contact-tags-input" /></Field>
        <label className="sm:col-span-2 flex items-center gap-2 text-sm text-slate-300">
          <input type="checkbox" checked={form.subscribed} onChange={set('subscribed')} className="w-4 h-4 accent-violet-600" data-testid="contact-subscribed-checkbox" />
          Suscrito a los correos informativos
        </label>
        <button type="submit" disabled={saving} className={`${btnPrimary} sm:col-span-2`} data-testid="contact-save-btn">
          {saving ? 'Guardando...' : 'Guardar contacto'}
        </button>
      </form>
    </Modal>
  );
};

export default ContactFormModal;
