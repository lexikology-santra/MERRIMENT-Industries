import { useCallback, useEffect, useRef, useState } from 'react';
import './showcase.css';

const ITEMS = [
  ['alphonso-mango', 'Alphonso mango', '#f7b733', 'field', 'Ratnagiri and Devgad orchards'],
  ['pomegranate-bhagwa', 'Bhagwa pomegranate', '#c2263f', 'advisor', 'Deep red arils, long shelf life'],
  ['red-onion', 'Red onion', '#a2366b', 'maize-rows', 'Cured and graded by size'],
  ['cavendish-banana', 'Cavendish banana', '#e5c21c', 'farmers-circle', 'Cut green for the sea voyage'],
  ['thompson-seedless-grapes', 'Thompson grapes', '#8db53a', 'packhouse', 'Pre-cooled at the packhouse'],
  ['red-chilli-teja-s17', 'Teja red chilli', '#b81f16', 'field', 'High heat, sun dried'],
  ['turmeric-fingers', 'Turmeric fingers', '#d98a0b', 'maize-rows', 'Polished fingers'],
  ['yellow-maize', 'Yellow maize', '#e8a81a', 'advisor', 'Feed and food grade'],
  ['green-cardamom', 'Green cardamom', '#5f8f34', 'farmers-circle', 'Bold pods'],
];

// The produce is held out to the visitor; point at it to see the farm inside, click to step through.
export default function Showcase() {
  const [i, setI] = useState(0);
  const [inside, setInside] = useState(false);
  const stage = useRef(null);
  const go = useCallback((n) => { setInside(false); setI((n + ITEMS.length) % ITEMS.length); }, []);

  useEffect(() => {
    const key = (e) => {
      if (e.key === 'ArrowRight') go(i + 1);
      if (e.key === 'ArrowLeft') go(i - 1);
      if (e.key === 'Escape') setInside(false);
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [i, go]);

  const tilt = (e) => {
    const r = stage.current.getBoundingClientRect();
    stage.current.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    stage.current.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };

  const [slug, name, colour, farm, note] = ITEMS[i];
  const src = (s) => `/images/cutouts/${s}.webp`;

  return (
    <section className={`sc${inside ? ' is-inside' : ''}`} ref={stage} onPointerMove={tilt} style={{ '--c': colour }} aria-label="Produce showcase">
      <img className="sc-world" src={`/images/company/${farm}.webp`} alt="" />
      <span className="sc-word" key={`w${slug}`} aria-hidden="true">{name.split(' ').pop()}</span>
      {[-1, 1].map((side) => (
        <img key={`${side}${slug}`} className={`sc-ghost s${side > 0 ? 'r' : 'l'}`} src={src(ITEMS[(i + side + ITEMS.length) % ITEMS.length][0])} alt="" />
      ))}
      <button className="sc-hero" key={slug} type="button" onClick={() => setInside((v) => !v)} aria-pressed={inside} aria-label={`${inside ? 'Leave' : 'Step into'} the farm behind ${name}`}>
        <img src={src(slug)} alt={name} />
        <span className="sc-lens" style={{ WebkitMaskImage: `url(${src(slug)})`, maskImage: `url(${src(slug)})`, backgroundImage: `url(/images/company/${farm}.webp)` }} />
      </button>
      <div className="sc-copy" key={`c${slug}`} aria-live="polite">
        <h2>{name}</h2>
        <p>{note}</p>
        <a href="#contact">Request a quote</a>
      </div>
      <ul className="sc-ring">
        {ITEMS.map(([s, n], k) => (
          <li key={s}><button type="button" onClick={() => go(k)} aria-current={k === i} aria-label={n}><img src={src(s)} alt="" /></button></li>
        ))}
      </ul>
      <div className="sc-arrows">
        <button type="button" onClick={() => go(i - 1)} aria-label="Previous product">←</button>
        <button type="button" onClick={() => go(i + 1)} aria-label="Next product">→</button>
      </div>
    </section>
  );
}
