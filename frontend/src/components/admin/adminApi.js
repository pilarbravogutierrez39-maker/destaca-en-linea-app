export const API_URL = process.env.REACT_APP_BACKEND_URL;

export const getToken = () => localStorage.getItem('adminToken');

export const authHeaders = () => ({ Authorization: `Bearer ${getToken()}` });

export async function api(path, { method = 'GET', body, isForm = false } = {}) {
  const headers = { ...authHeaders() };
  if (!isForm && body) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(typeof err.detail === 'string' ? err.detail : 'Error en la operación');
  }
  return res.json();
}

export const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export const resolveImg = (url) => (url && url.startsWith('/') ? `${API_URL}${url}` : url);

export async function downloadFile(path, filename) {
  const res = await fetch(`${API_URL}${path}`, { headers: authHeaders() });
  if (!res.ok) throw new Error('No se pudo descargar el archivo');
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const LEAD_STATUSES = [
  { value: 'nuevo', label: 'Nuevo', cls: 'bg-violet-500/20 text-violet-300' },
  { value: 'en_proceso', label: 'En proceso', cls: 'bg-amber-500/20 text-amber-300' },
  { value: 'contactado', label: 'Contactado', cls: 'bg-cyan-500/20 text-cyan-300' },
  { value: 'cerrado', label: 'Cerrado', cls: 'bg-emerald-500/20 text-emerald-300' },
];
