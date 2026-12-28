import { useEffect, useRef, useState } from 'react';
import './three.css';

const FRAMES = 100;
const src = (i) => `/cgi/f${String(i + 1).padStart(3, '0')}.webp`;
const CAPTIONS = [
  ['Grown by our farmers', 'It starts in the field, with the people who grow it.'],
  ['Sorted by grade', 'Each kind is graded before it goes in the crate.'],
  ['Packed for the journey', 'Ready for the UAE, Oman, Vietnam, Tanzania and the UK.'],
];

// A Cycles-rendered shot (tools/render_harvest.py), played frame by frame as the visitor scrolls.
export default function Harvest() {
  const root = useRef(null);
  const canvas = useRef(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const images = [];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let shown = -1, want = still ? FRAMES - 1 : 0, raf = 0, position = want;

    const draw = () => {
      // Nearest frame that has arrived, so a slow connection still shows motion.
      let i = Math.round(position);
      while (i > 0 && !images[i]?.complete) i--;
      const img = images[i];
      const c = canvas.current;
      if (!img?.naturalWidth || !c) return;
      const w = Math.round(c.clientWidth * Math.min(devicePixelRatio, 2));
      const h = Math.round(c.clientHeight * Math.min(devicePixelRatio, 2));
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; shown = -1; }
      if (i === shown) return;
      // Cover, but never crop the crate off a tall phone screen.
      const scale = Math.max(h / img.height, w / img.width);
      const fit = Math.min(scale, (w / img.width) * 1.35);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#1c120c';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, (w - img.width * fit) / 2, (h - img.height * fit) / 2, img.width * fit, img.height * fit);
      shown = i;
    };
    const tick = () => {
      position += (want - position) * 0.16;
      draw();
      raf = Math.abs(want - position) > 0.05 ? requestAnimationFrame(tick) : 0;
    };
    const onScroll = () => {
      const r = root.current.getBoundingClientRect();
      const p = still ? 1 : Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      want = p * (FRAMES - 1);
      setStep(p < 0.33 ? 0 : p < 0.72 ? 1 : 2);
      if (!raf) raf = requestAnimationFrame(tick);
    };
    for (let i = still ? FRAMES - 1 : 0; i < FRAMES; i++) {
      images[i] = new Image();
      images[i].onload = () => { shown = -1; draw(); };
      images[i].src = src(i);
    }
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    onScroll();
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); };
  }, []);

  return (
    <section className="d3 cgi" ref={root} aria-label="Fruit and vegetables pouring into an export crate">
      <div className="d3-stage">
        <canvas ref={canvas} />
        <div className="d3-cap" key={step}>
          <h2>{CAPTIONS[step][0]}</h2>
          <p>{CAPTIONS[step][1]}</p>
        </div>
      </div>
    </section>
  );
}
