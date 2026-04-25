import {Navigate, useLocation, type ReactNode} from 'react-router-dom';
import {useAuth} from './AuthContext';

export default function RequireAuth({children}: {children: ReactNode}) {
  const {user, loading} = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground text-sm">Loading…</div>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace state={{from: location.pathname + location.search}} />;
  }
  return <>{children}</>;
}
