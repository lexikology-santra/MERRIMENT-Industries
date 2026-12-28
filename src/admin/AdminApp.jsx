import { useCallback, useEffect, useRef, useState } from 'react';
import { adminService, persistenceLabel } from './service.js';
import { AdminContext, Badge, Button, Icon, Modal } from './ui.jsx';
import { Overview, Enquiries, EnquiryDetail } from './Enquiries.jsx';
import { Products, ProductEditor, Offers } from './Products.jsx';
import { Website, ContentEditor, Media, Settings } from './Content.jsx';
import './admin.css';

const nav = [['', 'Overview', 'grid'], ['enquiries', 'Enquiries', 'inbox'], ['products', 'Products & Offers', 'leaf'], ['website', 'Website', 'page'], ['media', 'Documents & Images', 'image'], ['settings', 'Settings', 'settings']];
function readRoute() {
  const raw = location.hash.replace(/^#admin\/?/, ''), [path, query = ''] = raw.split('?');
  const [page = '', id = ''] = path.split('/');
  return { page, id: decodeURIComponent(id), filter: new URLSearchParams(query).get('view') || '' };
}

export default function AdminApp() {
  const [route, setRoute] = useState(readRoute);
  const [db, setDb] = useState(null), [error, setError] = useState('');
  const [views, setViews] = useState({}), [toast, setToast] = useState(''), [busy, setBusy] = useState(false);
  const [drawer, setDrawer] = useState(false), [reset, setReset] = useState(false);
  const timer = useRef(null), heading = useRef(null);
  const refresh = useCallback(async () => { try { setDb(await adminService.snapshot()); setError(''); } catch (e) { setError(e.message); } }, []);
  useEffect(() => { refresh(); return () => clearTimeout(timer.current); }, [refresh]);
  useEffect(() => {
    const change = () => { setRoute(readRoute()); setDrawer(false); };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  useEffect(() => { document.title = `${nav.find(n => n[0] === route.page)?.[1] || 'Admin'} · Merriment demo`; heading.current?.focus(); }, [route.page, route.id]);
  const notify = useCallback(message => { clearTimeout(timer.current); setToast(message); timer.current = setTimeout(() => setToast(''), 6500); }, []);
  const act = async (operation, message) => {
    setBusy(true);
    try { const result = await operation(); await refresh(); if (message) notify(message); return result; }
    catch (e) { notify(e.message); throw e; }
    finally { setBusy(false); }
  };
  const navigation = <><div className="ad-brand"><span className="ad-brand-mark"><Icon name="leaf" size={27} /></span><div>Merriment<small>INDUSTRIES</small></div></div><div className="ad-nav-label">YOUR WORKSPACE</div><nav aria-label="Admin navigation">{nav.map(([path, label, icon]) => <a key={path} href={`#admin/${path}`} aria-current={route.page === path || path === 'products' && route.page === 'offers' ? 'page' : undefined}><Icon name={icon} /><span>{label}</span>{path === 'enquiries' && db && <span className="ad-nav-count">{db.enquiries.filter(e => e.status === 'New').length}</span>}</a>)}</nav><div className="ad-sidebar-foot"><div className="ad-sidebar-note"><span className="ad-little-dot" />Frontend preview<p>Fictional records.<br />No live business data.</p></div><a href="#home"><Icon name="arrow" size={18} /> View public website</a><div className="ad-owner"><span>DO</span><div>Demo owner<small>Illustrative access only</small></div></div></div></>;
  let screen;
  if (route.page === '') screen = <Overview />;
  else if (route.page === 'enquiries') screen = route.id ? <EnquiryDetail id={route.id} /> : <Enquiries filter={route.filter} />;
  else if (route.page === 'products') screen = route.id ? <ProductEditor id={route.id} /> : <Products filter={route.filter} />;
  else if (route.page === 'offers') screen = <Offers filter={route.filter} />;
  else if (route.page === 'website') screen = route.id ? <ContentEditor id={route.id} /> : <Website filter={route.filter} />;
  else if (route.page === 'media') screen = <Media filter={route.filter} />;
  else if (route.page === 'settings') screen = <Settings />;
  else screen = <div className="ad-empty"><h1>Page not found</h1><a href="#admin/">Return to Overview</a></div>;
  return <AdminContext.Provider value={{ db, service: adminService, act, refresh, notify, busy, views, setViews }}><div className="adm"><a className="skip" href="#ad-main" onClick={e => { e.preventDefault(); heading.current?.focus(); }}>Skip to workspace</a><aside className="ad-sidebar">{navigation}</aside><div className="ad-workspace"><div className="ad-topbar"><div className="ad-actions"><Button className="ad-mobile-menu" icon="menu" onClick={() => setDrawer(true)} aria-label="Open navigation" aria-expanded={drawer} /><span className="ad-breadcrumb">Workspace <span>/</span> {nav.find(n => n[0] === route.page)?.[1] || (route.page === 'offers' ? 'Offers' : 'Overview')}</span></div><div className="ad-top-actions"><span className="ad-demo-chip">DEMO WORKSPACE</span><a href="#home">View website ↗</a><span className="ad-avatar">DO</span></div></div><div className="ad-demo-bar"><span><strong>Frontend demo</strong> · Fictional data. Publishing and settings affect this browser only. No authentication.</span><button type="button" onClick={() => setReset(true)}>Reset demo data</button></div><main className="ad-main" id="ad-main" tabIndex={-1} ref={heading}>{error ? <div className="ad-error" role="alert"><h1>We couldn’t load your workspace</h1><p>{error}</p><div className="ad-actions"><Button onClick={refresh}>Try again</Button><Button onClick={() => setReset(true)}>Reset demo data</Button></div></div> : !db ? <div className="ad-loading" role="status">Loading your demo workspace…</div> : <div key={`${route.page}/${route.id}`}>{screen}</div>}</main><footer className="ad-footer"><span>Merriment Industries · Admin preview</span><span>{persistenceLabel}</span></footer></div>{drawer && <Modal title="Workspace navigation" onClose={() => setDrawer(false)}><div className="ad-drawer-nav">{navigation}</div></Modal>}{reset && <Modal title="Reset the demo workspace?" onClose={() => setReset(false)}><p>This replaces all saved demo edits, notes and publishing history with the original fictional records. The public website is unaffected.</p><div className="ad-modal-actions"><Button onClick={() => setReset(false)}>Keep my changes</Button><Button variant="primary" disabled={busy} onClick={async () => { try { await act(() => adminService.reset(), 'Demo data restored.'); setViews({}); setReset(false); } catch { /* Toast explains failure. */ } }}>Reset demo data</Button></div></Modal>}<div className="ad-toast" role="status" aria-live="polite" aria-atomic="true">{toast && <><Icon name="inbox" size={18} /><span>{toast}</span><button type="button" onClick={() => setToast('')} aria-label="Dismiss message">×</button></>}</div></div></AdminContext.Provider>;
}
