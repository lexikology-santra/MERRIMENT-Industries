import { createRoot } from 'react-dom/client';
import { lazy, Suspense, useEffect, useState } from 'react';

const PublicApp = lazy(() => import('./App.jsx'));
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));
const TruckLab = lazy(() => import('./home/TruckLab.jsx'));
const view = () => (location.hash.startsWith('#admin') ? 'admin' : location.hash.startsWith('#truck') ? 'truck' : 'site');

function Root() {
  const [page, setPage] = useState(view);
  useEffect(() => {
    const route = () => setPage(view());
    window.addEventListener('hashchange', route);
    return () => window.removeEventListener('hashchange', route);
  }, []);
  return <Suspense fallback={<p style={{ padding: 32 }} role="status">Loading Merriment…</p>}>
    {page === 'admin' ? <AdminApp /> : page === 'truck' ? <TruckLab /> : <PublicApp />}
  </Suspense>;
}

createRoot(document.getElementById('root')).render(<Root />);
