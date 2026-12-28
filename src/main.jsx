import { createRoot } from 'react-dom/client';
import { lazy, Suspense, useEffect, useState } from 'react';

const PublicApp = lazy(() => import('./App.jsx'));
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));
const TruckLab = lazy(() => import('./home/TruckLab.jsx'));
const ShowcaseClassic = lazy(() => import('./home/ShowcaseClassic.jsx'));
const view = () => (location.hash.startsWith('#admin') ? 'admin' : location.hash.startsWith('#truck') ? 'truck' : location.hash === '#showcase-classic' ? 'classic' : 'site');

function Root() {
  const [page, setPage] = useState(view);
  useEffect(() => {
    const route = () => setPage(view());
    window.addEventListener('hashchange', route);
    return () => window.removeEventListener('hashchange', route);
  }, []);
  return <Suspense fallback={<div className="boot" role="status" aria-label="Loading" />}>
    {page === 'admin' ? <AdminApp /> : page === 'truck' ? <TruckLab /> : page === 'classic' ? <main><a href="#products" style={{ display: 'block', padding: '12px 24px' }}>Back to the products page</a><ShowcaseClassic /></main> : <PublicApp />}
  </Suspense>;
}

createRoot(document.getElementById('root')).render(<Root />);
