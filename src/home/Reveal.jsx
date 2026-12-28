import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STOPS } from './Journey.jsx';
import './truck.css';

gsap.registerPlugin(ScrollTrigger);

// A full-height truck drives across the screen and leaves the next scene behind it.
export default function Reveal() {
  const root = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      root.current.classList.add('is-on');
      const truck = root.current.querySelector('.rv-truck');
      const width = () => truck.getBoundingClientRect().width; // SVG elements have no offsetWidth
      const tl = gsap.timeline({
        defaults: { ease: 'none', duration: 1 },
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true },
      });
      const scenes = gsap.utils.toArray('.rv-scene', root.current);
      // The reveal edge stays under the middle of the trailer.
      const wipe = (scene, x) => { scene.style.clipPath = `inset(0 ${Math.max(0, window.innerWidth - x - width() / 2)}px 0 0)`; };
      const drives = scenes.slice(1).map(() => {
        const drive = gsap.fromTo(truck, { x: () => -width() }, { x: () => window.innerWidth, ease: 'none', duration: 1, immediateRender: false });
        tl.add(drive).to({}, { duration: 0.3 });
        return drive;
      });
      // Clip from each drive's own progress, so a refresh or a fast scroll cannot leave a scene half set.
      const paint = () => drives.forEach((drive, i) => {
        const w = width();
        wipe(scenes[i + 1], -w + (window.innerWidth + w) * drive.progress());
      });
      tl.eventCallback('onUpdate', paint);
      paint();
      return () => { root.current?.classList.remove('is-on'); scenes.forEach((scene) => { scene.style.clipPath = ''; }); };
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="tk rv" ref={root} aria-label="The journey from farm to port">
      <div className="rv-stage">
        {STOPS.map((s) => (
          <figure className="rv-scene" key={s.name}>
            <img src={`/images/company/${s.img}.webp`} alt="" />
            <figcaption><h3>{s.name}</h3><p>{s.text}</p></figcaption>
          </figure>
        ))}
        <svg className="rv-truck" viewBox="0 0 620 420" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <rect x="0" y="20" width="440" height="330" rx="10" fill="#045A1C" />
          <path d="M70 250l80-170 70 105 70-105 80 170h-58l-30-68-62 95-62-95-30 68z" fill="#7BBF00" />
          <path d="M456 130h74l80 110v110H456z" fill="#7BBF00" />
          <path d="M476 152h44l50 72h-94z" fill="#E9F6FF" />
          <rect y="340" width="618" height="22" fill="#0E2415" />
          {[90, 190, 530].map((x) => <g key={x}><circle cx={x} cy="372" r="46" fill="#0E2415" /><circle cx={x} cy="372" r="18" fill="#fff" /></g>)}
        </svg>
      </div>
    </section>
  );
}
