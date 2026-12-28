import { createRoot } from 'react-dom/client';
import { lazy, Suspense, useEffect, useState } from 'react';

const PublicApp = lazy(() => import('./App.jsx'));
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));

function Root() {
  const [admin, setAdmin] = useState(() => location.hash.startsWith('#admin'));
  useEffect(() => {
    const route = () => setAdmin(location.hash.startsWith('#admin'));
    window.addEventListener('hashchange', route);
    return () => window.removeEventListener('hashchange', route);
  }, []);
  return <Suspense fallback={<p style={{ padding: 32 }} role="status">Loading Merriment…</p>}>
    {admin ? <AdminApp /> : <PublicApp />}
  </Suspense>;
}

createRoot(document.getElementById('root')).render(<Root />);
