import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useClientAuth, formatApiErrorDetail } from '@/context/ClientAuthContext';
import { GoogleSignInButton, OrDivider } from '@/components/portal/GoogleSignInButton';

import { BRAND_LOGO as LOGO } from '@/lib/brand';

export default function ClientLoginPage() {
  const { login } = useClientAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/portal/dashboard');
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="brand-view brand-workspace flex flex-col items-center justify-center px-5 py-16 relative" data-testid="client-login-page">

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <Link to="/" className="brand-logo-support mx-auto mb-8 block" data-testid="login-home-link">
          <img src={LOGO} alt="Destaca en Línea" className="brand-logo" width="156" height="62" data-testid="login-brand-logo" />
        </Link>

        <div className="brand-auth-panel brand-surface border rounded-xl p-5 sm:p-8">
          <h1 className="text-2xl font-bold text-white mb-1" data-testid="login-title">
            Área de Clientes
          </h1>
          <p className="text-slate-400 text-sm mb-8">
            Accede a tu panel para gestionar tus proyectos y pagos.
          </p>

          <GoogleSignInButton />
          <OrDivider />

          <form onSubmit={handleSubmit} className="space-y-5" data-testid="login-form">
            <div>
              <Label htmlFor="email" className="text-slate-300 mb-2 block">Correo corporativo</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="empresa@dominio.com"
                  className="pl-10 bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500"
                  data-testid="login-email-input"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="password" className="text-slate-300 mb-2 block">Contraseña</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pl-10 bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500"
                  data-testid="login-password-input"
                />
              </div>
            </div>

            {error && (
              <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2" data-testid="login-error">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="brand-button w-full"
              data-testid="login-submit-button"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (<>Iniciar sesión</>)}
            </Button>
          </form>

          <p className="text-slate-500 text-xs text-center mt-4">¿Te registraste con Google? Usa «Continuar con Google».</p>

          <p className="text-slate-400 text-sm text-center mt-4">
            ¿Aún no tienes cuenta?{' '}
            <Link to="/portal/registro" className="text-violet-400 hover:text-violet-300 font-medium" data-testid="go-to-register-link">
              Regístrate aquí
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
