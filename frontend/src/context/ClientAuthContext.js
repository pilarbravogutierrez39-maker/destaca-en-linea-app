import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api/portal`;
const TOKEN_KEY = 'portalToken';

const ClientAuthContext = createContext(null);

export const useClientAuth = () => useContext(ClientAuthContext);

export function formatApiErrorDetail(detail) {
  if (detail == null) return 'Ha ocurrido un error. Inténtalo de nuevo.';
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail))
    return detail
      .map((e) => (e && typeof e.msg === 'string' ? e.msg : JSON.stringify(e)))
      .filter(Boolean)
      .join(' ');
  if (detail && typeof detail.msg === 'string') return detail.msg;
  return String(detail);
}

export const getPortalToken = () => localStorage.getItem(TOKEN_KEY);

export const portalApi = axios.create({ baseURL: API });
portalApi.interceptors.request.use((config) => {
  const token = getPortalToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const ClientAuthProvider = ({ children }) => {
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    // Returning from Google auth: GoogleAuthCallback exchanges the session_id first.
    if (window.location.hash?.includes('session_id=')) {
      setLoading(false);
      return;
    }
    const token = getPortalToken();
    if (!token) {
      setClient(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await portalApi.get('/me');
      setClient(data);
    } catch (e) {
      localStorage.removeItem(TOKEN_KEY);
      setClient(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const login = async (email, password) => {
    const { data } = await portalApi.post('/login', { email, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    setClient(data.client);
    return data.client;
  };

  const register = async (payload) => {
    const { data } = await portalApi.post('/register', payload);
    localStorage.setItem(TOKEN_KEY, data.token);
    setClient(data.client);
    return data.client;
  };

  const registerIndividual = async (payload) => {
    const { data } = await portalApi.post('/register/individual', payload);
    localStorage.setItem(TOKEN_KEY, data.token);
    setClient(data.client);
    return data.client;
  };

  const googleSession = useCallback(async (sessionId) => {
    const { data } = await portalApi.post('/google/session', { session_id: sessionId });
    if (data.status === 'logged_in') {
      localStorage.setItem(TOKEN_KEY, data.token);
      setClient(data.client);
    }
    return data;
  }, []);

  const googleComplete = async (payload) => {
    const { data } = await portalApi.post('/google/complete', payload);
    localStorage.setItem(TOKEN_KEY, data.token);
    setClient(data.client);
    return data.client;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setClient(null);
  };

  const refresh = async () => {
    try {
      const { data } = await portalApi.get('/me');
      setClient(data);
    } catch (e) {
      if ([401, 403].includes(e.response?.status)) logout();
    }
  };

  return (
    <ClientAuthContext.Provider value={{ client, loading, login, register, registerIndividual, googleSession, googleComplete, refresh, logout }}>
      {children}
    </ClientAuthContext.Provider>
  );
};
