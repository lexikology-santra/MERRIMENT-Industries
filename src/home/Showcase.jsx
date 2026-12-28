import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import gsap from 'gsap';
import { addToEnquiry } from '../../assets/js/app.js';
import { RANGE } from './range.js';
import './showcase.css';

const STAGE = RANGE.filter((r) => r.img);
const N = STAGE.length;
const mod = (k) => ((Math.round(k) % N) + N) % N;
const wrap = (d) => ((d % N) + N * 1.5) % N - N / 2; // shortest way round
const mix = (a, b, t) => a + (b - a) * t;
const pic = (size, name) => `/images/cutouts/${size}/${name}.webp`;
const slug = (cat) => cat.split(' /')[0].toLowerCase().replace(/ /g, '-');

// Five places on stage, by distance from the middle: main frame, front pair, soft back pair, then out of sight.
const PLACE = { x: [0, 0.31, 0.47, 0.6], y: [0, 0.055, -0.01, -0.03], size: [0.9, 0.5, 0.36, 0.28], soft: [0, 0, 1, 1], show: [1, 1, 0.9, 0] };
const at = (key, a) => { const n = Math.min(2, Math.floor(a)); return mix(PLACE[key][n], PLACE[key][n + 1], Math.min(1, a - n)); };

const Icon = ({ d }) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const Quote = ({ id, look = 'btn-primary' }) => <a className={`btn ${look}`} href="#contact" onClick={() => addToEnquiry(id)}>Request a quote</a>;

const LEAF = 'M5 19c0-9 5-14 14-14 0 9-5 14-14 14zM5 19l8-8';
const FRUIT = 'M12 7c-1-2-3-3-5-2.5M12 7c-3-2-8-1-8 5 0 5 3.5 9 6 9 1 0 1.5-.5 2-.5s1 .5 2 .5c2.5 0 6-4 6-9 0-6-5-7-8-5z';
// Drawn in place of a photo until there is one.
const SKETCH = {
  'fresh-vegetable': LEAF,
  coconut: 'M12 3a9 9 0 100 18 9 9 0 000-18zM9.5 8.5v.01M14.5 8.5v.01M12 12.5v.01',
  coffee: 'M4 9h13v5a6 6 0 01-6 6h-1a6 6 0 01-6-6zM17 11h1.5a2.5 2.5 0 010 5H16M8 3c-1 1.5 1 2.5 0 4M12 3c-1 1.5 1 2.5 0 4',
};
const CATS = [...new Map(RANGE.map((r) => [slug(r.cat), r.cat])).entries()];
// The photo shown on click suits the card too, except for these two, where it shows people.
const OWN_PHOTO = ['cavendish-bananas', 'bhagwa-pomegranate'];
const photoOf = (r) => (OWN_PHOTO.includes(r.id) ? `/images/products/${r.img}.webp` : r.id === 'dragon-fruit' || r.scene?.startsWith('/images/products/') ? r.scene : null);

// The photo-card catalogue. Filtered with `hidden`, not unmounted: app.js owns the Add to enquiry buttons.
function Catalogue() {
  const [linked] = useState(() => CATS.find(([id]) => location.hash === `#products-${id}`)?.[0]);
  const [cat, setCat] = useState(linked || 'all');
  const [trade, setTrade] = useState('All');
  const [q, setQ] = useState('');
  const [view, setView] = useState('grid');
  const text = q.trim().toLowerCase();
  const show = (r) => (cat === 'all' || slug(r.cat) === cat) && (trade === 'All' || r.dir === trade)
    && [r.name, r.type, r.origin, r.cat].join(' ').toLowerCase().includes(text);
  const count = RANGE.filter(show).length;
  const filter = (on, set, label, n) => <button key={label} type="button" aria-pressed={on} onClick={set}>{label} <span>{n}</span></button>;

  return (
    <section className="wrap cat-layout ps-catalogue" id={linked ? `sec-${linked}` : undefined} aria-label="Product catalogue">
      <aside className="filters" aria-label="Filters">
        <div><h3>Category</h3>
          <div className="fl">
            {filter(cat === 'all', () => setCat('all'), 'All products', RANGE.length)}
            {CATS.map(([id, name]) => filter(cat === id, () => setCat(id), name, RANGE.filter((r) => slug(r.cat) === id).length))}
          </div>
        </div>
        <div><h3>Trade</h3>
          <div className="fl">
            {['All', 'Export', 'Import'].map((d) => filter(trade === d, () => setTrade(d), { All: 'Export and import', Export: 'Export from India', Import: 'Import into India' }[d], d === 'All' ? RANGE.length : RANGE.filter((r) => r.dir === d).length))}
          </div>
        </div>
        <div className="fbox"><b>Need a custom specification?</b><span>We source to buyer specifications for grade, moisture, count and packing.</span><a className="link" href="#contact">Ask the trade desk</a></div>
      </aside>
      <div>
        <div className="toolbar">
          <div className="search"><Icon d="M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4" /><input type="search" aria-label="Search products" placeholder="Search by product or origin" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" /></div>
          <div className="seg" role="group" aria-label="Layout">
            <button type="button" aria-pressed={view === 'grid'} onClick={() => setView('grid')}><Icon d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />Grid</button>
            <button type="button" aria-pressed={view === 'table'} onClick={() => setView('table')}><Icon d="M4 6h16M4 12h16M4 18h16" />Table</button>
          </div>
        </div>
        <p className="result-meta" aria-live="polite">Showing {count} of {RANGE.length} products</p>
        <div className="empty" hidden={count > 0}><b>No products match these filters</b>Clear the search or choose another category. If you need something we don't list, <a className="link" href="#contact">ask the trade desk</a>.</div>
        <div className="pgrid" hidden={view !== 'grid'}>
          {RANGE.map((r) => (
            <article key={r.id} className="pcard" hidden={!show(r)}>
              <div className="pcard-image">
                {photoOf(r)
                  ? <img src={photoOf(r)} alt={`Photograph of ${r.name}`} loading="lazy" decoding="async" />
                  : <div className="ps-sketch" style={{ '--c': r.c }}>{r.img ? <img src={pic('s', r.img)} alt={r.name} loading="lazy" /> : <Icon d={SKETCH[slug(r.cat)] || FRUIT} />}</div>}
                <span className="chip">{r.dir}</span>
                <div className="pcard-caption"><h3>{r.name}</h3>{r.type !== r.cat && r.type.toLowerCase() !== r.name.toLowerCase() && <p className="variant">{r.type}</p>}</div>
              </div>
              <div className="pcard-body">
                <p>{r.note}</p>
                <dl className="kv"><dt>Origin</dt><dd>{r.origin}</dd><dt>Usual season</dt><dd>{r.season}</dd><dt>Packing</dt><dd>{r.pack}</dd></dl>
              </div>
              <div className="pcard-foot"><Quote id={r.id} look="btn-line btn-sm" /><button type="button" className="btn btn-primary btn-sm add-btn" data-add={r.id} /></div>
            </article>
          ))}
        </div>
        <div className="tbl-wrap" hidden={view !== 'table' || !count}>
          <table className="tbl ptable">
            <thead><tr><th>Product</th><th>Origin</th><th>Usual season</th><th>Packing</th><th><span className="sr-only">Enquiry</span></th></tr></thead>
            <tbody>{RANGE.map((r) => <tr key={r.id} hidden={!show(r)}><td><b>{r.name}</b><small>{r.type}</small></td><td>{r.origin}</td><td>{r.season}</td><td>{r.pack}</td><td className="r"><button type="button" className="btn btn-line btn-sm add-btn" data-add={r.id} /></td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

// Drawn from the numbers in `s` with transforms and opacity only; the blur is baked into the small images.
export default function Showcase() {
  const root = useRef(null);
  const api = useRef({});
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const p = STAGE[i];

  useEffect(() => {
    const el = root.current;
    const $ = (q) => el.querySelector(q);
    const stage = $('.ps-stage'), scene = $('.ps-scene');
    const items = [...el.querySelectorAll('.ps-item')].map((node) => ({ node, glow: node.querySelector('.ps-glow'), sharp: node.querySelector('.ps-sharp'), soft: node.querySelector('.ps-soft') }));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s = { pos: 0, zoom: 0, scene: 0 };
    let W, H, tl, sceneTween, waiting, drag, dragged = false, dirty = true, current = 0, onScreen = true, isOpen = false, isPaused = reduced, idleUntil = 0;

    const draw = () => { dirty = true; };
    const measure = () => {
      W = stage.clientWidth; H = stage.clientHeight;
      stage.style.setProperty('--box', `${Math.round(Math.min(H * 0.82, W * (W < 600 ? 0.62 : 0.44)))}px`);
      draw();
    };
    const paint = () => {
      if (!dirty) return;
      dirty = false;
      items.forEach(({ node, glow, sharp, soft }, k) => {
        const o = wrap(k - s.pos), a = Math.abs(o);
        node.style.visibility = a < 3 ? '' : 'hidden';
        if (a >= 3) return;
        const main = Math.max(0, 1 - a), blur = at('soft', a);
        node.style.transform = `translate3d(${(Math.sign(o) * at('x', a) * W).toFixed(1)}px,${(at('y', a) * H).toFixed(1)}px,0) scale(${(at('size', a) + main * s.zoom * 0.08).toFixed(4)})`;
        node.style.zIndex = 40 - Math.round(a * 10);
        node.style.opacity = at('show', a);
        glow.style.opacity = main;
        sharp.style.opacity = 1 - blur;
        soft.style.opacity = blur;
      });
      scene.style.visibility = s.scene ? 'visible' : 'hidden';
      scene.style.opacity = s.scene;
    };

    // Swap in the large picture only once it is decoded, so it never stalls a frame.
    const sharpen = (k) => {
      const node = items[k].sharp;
      if (node.dataset.large) return;
      node.dataset.large = '1';
      const big = new Image();
      big.src = pic('l', STAGE[k].img);
      big.decode().then(() => { node.src = big.src; }, () => { delete node.dataset.large; });
    };
    const arrive = (k) => {
      current = k;
      setI(k);
      if (document.activeElement?.classList.contains('ps-item')) items[k].node.focus({ preventScroll: true });
    };
    const autoplay = () => {
      waiting?.kill();
      if (!isPaused && onScreen && !isOpen && !drag && !document.hidden && performance.now() > idleUntil) play(mod(current + 1));
      else waiting = gsap.delayedCall(0.4, autoplay);
    };
    const play = (k) => {
      tl?.kill(); waiting?.kill();
      sharpen(k); sharpen(mod(k + 1));
      const to = s.pos + wrap(k - s.pos);
      if (reduced) { s.pos = to; arrive(k); draw(); return; }
      const glide = to === s.pos ? 0 : Math.min(1.6, 0.9 + Math.abs(to - s.pos) * 0.25);
      tl = gsap.timeline({ onUpdate: draw, onComplete: autoplay })
        .to(s, { pos: to, duration: glide, ease: 'power2.inOut' }, 0)
        .to(s, { zoom: 0, duration: glide / 2, ease: 'power1.inOut' }, 0)
        .call(arrive, [k], glide * 0.45)
        .to(s, { zoom: 1, duration: 2.8, ease: 'sine.out' }, glide * 0.55);
    };

    const touched = () => { idleUntil = performance.now() + 5000; };
    const showScene = (to) => {
      sceneTween?.kill();
      sceneTween = gsap.to(s, { scene: to, duration: reduced ? 0 : 0.45, ease: 'power2.out', onUpdate: draw, onComplete: draw });
    };
    const close = () => {
      if (!isOpen) return;
      isOpen = false; touched();
      flushSync(() => setOpen(false));
      items[current].node.focus({ preventScroll: true });
      showScene(0);
      autoplay();
    };
    const reveal = () => {
      isOpen = true; tl?.kill(); waiting?.kill(); s.pos = current;
      flushSync(() => setOpen(true));
      scene.style.visibility = 'visible'; // or the browser refuses the focus below
      showScene(1);
      $('.ps-back').focus({ preventScroll: true });
    };
    const go = (k) => { touched(); if (isOpen) close(); play(mod(k)); };
    api.current = {
      close,
      step: (d) => go(current + d),
      pick: (k) => { if (dragged) return; if (k === current) reveal(); else go(k); },
      pause: () => { isPaused = !isPaused; setPaused(isPaused); idleUntil = 0; if (isPaused) tl?.pause(); else if (tl?.paused()) tl.play(); else autoplay(); },
    };

    const down = (e) => {
      dragged = false;
      if (!e.button) drag = { id: e.pointerId, x: e.clientX, pos: s.pos, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
    };
    const move = (e) => {
      if (e.pointerId !== drag?.id) return;
      const dx = e.clientX - drag.x;
      if (!dragged) {
        if (Math.abs(dx) < 8) return;
        dragged = true;
        tl?.kill(); waiting?.kill();
        stage.setPointerCapture(e.pointerId);
        drag.pos = s.pos;
      }
      s.pos = drag.pos - dx / (W * 0.32);
      const dt = e.timeStamp - drag.lastT;
      if (dt > 0) drag.v = mix(drag.v, (e.clientX - drag.lastX) / dt, 0.4);
      drag.lastX = e.clientX; drag.lastT = e.timeStamp;
      draw();
    };
    const up = (e) => {
      if (e.pointerId !== drag?.id) return;
      const { v, lastT } = drag;
      drag = null;
      if (!dragged) return;
      touched();
      play(mod(s.pos - (e.timeStamp - lastT < 80 ? gsap.utils.clamp(-1.4, 1.4, (v * 150) / (W * 0.32)) : 0)));
    };
    const key = (e) => {
      if (!onScreen || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input, select, textarea, dialog')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') go(current + 1);
      if (e.key === 'ArrowLeft') go(current - 1);
    };

    const seen = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (isOpen || isPaused) return;
      if (!onScreen) tl?.pause(); else if (tl?.paused()) tl.play();
    }, { threshold: 0.15 });
    const size = new ResizeObserver(measure);
    measure();
    seen.observe(stage);
    size.observe(stage);
    gsap.ticker.add(paint);
    const on = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up };
    Object.entries(on).forEach(([type, fn]) => stage.addEventListener(type, fn));
    addEventListener('keydown', key);
    setPaused(reduced);
    play(0);

    return () => {
      seen.disconnect(); size.disconnect();
      gsap.ticker.remove(paint);
      tl?.kill(); sceneTween?.kill(); waiting?.kill();
      Object.entries(on).forEach(([type, fn]) => stage.removeEventListener(type, fn));
      removeEventListener('keydown', key);
    };
  }, []);

  return (
    <div className="ps" ref={root}>
      <section className="ps-hero" aria-label="Featured products">
        <div className="wrap ps-grid" inert={open}>
          <div className="ps-intro">
            <h1>Our products</h1>
            <p>{RANGE.length} products, exported from India and imported for Indian buyers.</p>
            <div className="ps-controls">
              <Quote id={p.id} />
              <span>
                <button type="button" onClick={() => api.current.step(-1)} aria-label="Previous product"><Icon d="M15 5l-7 7 7 7" /></button>
                <button type="button" onClick={() => api.current.pause()} aria-label={paused ? 'Play' : 'Pause'}><Icon d={paused ? 'M8 5l11 7-11 7z' : 'M9 5v14M15 5v14'} /></button>
                <button type="button" onClick={() => api.current.step(1)} aria-label="Next product"><Icon d="M9 5l7 7-7 7" /></button>
              </span>
            </div>
          </div>
          <div className="ps-stage">
            {STAGE.map((r, k) => (
              <button key={r.id} type="button" className="ps-item" style={{ '--c': r.c }} tabIndex={k === i ? 0 : -1} aria-label={k === i ? `See details of ${r.name}` : `Show ${r.name}`} onClick={() => api.current.pick(k)}>
                <i className="ps-glow" />
                <i className="ps-shadow" />
                <img className="ps-soft" src={pic('b', r.img)} alt="" draggable="false" decoding="async" />
                <img className="ps-sharp" src={pic('s', r.img)} alt="" draggable="false" decoding="async" />
              </button>
            ))}
            <p className="ps-caption" key={p.id} aria-live={paused ? 'polite' : 'off'}><strong>{p.name}</strong><span>{p.origin}, {p.season.replace('Year', 'year')}</span></p>
          </div>
        </div>
        <div className="ps-scene" inert={!open}>
          {open && <img src={p.scene} alt="" />}
          <div className="wrap">
            <h2>{p.name}</h2>
            <p>{p.note}</p>
            <dl>
              {[['Type', p.type], ['Origin', p.origin], ['Usual season', p.season], ['Packing', p.pack]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <div className="ps-actions">
              <Quote id={p.id} />
              <button type="button" className="ps-back" onClick={() => api.current.close()}>Back</button>
            </div>
          </div>
        </div>
      </section>

      <Catalogue />
    </div>
  );
}
