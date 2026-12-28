import Story from './Story.jsx';
import ExportMap from './ExportMap.jsx';
import './home.css';
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const IMG = '/images/company/';
const NEXUS_URL = ''; // add the address when the client sends it

const OFFERS = [
  ['Export-ready fresh produce', 'farmers-circle', 'Indian fruit and vegetables, gathered, graded and traceable for importers, wholesalers and retail chains.', '#products'],
  ['Agri-tech farmer institute', 'what-institute', 'Training from cultivation and digital agriculture to GlobalG.A.P. compliance and export packaging.', '#contact'],
  ['Exotic fruit imports', 'dragon-fruit', 'Dragon fruit and other exotic fruit sourced for Indian retail and wholesale buyers.', '#contact'],
  ['Packhouse and cold chain', 'what-coldchain', 'Sorting, pre-cooling, food-safety checks and export-standard packaging.', '#logistics'],
];

// Each card sticks under the one before; the covered ones step back a little.
function useStack() {
  const root = useRef(null);
  useLayoutEffect(() => {
    const media = gsap.matchMedia(root);
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const cards = gsap.utils.toArray('.hm-card', root.current);
      cards.slice(0, -1).forEach((card, i) => gsap.to(card, {
        scale: 1 - (cards.length - 1 - i) * 0.025,
        ease: 'none',
        scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 30%', scrub: true },
      }));
    });
    return () => media.revert();
  }, []);
  return root;
}

export default function Home() {
  const stack = useStack();
  return (
    <>
      <Story />

      <section className="hm-offers wrap" id="what-we-do" ref={stack}>
        <h2>What we do</h2>
        {OFFERS.map(([title, img, text, href], i) => (
          <a className="hm-card" href={href} key={title} style={{ '--i': i }}>
            <strong>{title}</strong>
            <span>{text}</span>
            <img src={`${IMG}${img}.webp`} alt="" loading="lazy" />
          </a>
        ))}
      </section>

      <ExportMap />

      <section className="hm-group wrap">
        <h2>Part of Merriment Industries</h2>
        <div>
          <article>
            <img src={`${IMG}engineers-logo.webp`} alt="Merriment Engineers logo" loading="lazy" />
            <h3>Merriment Engineers</h3>
            <p>Steel detailing and BIM for international clients.</p>
            <a href="https://www.merrimentengineers.com" target="_blank" rel="noreferrer">Visit site</a>
          </article>
          <article>
            {/* Placeholder globe until the official logo arrives. */}
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2c3 3 3 17 0 20M12 2c-3 3-3 17 0 20M4 6.5h16M4 17.5h16" /></svg>
            <h3>One World Nexus</h3>
            <p>Education and diplomacy, under a memorandum of understanding.</p>
            {NEXUS_URL ? <a href={NEXUS_URL} target="_blank" rel="noreferrer">Visit site</a> : <span>Website coming soon</span>}
          </article>
        </div>
      </section>
    </>
  );
}
