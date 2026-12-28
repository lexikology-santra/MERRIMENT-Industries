import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './journey.css';

gsap.registerPlugin(ScrollTrigger);

const IMG = '/images/company/';
export const STOPS = [
  { name: 'Grow', img: 'field', status: 'Proposed programme', text: 'Farmer training in soil testing, crop planning, irrigation and residue limits, so the crop meets the buyer’s market before it is planted.' },
  { name: 'Harvest', img: 'mangoes', status: 'Current and planned', text: 'Indian fruit and vegetables gathered from grower groups, handled and graded for export specifications.' },
  { name: 'Pack', img: 'packhouse', status: 'Proposed project', text: 'Sorting, pre-cooling, food-safety checks and export-standard packaging under one roof.' },
  { name: 'Trace', img: 'qr-trace', status: 'Pilot target', text: 'A QR code on each export lot, linking the box back to the farm it came from.' },
  { name: 'Ship', img: 'port', status: 'Target corridors', text: 'UAE, Malaysia, Sri Lanka, US, Canada, EU, UK and Russia.' },
];

function Truck() {
  return (
    <svg className="jr-truck" viewBox="0 0 150 80" aria-hidden="true">
      <rect x="2" y="8" width="94" height="54" rx="4" fill="#045A1C" />
      <path d="M14 46L30 20l14 20 14-20 16 26H64l-6-12-14 20-14-20-6 12z" fill="#7BBF00" />
      <path d="M100 24h26l18 20v18h-44z" fill="#7BBF00" />
      <path d="M108 30h16l11 13h-27z" fill="#E9F6FF" />
      <rect x="2" y="60" width="142" height="6" fill="#0E2415" />
      {[26, 70, 122].map((x) => (
        <g className="jr-wheel" key={x}>
          <circle cx={x} cy="66" r="11" fill="#0E2415" />
          <circle cx={x} cy="66" r="4" fill="#fff" />
          <path d={`M${x} 57v6M${x} 69v6`} stroke="#fff" strokeWidth="1.5" />
        </g>
      ))}
    </svg>
  );
}

// The truck drives as the visitor scrolls; the stop it has reached fills the panel.
export default function Journey() {
  const root = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add('(prefers-reduced-motion: no-preference) and (min-height: 560px)', () => {
      const el = root.current;
      el.classList.add('is-driving');
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6,
          onUpdate: (s) => setActive(Math.min(STOPS.length - 1, Math.floor(s.progress * STOPS.length))),
        },
      });
      // 10% to 90% lines up with the centres of the first and last of five stops.
      tl.fromTo('.jr-rig', { left: '10%' }, { left: '90%' }, 0)
        .fromTo('.jr-done', { scaleX: 0 }, { scaleX: 1 }, 0)
        .to('.jr-wheel', { rotation: 1440, transformOrigin: '50% 50%' }, 0);
      return () => el.classList.remove('is-driving');
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="jr" ref={root} aria-labelledby="jr-title">
      <div className="jr-stage">
        <h2 id="jr-title">From growing to packaging to the world</h2>
        <ol className="jr-panels">
          {STOPS.map((s, i) => (
            <li key={s.name} className={i === active ? 'on' : ''}>
              <img src={`${IMG}${s.img}.webp`} alt="" loading="lazy" />
              <div>
                <h3>{s.name}</h3>
                <p>{s.text}</p>
                <span className="jr-status">{s.status}</span>
              </div>
            </li>
          ))}
        </ol>
        <div className="jr-road" aria-hidden="true">
          <div className="jr-rig"><Truck /></div>
          <div className="jr-lane"><i className="jr-done" /></div>
          <ul>{STOPS.map((s, i) => <li key={s.name} className={i <= active ? 'on' : ''}>{s.name}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
