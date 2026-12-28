import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import gsap from 'gsap';
import { RANGE } from './range-classic.js';
import './showcase-classic.css';

const N = RANGE.length;
const START = 3; // opens with pictured products on both sides
const mod = (k) => ((Math.round(k) % N) + N) % N;
const wrap = (d) => ((d % N) + N * 1.5) % N - N / 2; // shortest way round the ring
const mix = (a, b, t) => a + (b - a) * t;
const nextPictured = (k) => { do k = mod(k + 1); while (!RANGE[k].img); return k; };
const pic = (size, name) => `/images/cutouts/${size}/${name}.webp`;

const Icon = ({ d }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

// Saved version, shown at #showcase-classic. The range lines up; the camera pushes in on one product, holds, pulls out and moves to the next by itself.
// Everything is drawn from the numbers in `s` with transforms and opacity only: blur is baked into the images.
export default function ShowcaseClassic() {
  const root = useRef(null);
  const api = useRef({});
  const [i, setI] = useState(START);
  const [open, setOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const p = RANGE[i];

  useEffect(() => {
    const el = root.current;
    const $ = (q) => el.querySelector(q);
    const stage = $('.sc-stage'), slab = $('.sc-slab'), word = $('.sc-word'), wide = $('.sc-wide'), fore = $('.sc-fore'), copy = $('.sc-copy'), scene = $('.sc-scene'), facts = $('.sc-facts');
    const items = [...el.querySelectorAll('.sc-item')].map((node) => ({ node, sharp: node.querySelector('.sc-sharp'), soft: node.querySelector('.sc-soft') }));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s = { pos: START, cam: 0, drift: 0, zoom: 0, px: 0, py: 0, spread: reduced ? 1 : 0.55 };
    let W, H, box, gap, small, tl, zoomTween, waiting, drag, dragged = false, dirty = true, current = START, onScreen = true, isOpen = false, isPaused = reduced, idleUntil = 0;

    const draw = () => { dirty = true; };
    const measure = () => {
      W = stage.clientWidth; H = stage.clientHeight; small = W < 700;
      box = small ? Math.min(H * 0.46, W * 0.84) : Math.min(H * 0.8, W * 0.46);
      gap = box * (small ? 0.255 : 0.37);
      stage.style.setProperty('--box', `${Math.round(box)}px`);
      draw();
    };

    const paint = () => {
      if (!dirty) return;
      dirty = false;
      const { cam, drift, zoom, px, py } = s;
      items.forEach(({ node, sharp, soft }, k) => {
        const o = wrap(k - s.pos), a = Math.abs(o), hidden = a > 5.5;
        node.style.visibility = hidden ? 'hidden' : '';
        if (hidden) return;
        const away = Math.min(a, 1), far = Math.max(0, a - 1), dir = Math.sign(o);
        const x = dir * mix((away * 1.22 + far) * gap * s.spread, away * W * (small ? 0.42 : 0.31) + far * W * 0.15, cam) - px * mix(14, mix(34, 12, away), cam);
        const y = -mix(small ? 0 : H * 0.09, away * H * 0.07 + py * 10, cam);
        const size = mix(mix(small ? 0.36 : 0.52, small ? 0.25 : 0.37, away), mix(0.92 + drift * 0.08, 0.42, away), cam) * (1 + (1 - away) * zoom * 5);
        node.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) perspective(900px) rotateY(${(px * 9 * (1 - away) - gsap.utils.clamp(-1, 1, o) * 16 * (1 - Math.abs(2 * away - 1) * (1 - cam))).toFixed(2)}deg) scale(${size.toFixed(4)})`;
        node.style.zIndex = 60 - Math.round(a * 10);
        node.style.opacity = a < 0.5 ? Math.min(1, 3 - zoom * 4) : 1 - cam * 0.35 - Math.max(0, a - 4.5);
        if (soft) { sharp.style.opacity = 1 - cam * away; soft.style.opacity = cam * away; }
      });
      slab.style.transform = `translate3d(${((1 - cam) * -135).toFixed(2)}%,0,0) skewX(-12deg)`;
      word.style.opacity = cam;
      word.style.transform = `translate3d(${(-px * 46 - drift * 34).toFixed(1)}px,${(py * 14).toFixed(1)}px,0) scale(${mix(1.5, 1, cam).toFixed(4)})`;
      wide.style.opacity = (1 - cam) * s.spread;
      wide.style.transform = `translate3d(${(-px * 20).toFixed(1)}px,0,0) scale(${mix(1, 1.35, cam).toFixed(4)})`;
      fore.style.opacity = cam * (1 - zoom);
      fore.style.transform = `translate3d(${((1 - cam) * W * 0.5 - drift * 80 - px * 90).toFixed(1)}px,${(py * 50).toFixed(1)}px,0)`;
      const shown = gsap.utils.clamp(0, 1, cam * 2 - 1 - zoom * 4);
      copy.style.opacity = shown;
      copy.style.visibility = shown ? 'visible' : 'hidden';
      copy.style.transform = `translate3d(${((1 - cam) * -90).toFixed(1)}px,0,0)`;
      scene.style.visibility = zoom ? 'visible' : 'hidden';
      facts.style.opacity = gsap.utils.clamp(0, 1, zoom * 3 - 2);
      scene.style.clipPath = zoom < 1 ? `circle(${(zoom * 125).toFixed(1)}% at 50% ${small ? 36 : 58}%)` : 'none';
    };

    // Swap in the large picture only once it is decoded, so it never stalls a frame.
    const sharpen = (k) => {
      const { img } = RANGE[k], node = items[k].sharp;
      if (!img || node.dataset.large) return;
      node.dataset.large = '1';
      const big = new Image();
      big.src = pic('l', img);
      big.decode().then(() => { node.src = big.src; }, () => { delete node.dataset.large; });
    };

    const autoplay = () => {
      waiting?.kill();
      if (!isPaused && onScreen && !isOpen && !drag && !document.hidden && performance.now() > idleUntil) play(nextPictured(current));
      else waiting = gsap.delayedCall(0.5, autoplay);
    };

    const arrive = (k) => {
      current = k;
      setI(k);
      if (document.activeElement?.classList.contains('sc-item')) items[k].node.focus({ preventScroll: true });
    };

    const play = (k, first) => {
      tl?.kill(); waiting?.kill();
      sharpen(k); sharpen(nextPictured(k));
      const to = s.pos + wrap(k - s.pos);
      if (reduced) { Object.assign(s, { pos: to, cam: 1 }); arrive(k); draw(); return; }
      const out = 0.6 * s.cam;
      tl = gsap.timeline({ onUpdate: draw, onComplete: autoplay })
        .to(s, { cam: 0, duration: out, ease: 'power2.inOut' }, 0)
        .to(s, { pos: to, duration: 0.55 + Math.min(0.7, Math.abs(to - s.pos) * 0.09), ease: 'power3.inOut' }, out * 0.55)
        .call(() => { s.drift = 0; arrive(k); }, null, out + 0.01)
        .to(s, { spread: 1, duration: 0.8, ease: 'power3.out' }, 0)
        .to(s, { cam: 1, duration: 0.95, ease: 'expo.inOut' }, first ? '>0.6' : '>0.15')
        .to(s, { drift: 1, duration: 2.6, ease: 'none' }, '>-0.35');
    };

    const touched = () => { idleUntil = performance.now() + 7000; };
    const setZoom = (to, done) => {
      zoomTween?.kill();
      zoomTween = gsap.to(s, { zoom: to, duration: reduced ? 0 : to ? 1 : 0.7, ease: to ? 'expo.inOut' : 'power3.inOut', onUpdate: draw, onComplete: () => { draw(); done?.(); } });
    };
    const close = (then) => {
      if (!isOpen) return;
      isOpen = false; touched();
      flushSync(() => setOpen(false));
      items[current].node.focus({ preventScroll: true });
      setZoom(0, then);
      if (tl?.paused()) tl.play(); else autoplay();
    };
    const reveal = () => {
      isOpen = true; tl?.pause(); s.cam = 1; s.pos = current;
      flushSync(() => setOpen(true));
      scene.style.visibility = 'visible'; // or the browser refuses the focus below
      setZoom(1);
      $('.sc-back').focus({ preventScroll: true });
    };
    const go = (k) => { touched(); if (isOpen) close(); play(mod(k)); };
    api.current = {
      go,
      step: (d) => go(current + d),
      reveal, close,
      pick: (k) => { if (dragged) return; if (k === current && s.cam > 0.6) reveal(); else go(k); },
      pause: () => { isPaused = !isPaused; setPaused(isPaused); idleUntil = 0; if (isPaused) tl?.pause(); else if (tl?.paused()) tl.play(); else autoplay(); },
    };

    const quick = (key) => gsap.quickTo(s, key, { duration: 0.7, ease: 'power3', onUpdate: draw });
    const leanX = quick('px'), leanY = quick('py');
    const down = (e) => {
      dragged = false;
      if (e.button || e.target.closest('.sc-controls, .sc-copy a, .sc-copy button')) return;
      drag = { id: e.pointerId, x: e.clientX, pos: s.pos, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
    };
    const move = (e) => {
      if (!drag) {
        if (e.pointerType === 'mouse' && !reduced) { leanX(e.clientX / W - 0.5); leanY((e.clientY - stage.getBoundingClientRect().top) / H - 0.5); }
        return;
      }
      if (e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!dragged) {
        if (Math.abs(dx) < 8) return;
        dragged = true; touched();
        tl?.kill(); waiting?.kill();
        stage.setPointerCapture(e.pointerId);
        stage.classList.add('is-dragging');
        drag.pos = s.pos; s.spread = 1;
        gsap.to(s, { cam: 0, duration: reduced ? 0 : 0.35, ease: 'power2.out', onUpdate: draw });
      }
      s.pos = drag.pos - dx / gap;
      const dt = e.timeStamp - drag.lastT;
      if (dt > 0) drag.v = mix(drag.v, (e.clientX - drag.lastX) / dt, 0.4);
      drag.lastX = e.clientX; drag.lastT = e.timeStamp;
      draw();
    };
    const up = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { v, lastT } = drag;
      drag = null;
      if (!dragged) return;
      stage.classList.remove('is-dragging');
      touched();
      gsap.killTweensOf(s, 'cam');
      play(mod(s.pos - (e.timeStamp - lastT < 80 ? gsap.utils.clamp(-3, 3, (v * 170) / gap) : 0)));
    };
    const key = (e) => {
      if (!onScreen || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input, select, textarea, dialog, [contenteditable]')) return;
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
    stage.addEventListener('pointerdown', down);
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    addEventListener('keydown', key);
    setPaused(reduced);
    play(START, true);

    return () => {
      seen.disconnect(); size.disconnect();
      gsap.ticker.remove(paint);
      tl?.kill(); waiting?.kill(); gsap.killTweensOf(s);
      stage.removeEventListener('pointerdown', down);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerup', up);
      stage.removeEventListener('pointercancel', up);
      removeEventListener('keydown', key);
    };
  }, []);

  const pickFromList = (k) => { api.current.go(k); root.current.scrollIntoView({ block: 'start' }); };

  return (
    <div className="sc" ref={root} style={{ '--c': p.c }}>
      <section className="sc-stage" aria-roledescription="carousel" aria-label="Our products" inert={open}>
        <div className="sc-slab" />
        <span className="sc-wide" aria-hidden="true">Our range</span>
        <span className="sc-word" style={{ '--n': Math.max(5, p.word.length) }} aria-hidden="true">{p.word}</span>
        {RANGE.map((r, k) => (
          <button key={r.id} type="button" className={`sc-item${r.img ? '' : ' is-label'}`} style={r.img ? undefined : { '--k': r.c }} tabIndex={k === i ? 0 : -1}
            aria-label={k === i ? `Look inside ${r.name}` : `Show ${r.name}`} onClick={() => api.current.pick(k)}>
            {r.img ? (
              <>
                <i className="sc-shadow" />
                <img className="sc-soft" src={pic('b', r.img)} alt="" draggable="false" decoding="async" />
                <img className="sc-sharp" src={pic('s', r.img)} alt="" draggable="false" decoding="async" />
              </>
            ) : (
              <span className="sc-label"><b>{r.name}</b><span>{r.dir === 'Export' ? 'Product of India' : r.origin}</span></span>
            )}
          </button>
        ))}
        {p.img ? <img className="sc-fore" src={pic('b', p.img)} alt="" draggable="false" /> : <span className="sc-fore" />}
        <div className="sc-copy" aria-live={paused ? 'polite' : 'off'}>
          <h2>{p.name}</h2>
          <p>{p.note}</p>
          <div className="sc-actions">
            <a href="#contact">Request a quote</a>
            <button type="button" onClick={() => api.current.reveal()}>Look inside</button>
          </div>
        </div>
        <div className="sc-controls">
          <span className="sc-count">{i + 1} of {N}</span>
          <button type="button" onClick={() => api.current.step(-1)} aria-label="Previous product"><Icon d="M15 5l-7 7 7 7" /></button>
          <button type="button" onClick={() => api.current.pause()} aria-label={paused ? 'Play the product tour' : 'Pause the product tour'}><Icon d={paused ? 'M8 5l11 7-11 7z' : 'M9 5v14M15 5v14'} /></button>
          <button type="button" onClick={() => api.current.step(1)} aria-label="Next product"><Icon d="M9 5l7 7-7 7" /></button>
        </div>
      </section>

      <section className={`sc-scene${p.scene ? '' : ' is-plain'}`} aria-label={`${p.name}, details`} inert={!open}>
        {open && p.scene && <img src={p.scene} alt="" />}
        <div className="sc-facts">
          <h2>{p.name}</h2>
          <p>{p.note}</p>
          <dl>
            {[['Type', p.type], ['Origin', p.origin], ['Usual season', p.season], ['Packing', p.pack]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <div className="sc-actions">
            <a href="#contact">Request a quote</a>
            <button type="button" className="sc-back" onClick={() => api.current.close()}>Back to the line-up</button>
          </div>
        </div>
      </section>

      <section className="sc-range wrap" aria-labelledby="scRange">
        <h2 id="scRange">The full range</h2>
        <div className="sc-cols">
          {[['Export', 'Export from India'], ['Import', 'Import into India']].map(([dir, title]) => (
            <div key={dir}>
              <h3>{title}</h3>
              <dl>
                {[...new Set(RANGE.filter((r) => r.dir === dir).map((r) => r.cat))].map((cat) => (
                  <div key={cat}>
                    <dt>{cat}</dt>
                    <dd>{RANGE.map((r, k) => r.dir === dir && r.cat === cat && <button key={r.id} type="button" onClick={() => pickFromList(k)} aria-current={k === i || undefined}>{r.name}</button>)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
