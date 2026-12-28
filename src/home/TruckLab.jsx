import { lazy, Suspense, useEffect, useState } from 'react';
import Journey from './Journey.jsx';
import LoadUp from './LoadUp.jsx';
import Reveal from './Reveal.jsx';
import Showcase from './ShowcaseClassic.jsx';
import Harvest from './Harvest.jsx';
const Drive3D = lazy(() => import('./Drive3D.jsx'));

const OPTIONS = { f: ['CGI harvest', Harvest], d: ['Live 3D truck', Drive3D], e: ['Produce showcase', Showcase], a: ['A. Route', Journey], b: ['B. Flat load', LoadUp], c: ['C. Reveal', Reveal] };
const current = () => (OPTIONS[location.hash.split('-')[1]] ? location.hash.split('-')[1] : 'f');

// Comparison page for choosing the animation style: #truck-a to #truck-e.
export default function TruckLab() {
  const [key, setKey] = useState(current);
  useEffect(() => {
    const route = () => { setKey(current()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', route);
    return () => window.removeEventListener('hashchange', route);
  }, []);
  const Variant = OPTIONS[key][1];

  return (
    <>
      <nav aria-label="Animation options" style={{ position: 'fixed', zIndex: 60, top: 10, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 4, padding: 4, background: '#0E2415', borderRadius: 99, whiteSpace: 'nowrap', overflowX: 'auto', maxWidth: '96vw', fontSize: 13 }}>
        {Object.entries(OPTIONS).map(([k, [label]]) => (
          <a key={k} href={`#truck-${k}`} aria-current={k === key ? 'page' : undefined} style={{ padding: '6px 12px', borderRadius: 99, textDecoration: 'none', color: k === key ? '#0E2415' : '#fff', background: k === key ? '#7BBF00' : 'none' }}>{label}</a>
        ))}
        <a href="#home" style={{ padding: '6px 10px', color: '#fff' }}>Site</a>
      </nav>
      <div style={{ height: 60 }} />
      <Suspense fallback={<p style={{ textAlign: 'center' }} role="status">Loading 3D scene…</p>}><Variant key={key} /></Suspense>
      <p style={{ textAlign: 'center', padding: '80px 16px' }}>End of this sample.</p>
    </>
  );
}
