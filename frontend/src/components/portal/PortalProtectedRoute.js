import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useClientAuth } from '@/context/ClientAuthContext';

export default function PortalProtectedRoute({ children }) {
  const { client, loading } = useClientAuth();

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-slate-950"
        data-testid="portal-loading"
      >
        <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
      </div>
    );
  }

  if (!client) {
    return <Navigate to="/portal/login" replace />;
  }

  return children;
}
