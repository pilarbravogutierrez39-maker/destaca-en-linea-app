import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, Save, ShieldCheck, PenLine } from 'lucide-react';
import { toast } from 'sonner';
import { api, formatDate } from './adminApi';
import { Modal, Field, inputCls, btnPrimary, EmptyState } from './AdminUI';

const EMPTY_FORM = { name: '', email: '', password: '', role: 'editor' };

const UsersModule = ({ currentUser }) => {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = useCallback(() => api('/api/admin/users').then(setUsers).catch(() => toast.error('Error cargando usuarios')), []);
  useEffect(() => { load(); }, [load]);

  const openModal = (user = null) => {
    setEditing(user);
    setForm(user ? { name: user.name, email: user.email, password: '', role: user.role } : EMPTY_FORM);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        const body = { name: form.name, role: form.role };
        if (form.password) body.password = form.password;
        await api(`/api/admin/users/${editing.id}`, { method: 'PUT', body });
        toast.success('Usuario actualizado');
      } else {
        await api('/api/admin/users', { method: 'POST', body: form });
        toast.success('Usuario creado');
      }
      setShowModal(false);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async (user) => {
    if (!window.confirm(`¿Eliminar al usuario "${user.email}"?`)) return;
    try {
      await api(`/api/admin/users/${user.id}`, { method: 'DELETE' });
      toast.success('Usuario eliminado');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div data-testid="users-module">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-outfit font-semibold text-lg text-white">Usuarios y Roles</h2>
          <p className="text-xs text-slate-500 mt-1">Los administradores gestionan todo; los editores gestionan contenido pero no usuarios.</p>
        </div>
        <button onClick={() => openModal()} className={btnPrimary} data-testid="add-user-button">
          <Plus size={16} /> Nuevo Usuario
        </button>
      </div>

      <div className="rounded-2xl bg-slate-900/60 border border-white/5 overflow-hidden">
        {users.length === 0 ? (
          <EmptyState text="No hay usuarios" />
        ) : (
          <div className="divide-y divide-white/5">
            {users.map((user) => (
              <div key={user.id} className="p-4 flex items-center gap-4 hover:bg-white/5 transition-colors" data-testid={`user-row-${user.id}`}>
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${user.role === 'admin' ? 'bg-violet-600/30 text-violet-300' : 'bg-cyan-600/30 text-cyan-300'}`}>
                  {user.role === 'admin' ? <ShieldCheck size={17} /> : <PenLine size={17} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{user.name || user.email}</p>
                  <p className="text-xs text-slate-500 truncate">{user.email} · creado {user.created_at ? formatDate(user.created_at) : '—'}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${user.role === 'admin' ? 'bg-violet-500/20 text-violet-300' : 'bg-cyan-500/20 text-cyan-300'}`}>
                  {user.role === 'admin' ? 'Admin' : 'Editor'}
                </span>
                <button onClick={() => openModal(user)} className="p-1.5 text-slate-400 hover:text-violet-400" data-testid={`edit-user-${user.id}`}><Edit2 size={15} /></button>
                {user.email !== currentUser?.email && (
                  <button onClick={() => remove(user)} className="p-1.5 text-slate-400 hover:text-red-400" data-testid={`delete-user-${user.id}`}><Trash2 size={15} /></button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <Modal title={editing ? 'Editar Usuario' : 'Nuevo Usuario'} onClose={() => setShowModal(false)} testId="user-modal">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Nombre *">
              <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className={inputCls} required data-testid="user-name-input" />
            </Field>
            <Field label="Email *">
              <input type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} className={inputCls} required disabled={!!editing} data-testid="user-email-input" />
            </Field>
            <Field label={editing ? 'Nueva contraseña (dejar vacío para no cambiar)' : 'Contraseña * (mín. 8 caracteres)'}>
              <input type="password" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} className={inputCls} minLength={form.password ? 8 : undefined} required={!editing} data-testid="user-password-input" />
            </Field>
            <Field label="Rol">
              <select value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))} className={inputCls} data-testid="user-role-select">
                <option value="editor">Editor (gestiona contenido)</option>
                <option value="admin">Admin (acceso completo)</option>
              </select>
            </Field>
            <button type="submit" className={`${btnPrimary} w-full py-3`} data-testid="user-submit-button">
              <Save size={16} /> {editing ? 'Guardar Cambios' : 'Crear Usuario'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default UsersModule;
