import { useEffect, useMemo, useState } from 'react';
import { bindPage, getEnquiryCount, handleNewsletterSubmit, initializeLegacyBehaviors, renderPage, showToast } from '../assets/js/app.js';
import { htmlToReact } from './htmlToReact.js';
import Home from './home/Home.jsx';
import Company from './home/Company.jsx';
import Showcase from './home/Showcase.jsx';

const NAV_ITEMS = [
  ['products', 'Products'],
  ['quality', 'Quality'],
  ['logistics', 'Logistics'],
  ['about', 'Our company'],
  ['insights', 'Insights'],
  ['contact', 'Contact'],
];

const MOBILE_ITEMS = [...NAV_ITEMS, ['careers', 'Careers']];

// No market-data feed is connected yet, so the dialog says so and takes the visitor to a quote.
const RATE_ITEMS = ['Alphonso mango', 'Bhagwa pomegranate', 'Red onion', 'Cavendish banana', 'Thompson grapes', 'Basmati rice', 'Turmeric', 'Green cardamom'];

function LiveRates() {
  return (
    <>
      <button type="button" className="live-btn" aria-label="Live rates" onClick={() => document.getElementById('rates').showModal()}><i aria-hidden="true" /><span>Live rates</span></button>
      <dialog className="rates" id="rates" aria-labelledby="ratesTitle" onClick={(event) => { if (event.target === event.currentTarget || event.target.closest('a')) event.currentTarget.close(); }}>
        <h2 id="ratesTitle">Live rates</h2>
        <p>The live market feed is not connected yet. Ask us for today's rate.</p>
        <table><tbody>{RATE_ITEMS.map((n) => <tr key={n}><td>{n}</td><td>On request</td></tr>)}</tbody></table>
        <a className="btn btn-primary" href="#contact">Request today's rate</a>
      </dialog>
    </>
  );
}

function parseRoute(hash) {
  const raw = decodeURIComponent(hash.replace(/^#/, '')) || 'home';
  if (raw.startsWith('product-')) return { name: 'product', sub: raw.slice(8) };
  const separator = raw.indexOf('-');
  return separator < 0
    ? { name: raw, sub: '' }
    : { name: raw.slice(0, separator), sub: raw.slice(separator + 1) };
}

function routeIsActive(route, name) {
  if (route.name === 'product') return name === 'products';
  if (route.name === 'careers') return name === 'about' || name === 'careers';
  return route.name === name;
}

function BrandMark() {
  return (
    <a className="brand" href="#home" aria-label="Merriment Industries, home">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <rect width="40" height="40" rx="6" fill="var(--primary)" />
        <path d="M20 32V13" stroke="var(--on-primary)" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M20 18c-4.2 0-7.2-3-7.2-8 4.2 0 7.2 3 7.2 8z" fill="var(--accent)" />
        <path d="M20 23c4.2 0 7.2-3 7.2-8-4.2 0-7.2 3-7.2 8z" fill="var(--on-primary)" />
        <path d="M11 32h18" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="brand-name">Merriment<small>Industries</small></span>
    </a>
  );
}

function Header({ route, basketCount, menuOpen, setMenuOpen }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="util">
        <div className="wrap">
          <span className="util-item"><span className="live-dot" aria-hidden="true" /><span id="deskStatus">Trade desk</span></span>
          <span className="util-item util-hide">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 4h16v16H4z" opacity="0" /><path d="M3 6l9 7 9-7M3 6h18v12H3z" /></svg>
            <span>MerrimentIndustries@gmail.com</span>
          </span>
          <span className="util-item util-hide">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2" /></svg>
            <span>+91 90213 44969</span>
          </span>
          <div className="util-right">
            <a href="#contact-catalogue">Request catalogue</a>
            <a href="#careers" className="util-hide">Careers</a>
            <a href="#admin" className="util-admin">Admin view</a>
          </div>
        </div>
      </div>
      <header className="hdr">
        <div className="wrap">
          <BrandMark />
          <nav className="nav" aria-label="Main">
            {NAV_ITEMS.map(([name, label]) => <a key={name} href={`#${name}`} data-route={name} aria-current={routeIsActive(route, name) ? 'page' : undefined}>{label}</a>)}
          </nav>
          <div className="hdr-actions">
            <a className="basket" href="#contact" aria-label={`Enquiry list, ${basketCount} product${basketCount === 1 ? '' : 's'}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 4h6l1 2h3v15H5V6h3z" /><path d="M9 11h6M9 15h4" /></svg>
              <span className="basket-count" id="basketCount" hidden={basketCount === 0}>{basketCount}</span>
            </a>
            <LiveRates />
            <a className="btn btn-primary" href="#contact">Request a quote</a>
            <button className="menu-btn" id="menuBtn" type="button" aria-expanded={menuOpen} aria-controls="mnav" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen((open) => !open)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </button>
          </div>
        </div>
      </header>
      <nav className="mnav" id="mnav" aria-label="Mobile" hidden={!menuOpen} onClick={(event) => { if (event.target.closest('a')) setMenuOpen(false); }}>
        {MOBILE_ITEMS.map(([name, label]) => <a key={name} href={`#${name}`} data-route={name} aria-current={routeIsActive(route, name) ? 'page' : undefined}>{label}<span aria-hidden="true">→</span></a>)}
        <a href="#admin">Admin view<span aria-hidden="true">→</span></a>
        <a className="btn btn-primary" href="#contact">Request a quote</a>
      </nav>
    </>
  );
}

function Footer() {
  return (
    <>
      <footer className="ftr">
        <div className="wrap">
          <div className="ftr-top">
            <div>
              <span className="brand-name">Merriment<small>Industries</small></span>
              <p className="ftr-about">An Indian, technology-driven agricultural export company, working directly with farmers from growing to packaging.</p>
              <form className="news" id="newsForm" noValidate onSubmit={handleNewsletterSubmit}>
                <label className="sr-only" htmlFor="newsEmail">Work email for market briefings</label>
                <input id="newsEmail" name="newsEmail" type="email" placeholder="Work email for market briefings" autoComplete="email" />
                <button className="btn btn-light" type="submit">Subscribe</button>
              </form>
            </div>
            <div><h4>Products</h4><ul>
              <li><a href="#products-grains">Grains &amp; cereals</a></li><li><a href="#products-pulses">Pulses &amp; lentils</a></li><li><a href="#products-spices">Spices &amp; seeds</a></li><li><a href="#products-oilseeds">Oilseeds &amp; nuts</a></li><li><a href="#products-fresh">Fresh produce</a></li><li><a href="#products-beverage">Tea &amp; coffee</a></li>
            </ul></div>
            <div><h4>Trade</h4><ul>
              <li><a href="#quality">Quality &amp; certifications</a></li><li><a href="#logistics">Incoterms &amp; shipping</a></li><li><a href="#logistics-documents">Export documents</a></li><li><a href="#products-calendar">Crop calendar</a></li><li><a href="#contact">Request a quote</a></li>
            </ul></div>
            <div><h4>Company</h4><ul>
              <li><a href="#about-history">Our history</a></li><li><a href="#about-leadership">Our leadership</a></li><li><a href="#insights">Market insights</a></li><li><a href="#careers">Careers</a></li><li><a href="https://www.merrimentengineers.com">Merriment Engineers</a></li>
            </ul></div>
            <div><h4>Trade desk</h4><ul>
              <li>MerrimentIndustries@gmail.com</li><li>+91 90213 44969</li><li>Plot No. 7, Rahemaniya Colony, Aurangabad 431001</li><li><a href="#contact">All contacts</a></li>
            </ul></div>
          </div>
          <div className="ftr-reg"><span>CIN U46699MR2026PTC473598</span><span>Incorporated 18 February 2026, ROC Mumbai</span></div>
          <div className="ftr-base"><span>© 2026 Merriment Industries Pvt. Ltd. All rights reserved.</span><span><a href="#legal">Privacy</a> · <a href="#legal">Terms of trade</a> · <a href="#legal">Cookies</a></span></div>
        </div>
      </footer>
      <div className="toast" id="toast" role="status" aria-live="polite" />
    </>
  );
}

export default function App() {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  const [menuOpen, setMenuOpen] = useState(false);
  const [basketCount, setBasketCount] = useState(() => getEnquiryCount());
  const markup = useMemo(() => renderPage(route.name, route.sub), [route.name, route.sub]);
  const pageNodes = useMemo(() => htmlToReact(markup), [markup]);

  useEffect(() => {
    const updateRoute = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener('hashchange', updateRoute);
    return () => window.removeEventListener('hashchange', updateRoute);
  }, []);

  useEffect(() => {
    const updateBasket = (event) => setBasketCount(event.detail?.count ?? getEnquiryCount());
    window.addEventListener('mi:enquiry-change', updateBasket);
    setBasketCount(getEnquiryCount());
    return () => window.removeEventListener('mi:enquiry-change', updateBasket);
  }, []);

  useEffect(() => initializeLegacyBehaviors(), []);

  useEffect(() => {
    setMenuOpen(false);
    bindPage(route.name, route.sub);
    // Pages drawn by React are not in the DOM yet when bindPage looks for the section.
    if (route.name === 'about' && route.sub) requestAnimationFrame(() => document.getElementById(`sec-${route.sub}`)?.scrollIntoView());
  }, [route.name, route.sub]);

  return (
    <div onKeyDown={(event) => { if (event.key === 'Escape') setMenuOpen(false); }}>
      <Header route={route} basketCount={basketCount} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <main id="main" tabIndex={-1}>
        {/* Keyed: app.js rewrites this DOM, so React must drop it whole, never patch it. */}
        {route.name === 'products' && !route.sub && <Showcase />}
        {route.name === 'home' ? <Home /> : route.name === 'about' ? <Company /> : <div key={`${route.name}/${route.sub}`}>{pageNodes}</div>}
      </main>
      <Footer />
    </div>
  );
}

export { showToast };
