import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { portalApi } from '@/context/ClientAuthContext';

import { BRAND_LOGO as LOGO } from '@/lib/brand';

export default function PaymentResultPage({ status }) {
  const [params] = useSearchParams();
  const sessionId = params.get('session_id');
  // states: checking | paid | pending | canceled | error
  const [state, setState] = useState(status === 'cancel' ? 'canceled' : 'checking');
  const [kind, setKind] = useState(null);

  const poll = useCallback(async (attempt) => {
    if (attempt > 8) {
      setState('pending');
      return;
    }
    try {
      const { data } = await portalApi.get(`/payments/status/${sessionId}`);
      setKind(data.type);
      if (data.payment_status === 'paid') {
        setState('paid');
        return;
      }
      setTimeout(() => poll(attempt + 1), 2000);
    } catch (e) {
      setState('error');
    }
  }, [sessionId]);

  useEffect(() => {
    if (status === 'cancel') return;
    if (!sessionId) {
      setState('error');
      return;
    }
    poll(0);
  }, [status, sessionId, poll]);

  const CONTENT = {
    checking: {
      icon: <Loader2 className="w-14 h-14 text-violet-400 animate-spin" />,
      title: 'Confirmando tu pago…',
      text: 'Estamos verificando la transacción con la pasarela de pago. Esto solo toma unos segundos.',
    },
    paid: {
      icon: <CheckCircle2 className="w-14 h-14 text-emerald-400" />,
      title: kind === 'subscription' ? '¡Suscripción activada!' : '¡Pago recibido!',
      text: kind === 'subscription'
        ? 'Tu plan de mantenimiento web mensual está activo. Te hemos enviado la confirmación por correo.'
        : 'Hemos recibido el anticipo de tu proyecto correctamente. Te hemos enviado la confirmación por correo.',
    },
    pending: {
      icon: <Loader2 className="w-14 h-14 text-amber-400" />,
      title: 'Pago en proceso',
      text: 'Tu pago se está procesando. Actualizaremos el estado de tu proyecto en cuanto se confirme.',
    },
    canceled: {
      icon: <XCircle className="w-14 h-14 text-slate-400" />,
      title: 'Pago cancelado',
      text: 'Has cancelado el proceso de pago. Puedes volver a intentarlo cuando quieras desde tu panel.',
    },
    error: {
      icon: <XCircle className="w-14 h-14 text-red-400" />,
      title: 'No pudimos verificar el pago',
      text: 'Ha ocurrido un problema al confirmar la transacción. Revisa tu panel o contáctanos.',
    },
  };

  const c = CONTENT[state];

  return (
    <div className="brand-view brand-workspace flex flex-col items-center justify-center px-5 py-16 relative">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10 text-center"
        data-testid="payment-result"
      >
        <Link to="/" className="brand-logo-support mx-auto mb-8 block" data-testid="payment-home-link">
          <img src={LOGO} alt="Destaca en Línea" className="brand-logo" width="156" height="62" data-testid="payment-brand-logo" />
        </Link>
        <div className="brand-auth-panel brand-surface border rounded-xl p-8">
          <div className="flex justify-center mb-6">{c.icon}</div>
          <h1 className="text-2xl font-bold text-white mb-3" data-testid="payment-result-title">{c.title}</h1>
          <p className="text-slate-400 text-sm leading-relaxed mb-8">{c.text}</p>
          <Button
            asChild
            className="brand-button w-full"
            data-testid="back-to-dashboard-button"
          >
            <Link to="/portal/dashboard" data-testid="payment-back-link"><ArrowLeft className="w-4 h-4 mr-2" /> Volver a mi panel</Link>
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
