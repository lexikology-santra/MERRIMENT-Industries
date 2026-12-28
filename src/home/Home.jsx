import { lazy, Suspense } from 'react';
import './home.css';

const Drive3D = lazy(() => import('./Drive3D.jsx'));
const IMG = '/images/company/';

const OFFERS = [
  ['Export-ready fresh produce', 'mangoes', 'Indian fruit and vegetables, gathered, graded and traceable for importers, wholesalers and retail chains.', '#products'],
  ['Agri-tech farmer institute', 'institute', 'Training from cultivation and digital agriculture to GlobalG.A.P. compliance and export packaging.', '#contact'],
  ['Exotic fruit imports', 'dragon-fruit', 'Dragon fruit and other exotic fruit sourced for Indian retail and wholesale buyers.', '#contact'],
  ['Packhouse and cold chain', 'cold-chain', 'Sorting, pre-cooling, food-safety checks and export-standard packaging.', '#logistics'],
];

export default function Home() {
  return (
    <>
      <section className="hm-hero">
        <img src={`${IMG}field.webp`} alt="A field adviser and farmers checking a crop at sunrise" />
        <div className="wrap">
          <h1>Agri-Tech and Farmer Capability for Global Markets</h1>
          <p>An Indian, technology-driven agricultural export company, working directly with farmers from growing to packaging.</p>
          <div className="hm-cta">
            <a className="btn btn-primary" href="#products">See our produce</a>
            <a className="btn btn-light" href="#contact">Request a quote</a>
          </div>
        </div>
      </section>

      <Suspense fallback={<div style={{ height: '100vh' }} role="status">Loading the journey…</div>}><Drive3D /></Suspense>

      <section className="hm-offers wrap">
        <h2>What we do</h2>
        {OFFERS.map(([title, img, text, href]) => (
          <a className="hm-offer" href={href} key={title}>
            <img src={`${IMG}${img}.webp`} alt="" loading="lazy" />
            <span><strong>{title}</strong>{text}</span>
          </a>
        ))}
      </section>

      <section className="hm-markets">
        <div className="wrap">
          <h2>Where we export today</h2>
          <ul>{['United Arab Emirates', 'Oman', 'Vietnam', 'Tanzania', 'United Kingdom'].map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
      </section>

      <section className="hm-group wrap">
        <h2>Part of Merriment Industries</h2>
        <div>
          <a href="https://www.merrimentengineers.com" target="_blank" rel="noreferrer">
            <img src={`${IMG}engineers.webp`} alt="" loading="lazy" />
            <strong>Merriment Engineers</strong>
            <span>Steel detailing and BIM for international clients. Visit the website ↗</span>
          </a>
          <a href="#about">
            <img src={`${IMG}delegates.webp`} alt="" loading="lazy" />
            <strong>One World Nexus</strong>
            <span>Education and diplomacy, under a memorandum of understanding.</span>
          </a>
        </div>
      </section>
    </>
  );
}
