import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { isPrerender } from '@/lib/seo';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const PageTracker = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.pathname.startsWith('/admin') || isPrerender()) return;
    let sid = localStorage.getItem('visitor_id');
    if (!sid) {
      sid = (window.crypto?.randomUUID?.() || `v-${Date.now()}-${Math.random().toString(36).slice(2)}`);
      localStorage.setItem('visitor_id', sid);
    }
    fetch(`${API_URL}/api/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path: location.pathname,
        session_id: sid,
        referrer: document.referrer || '',
        lang: navigator.language || '',
      }),
    }).catch(() => {});
  }, [location.pathname]);

  return null;
};

export default PageTracker;
