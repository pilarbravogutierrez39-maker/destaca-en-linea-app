import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, FileText, MapPin, User, Mail, Lock, Loader2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useClientAuth, formatApiErrorDetail } from '@/context/ClientAuthContext';

const LOGO = 'https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/q28vbdrh_logo_blanco_2000x800.png';

const Field = ({ label, icon: Icon, testid, children }) => (
  <div>
    <Label className="text-slate-300 mb-2 block text-sm">{label}</Label>
    <div className="relative">
      {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />}
      {children}
    </div>
  </div>
);

const inputCls = 'pl-10 bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500';

export default function ClientRegisterPage() {
  const { register } = useClientAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    razon_social: '', tax_id: '', street: '', city: '', postal_code: '', country: 'España',
    contact_name: '', email: '', password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({
        razon_social: form.razon_social,
        tax_id: form.tax_id,
        address: { street: form.street, city: form.city, postal_code: form.postal_code, country: form.country },
        contact_name: form.contact_name,
        email: form.email,
        password: form.password,
      });
      navigate('/portal/dashboard');
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center px-6 py-14 relative overflow-hidden">
      <div className="absolute top-0 left-1/3 w-[30rem] h-[30rem] bg-violet-600/15 rounded-full blur-[130px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl relative z-10"
      >
        <Link to="/" className="flex justify-center mb-8">
          <img src={LOGO} alt="Destaca en Línea" className="h-16 w-auto" />
        </Link>

        <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-5 h-5 text-violet-400" />
            <h1 className="text-2xl font-bold text-white" data-testid="register-title">Registro de Empresa</h1>
          </div>
          <p className="text-slate-400 text-sm mb-8">
            Para operar en modo B2B necesitamos los datos fiscales de tu empresa antes de acceder a los pagos.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6" data-testid="register-form">
            <div>
              <p className="text-xs uppercase tracking-wider text-violet-400 font-semibold mb-3">Datos de la empresa</p>
              <div className="grid md:grid-cols-2 gap-4">
                <Field label="Razón Social" icon={Building2}>
                  <Input required value={form.razon_social} onChange={set('razon_social')} placeholder="Nombre legal de la empresa" className={inputCls} data-testid="reg-razon-social" />
                </Field>
                <Field label="NIF / CIF / EIN" icon={FileText}>
                  <Input required value={form.tax_id} onChange={set('tax_id')} placeholder="Nº de identificación fiscal" className={inputCls} data-testid="reg-tax-id" />
                </Field>
              </div>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wider text-violet-400 font-semibold mb-3">Dirección fiscal</p>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Field label="Calle y número" icon={MapPin}>
                    <Input required value={form.street} onChange={set('street')} placeholder="C. de Boston 4, Bajo 4" className={inputCls} data-testid="reg-street" />
                  </Field>
                </div>
                <Field label="Ciudad">
                  <Input required value={form.city} onChange={set('city')} placeholder="Madrid" className="bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500" data-testid="reg-city" />
                </Field>
                <Field label="Código Postal">
                  <Input required value={form.postal_code} onChange={set('postal_code')} placeholder="28028" className="bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500" data-testid="reg-postal" />
                </Field>
                <div className="md:col-span-2">
                  <Field label="País">
                    <Input required value={form.country} onChange={set('country')} placeholder="España" className="bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500" data-testid="reg-country" />
                  </Field>
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wider text-violet-400 font-semibold mb-3">Persona de contacto y acceso</p>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Field label="Nombre y apellidos" icon={User}>
                    <Input required value={form.contact_name} onChange={set('contact_name')} placeholder="Nombre del responsable" className={inputCls} data-testid="reg-contact-name" />
                  </Field>
                </div>
                <Field label="Correo corporativo" icon={Mail}>
                  <Input required type="email" value={form.email} onChange={set('email')} placeholder="empresa@dominio.com" className={inputCls} data-testid="reg-email" />
                </Field>
                <Field label="Contraseña" icon={Lock}>
                  <Input required type="password" minLength={6} value={form.password} onChange={set('password')} placeholder="Mínimo 6 caracteres" className={inputCls} data-testid="reg-password" />
                </Field>
              </div>
            </div>

            {error && (
              <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2" data-testid="register-error">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white font-semibold rounded-full py-6"
              data-testid="register-submit-button"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Crear cuenta de empresa'}
            </Button>
          </form>

          <p className="text-slate-400 text-sm text-center mt-6">
            ¿Ya tienes cuenta?{' '}
            <Link to="/portal/login" className="text-violet-400 hover:text-violet-300 font-medium" data-testid="go-to-login-link">
              Inicia sesión
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
