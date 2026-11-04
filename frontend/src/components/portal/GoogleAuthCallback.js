import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useClientAuth, formatApiErrorDetail } from '@/context/ClientAuthContext';

// Handles the return from Emergent Google auth: {redirect}#session_id=...
export default function GoogleAuthCallback() {
  const location = useLocation();
  const navigate = useNavigate();
  const { googleSession } = useClientAuth();
  const processed = useRef(false);

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;
    const sessionId = new URLSearchParams(location.hash.slice(1)).get('session_id');
    const run = async () => {
      try {
        const data = await googleSession(sessionId);
        if (data.status === 'logged_in') {
          navigate('/portal/dashboard', { replace: true, state: { user: data.client } });
        } else {
          navigate('/portal/registro', { replace: true, state: { googleSignup: { token: data.signup_token, email: data.email, name: data.name } } });
        }
      } catch (err) {
        toast.error(formatApiErrorDetail(err.response?.data?.detail) || 'No se pudo iniciar sesión con Google');
        navigate('/portal/login', { replace: true });
      }
    };
    run();
  }, [location.hash, navigate, googleSession]);

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center" data-testid="google-auth-callback">
      <Loader2 className="w-6 h-6 text-violet-400 animate-spin" />
    </div>
  );
}
