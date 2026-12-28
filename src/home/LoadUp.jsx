import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './truck.css';

gsap.registerPlugin(ScrollTrigger);

const CRATES = [
  { label: 'Grown', x: 130, y: 250 },
  { label: 'Graded', x: 250, y: 250 },
  { label: 'Cooled', x: 370, y: 250 },
  { label: 'Coded', x: 190, y: 172 },
  { label: 'Packed', x: 310, y: 172 },
];

function Crate({ label }) {
  return (
    <g>
      <g fill="#F2A900">{[14, 36, 58, 80, 98].map((x) => <circle key={x} cx={x} cy="10" r="12" />)}</g>
      <rect y="14" width="112" height="62" rx="4" fill="#B9793A" />
      <path d="M0 30h112M0 60h112" stroke="#8A5526" strokeWidth="3" />
      <rect x="20" y="33" width="72" height="24" rx="3" fill="#fff" />
      <text x="56" y="50" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0E2415">{label}</text>
    </g>
  );
}

function Farmer() {
  return (
    <g className="lu-farmer">
      <path className="lu-leg a" d="M26 96l-8 56" stroke="#2B3A55" strokeWidth="13" strokeLinecap="round" />
      <path className="lu-leg b" d="M32 96l10 56" stroke="#2B3A55" strokeWidth="13" strokeLinecap="round" />
      <path d="M12 46q18-14 34 0l-4 56H18z" fill="#fff" stroke="#0E2415" strokeWidth="2" />
      <circle cx="30" cy="26" r="16" fill="#B87A55" />
      <path d="M12 20q18-28 38 0q-18-7-38 0z" fill="#D9531E" />
      <path d="M36 58l34 8" stroke="#B87A55" strokeWidth="10" strokeLinecap="round" />
    </g>
  );
}

// Scroll loads the cold truck crate by crate, the doors shut and it pulls away.
export default function LoadUp() {
  const root = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.5 },
      });
      gsap.utils.toArray('.lu-crate', root.current).forEach((crate) => {
        tl.fromTo('.lu-walker', { x: -90 }, { x: 0, duration: 0.4, ease: 'none', immediateRender: false })
          .from(crate, { x: -60, y: 250, autoAlpha: 0, duration: 1, ease: 'power2.out' });
      });
      tl.fromTo('.lu-door', { scaleY: 0 }, { scaleY: 1, duration: 0.8, ease: 'power2.in' })
        .to('.lu-walker', { x: -260, autoAlpha: 0, duration: 0.8 }, '<')
        .to('.lu-rig', { x: 1100, duration: 2, ease: 'power2.in' })
        .to('.lu-wheel', { rotation: 1080, transformOrigin: '50% 50%', duration: 2, ease: 'power2.in' }, '<')
        .fromTo('.lu-after', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1 }, '<1');
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="tk lu" ref={root} aria-label="A cold truck being loaded and leaving the farm">
      <div className="tk-stage">
        <h2>Loaded at the farm, by the people who grew it</h2>
        <svg viewBox="0 0 900 440" aria-hidden="true">
          <path d="M0 404h900" stroke="#0E2415" strokeWidth="6" />
          <g className="lu-rig">
            <rect x="110" y="100" width="500" height="240" rx="8" fill="#E6F2DC" stroke="#045A1C" strokeWidth="12" />
            {CRATES.map((c) => (
              <g key={c.label} transform={`translate(${c.x} ${c.y})`}><g className="lu-crate"><Crate label={c.label} /></g></g>
            ))}
            <g className="lu-door" style={{ transformBox: 'fill-box' }}>
              <rect x="110" y="100" width="500" height="240" rx="8" fill="#045A1C" />
              <path d="M250 290l60-130 50 80 50-80 60 130h-44l-22-52-44 70-44-70-22 52z" fill="#7BBF00" />
            </g>
            <path d="M626 170h100l78 96v80H626z" fill="#7BBF00" />
            <path d="M648 190h68l48 62H648z" fill="#E9F6FF" />
            <rect x="100" y="340" width="716" height="18" fill="#0E2415" />
            {[190, 290, 730].map((x) => (
              <g className="lu-wheel" key={x}>
                <circle cx={x} cy="366" r="38" fill="#0E2415" /><circle cx={x} cy="366" r="14" fill="#fff" />
                <path d={`M${x} 334v20M${x} 378v20`} stroke="#fff" strokeWidth="4" />
              </g>
            ))}
          </g>
          <g transform="translate(20 250)"><g className="lu-walker"><Farmer /></g></g>
        </svg>
        <p className="lu-after">Next stop: the packhouse, the port and the buyer.</p>
      </div>
    </section>
  );
}
