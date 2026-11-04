import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, FileText, MapPin, User, Mail, Lock, Loader2, ShieldCheck, Phone, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useClientAuth, formatApiErrorDetail } from '@/context/ClientAuthContext';
import { GoogleSignInButton, OrDivider } from '@/components/portal/GoogleSignInButton';

const LOGO = 'https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/q28vbdrh_logo_blanco_2000x800.png';

export default function ClientRegisterPage() {
  const { register, registerIndividual, googleComplete } = useClientAuth();
  const navigate = useNavigate();
  const google = useLocation().state?.googleSignup;
  const [accountType, setAccountType] = useState('business');
  const [form, setForm] = useState({
    razon_social: '', tax_id: '', street: '', city: '', postal_code: '', country: 'España',
    contact_name: google?.name || '', full_name: google?.name || '', phone: '', email: '', password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const completeGoogle = () => googleComplete({
    signup_token: google.token,
    account_type: accountType,
    full_name: accountType === 'business' ? form.contact_name : form.full_name,
    phone: form.phone,
    ...(accountType === 'business' && {
      razon_social: form.razon_social,
      tax_id: form.tax_id,
      address: { street: form.street, city: form.city, postal_code: form.postal_code, country: form.country },
    }),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (google) {
        await completeGoogle();
      } else if (accountType === 'business') {
        await register({
          razon_social: form.razon_social,
          tax_id: form.tax_id,
          address: { street: form.street, city: form.city, postal_code: form.postal_code, country: form.country },
          contact_name: form.contact_name,
          email: form.email,
          password: form.password,
        });
      } else {
        await registerIndividual({
          full_name: form.full_name,
          email: form.email,
          password: form.password,
          phone: form.phone,
        });
      }
      navigate('/portal/dashboard');
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  const isBiz = accountType === 'business';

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

        <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-5 sm:p-8 shadow-2xl">
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-5 h-5 text-violet-400" />
            <h1 className="text-2xl font-bold text-white" data-testid="register-title">{google ? 'Completa tu registro' : 'Crear cuenta'}</h1>
          </div>
          {google ? (
            <p className="text-slate-400 text-sm mb-6" data-testid="google-signup-note">
              Has entrado con Google como <strong className="text-white break-all">{google.email}</strong>. Elige el tipo de cuenta y completa tus datos.
            </p>
          ) : (
            <>
              <p className="text-slate-400 text-sm mb-6">Elige el tipo de cuenta que quieres crear.</p>
              <GoogleSignInButton label="Registrarme con Google" testId="google-signup-button" />
              <OrDivider />
            </>
          )}

          {/* Account type selector */}
          <div className="grid grid-cols-2 gap-3 mb-8">
            <button
              type="button"
              onClick={() => setAccountType('business')}
              className={`rounded-2xl border p-4 text-left transition-colors ${isBiz ? 'border-violet-500 bg-violet-500/15' : 'border-white/10 bg-slate-800/40 hover:border-white/20'}`}
              data-testid="account-type-business"
            >
              <Building2 className={`w-5 h-5 mb-2 ${isBiz ? 'text-violet-300' : 'text-slate-400'}`} />
              <p className="text-white font-semibold text-sm">Empresa</p>
              <p className="text-slate-400 text-xs mt-0.5">Proyectos web, anticipos y facturación fiscal.</p>
            </button>
            <button
              type="button"
              onClick={() => setAccountType('individual')}
              className={`rounded-2xl border p-4 text-left transition-colors ${!isBiz ? 'border-violet-500 bg-violet-500/15' : 'border-white/10 bg-slate-800/40 hover:border-white/20'}`}
              data-testid="account-type-individual"
            >
              <UserRound className={`w-5 h-5 mb-2 ${!isBiz ? 'text-violet-300' : 'text-slate-400'}`} />
              <p className="text-white font-semibold text-sm">Particular</p>
              <p className="text-slate-400 text-xs mt-0.5">Solo Mantenimiento y Soporte Web Mensual.</p>
            </button>
          </div>

          {!isBiz && (
            <div className="mb-6 rounded-xl bg-sky-500/10 border border-sky-500/20 p-4 text-sky-200 text-xs leading-relaxed" data-testid="individual-note">
              Como particular podrás contratar nuestro <strong>Mantenimiento y Soporte Web Mensual</strong>: soporte manual gestionado por nuestro equipo (solución de bugs, actualizaciones, posicionamiento SEO y ajustes). Se te emite un recibo por correo.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6" data-testid="register-form">
            {isBiz ? (
              <>
                <div>
                  <p className="text-xs uppercase tracking-wider text-violet-400 font-semibold mb-3">Datos de la empresa</p>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-slate-300 mb-2 block text-sm">Razón Social</Label>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <Input required value={form.razon_social} onChange={(e) => setForm((f) => ({ ...f, razon_social: e.target.value }))} placeholder="Nombre legal de la empresa" className="pl-10 bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500" data-testid="reg-razon-social" />
                      </div>
                    </div>
                    <div>
                      <Label className="text-slate-300 mb-2 block text-sm">NIF / CIF / EIN</Label>
                      <div className="relative">
                        <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <Input required value={form.tax_id} onChange={(e) => setForm((f) => ({ ...f, tax_id: e.target.value }))} placeholder="Nº de identificación fiscal" className="pl-10 bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500" data-testid="reg-tax-id" />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wider text-violet-400 font-semibold mb-3">Dirección fiscal</p>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Label className="text-slate-300 mb-2 block text-sm">Calle y número</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <Input required value={form.street} onChange={(e) => setForm((f) => ({ ...f, street: e.target.value }))} placeholder="C. de Boston 4, Bajo 4" className="pl-10 bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500" data-testid="reg-street" />
                      </div>
                    </div>
                    <div>
                      <Label className="text-slate-300 mb-2 block text-sm">Ciudad</Label>
                      <Input required value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} placeholder="Madrid" className="bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500" data-testid="reg-city" />
                    </div>
                    <div>
                      <Label className="text-slate-300 mb-2 block text-sm">Código Postal</Label>
                      <Input required value={form.postal_code} onChange={(e) => setForm((f) => ({ ...f, postal_code: e.target.value }))} placeholder="28028" className="bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500" data-testid="reg-postal" />
                    </div>
                    <div className="md:col-span-2">
                      <Label className="text-slate-300 mb-2 block text-sm">País</Label>
                      <Input required value={form.country} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))} placeholder="España" className="bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500" data-testid="reg-country" />
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wider text-violet-400 font-semibold mb-3">{google ? 'Persona de contacto' : 'Persona de contacto y acceso'}</p>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Label className="text-slate-300 mb-2 block text-sm">Nombre y apellidos</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <Input required value={form.contact_name} onChange={(e) => setForm((f) => ({ ...f, contact_name: e.target.value }))} placeholder="Nombre del responsable" className="pl-10 bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500" data-testid="reg-contact-name" />
                      </div>
                    </div>
                    {!google && (<>
                    <div>
                      <Label className="text-slate-300 mb-2 block text-sm">Correo corporativo</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <Input required type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="empresa@dominio.com" className="pl-10 bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500" data-testid="reg-email" />
                      </div>
                    </div>
                    <div>
                      <Label className="text-slate-300 mb-2 block text-sm">Contraseña</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <Input required type="password" minLength={6} value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} placeholder="Mínimo 6 caracteres" className="pl-10 bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500" data-testid="reg-password" />
                      </div>
                    </div>
                    </>)}
                  </div>
                </div>
              </>
            ) : (
              <div>
                <p className="text-xs uppercase tracking-wider text-violet-400 font-semibold mb-3">Tus datos</p>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Label className="text-slate-300 mb-2 block text-sm">Nombre completo</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <Input required value={form.full_name} onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))} placeholder="Tu nombre y apellidos" className="pl-10 bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500" data-testid="ind-full-name" />
                    </div>
                  </div>
                  {!google && (
                  <div>
                    <Label className="text-slate-300 mb-2 block text-sm">Correo electrónico</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <Input required type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="tucorreo@dominio.com" className="pl-10 bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500" data-testid="ind-email" />
                    </div>
                  </div>
                  )}
                  <div className={google ? 'md:col-span-2' : ''}>
                    <Label className="text-slate-300 mb-2 block text-sm">Teléfono (opcional)</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <Input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="600 000 000" className="pl-10 bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500" data-testid="ind-phone" />
                    </div>
                  </div>
                  {!google && (
                  <div className="md:col-span-2">
                    <Label className="text-slate-300 mb-2 block text-sm">Contraseña</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <Input required type="password" minLength={6} value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} placeholder="Mínimo 6 caracteres" className="pl-10 bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500" data-testid="ind-password" />
                    </div>
                  </div>
                  )}
                </div>
              </div>
            )}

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
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (google ? 'Finalizar registro' : isBiz ? 'Crear cuenta de empresa' : 'Crear cuenta')}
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
