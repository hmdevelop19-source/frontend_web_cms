import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { moduleForPath } from '../lib/modules';
import api from '../lib/api';
import PageLoader from './ui/PageLoader';

const ProtectedRoute = () => {
  const { isAuthenticated, setPermissions, setUser, canAccess } = useAuthStore();
  const { pathname } = useLocation();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;

    // Peran ikut dimuat ulang karena bisa diubah super admin setelah pengguna login
    Promise.all([api.get('/user'), api.get('/permissions')])
      .then(([userRes, permissionRes]) => {
        if (cancelled) return;
        setUser(userRes.data);
        setPermissions(permissionRes.data.matrix);
      })
      .catch((error) => console.error('Failed to fetch permissions:', error))
      .finally(() => {
        if (!cancelled) setIsReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, setPermissions, setUser]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isReady) return <PageLoader statusText="Memuat hak akses..." />;

  const module = moduleForPath(pathname);
  if (module && !canAccess(module.id)) {
    return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
