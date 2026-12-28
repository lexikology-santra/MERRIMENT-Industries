import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './story.css';

gsap.registerPlugin(ScrollTrigger);

const IMG = '/images/story/';
const MARKETS = 'the UAE, Oman, Vietnam, Tanzania and the UK';
// Supplied by the client; not derived from anything in this repository.
const STATS = [['2,500+', 'shipments per month'], ['8+', 'years of experience'], ['98.6%', 'on-time delivery']];
const PACK = ['box-open', 'pack-half', 'pack-full', 'pack-closing', 'pack-closed'];

const Pic = ({ name, ...props }) => <img src={`${IMG}${name}.webp`} alt="" {...props} />;
const Figure = ({ i, className }) => (
  <p className={`st-figure ${className}`}><strong>{STATS[i][0]}</strong><span>{STATS[i][1]}</span></p>
);
const Stats = () => (
  <dl className="st-stats">
    {STATS.map(([n, label]) => <div key={label}><dt>{label}</dt><dd>{n}</dd></div>)}
  </dl>
);

function Hero({ onSkip }) {
  return (
    <>
      <h1>Taking Indian farmers to global markets</h1>
      <p>We train and equip farmers, then take their produce to buyers around the world.</p>
      <p className="st-mission">Our mission: to become India’s largest agri-tech company.</p>
      <div className="st-cta">
        <a className="btn btn-primary" href="#products">See our produce</a>
        <a className="btn btn-light" href="#contact">Request a quote</a>
        {onSkip && <button type="button" className="st-skip" onClick={onSkip}>Skip the story</button>}
      </div>
    </>
  );
}

// Three layers that move at different speeds, which is what gives the first screen its depth.
const Layers = () => (
  <>
    <Pic name="hero-field" className="st-field" />
    <Pic name="hero-farmers" className="st-people" alt="Farmers standing together with their arms crossed (AI-generated picture)" />
    <Pic name="hero-leaves" className="st-leaves" />
  </>
);

// Reduced motion: the same story as still pictures.
function Stills() {
  return (
    <div className="st-stills">
      <section className="st-still-hero"><Layers /><div className="st-copy"><Hero /></div></section>
      <section className="st-still dark"><div className="st-photo"><Pic name="box-open" loading="lazy" /><Figure i={0} className="st-in-box" /></div></section>
      <section className="st-still dark"><div className="st-copy"><h2>Packed with care</h2></div><Pic name="pack-full" loading="lazy" /></section>
      <section className="st-still dark"><div className="st-photo"><Pic name="container-top" loading="lazy" /><Figure i={2} className="st-on-top" /></div></section>
      <section className="st-still field"><div className="st-copy"><h2>By sea</h2><p>Bound for {MARKETS}.</p></div><Pic name="ship" loading="lazy" /></section>
      <section className="st-still field"><div className="st-copy"><h2>Ready for global markets</h2></div><Stats /><Pic name="plane" loading="lazy" /></section>
    </div>
  );
}

// Builds the scrubbed timeline. Everything is measured now, so a resize rebuilds it.
function build(root) {
  const q = gsap.utils.selector(root);
  const el = (s) => q(s)[0];
  const stage = el('.st-stage');
  const W = stage.clientWidth;
  const H = stage.clientHeight;

  // Where the lifted container has to land: the empty slot on the ship.
  const ship = el('.st-ship');
  const hold = el('.st-hold');
  const lift = el('.st-lift');
  const slot = {
    x: ship.offsetLeft + hold.offsetLeft + hold.offsetWidth / 2 - (lift.offsetLeft + lift.offsetWidth / 2),
    y: ship.offsetTop + hold.offsetTop + hold.offsetHeight / 2 - (lift.offsetTop + lift.offsetHeight / 2),
    scale: hold.offsetWidth / lift.offsetWidth,
  };
  const lid = el('.st-box').offsetWidth * 0.45; // width of the sealed lid on screen
  const top = el('.st-top');
  const spreader = el('.st-spreader');

  gsap.set(q('.st-box, .st-shot, .st-figure, .st-top, .st-port, .st-sea, .st-lift, .st-spreader, .st-drift .st-hull, .st-hold, .st-plane, .st-cap:not(.st-hero)'), { autoAlpha: 0 });
  gsap.set(ship, { autoAlpha: 0 });

  const tl = gsap.timeline({
    defaults: { ease: 'power2.inOut', immediateRender: false },
    scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.8 },
  });
  const show = (target, at, duration = 2, from = {}) => tl.fromTo(target, { autoAlpha: 0, ...from }, { autoAlpha: 1, x: 0, y: 0, duration }, at);
  const hide = (target, at, duration = 1.5) => tl.fromTo(target, { autoAlpha: 1 }, { autoAlpha: 0, duration }, at);
  const colour = (from, to, at) => tl.fromTo(stage, { backgroundColor: from }, { backgroundColor: to, duration: 4, ease: 'none' }, at);
  const caption = (name, from, to) => { show(el(name), from, 1.5); if (to) hide(el(name), to); };

  // 01 hero: the camera walks in, each layer at its own speed
  tl.fromTo(el('.st-field'), { scale: 1 }, { scale: 1.16, duration: 9, ease: 'none' }, 0);
  tl.fromTo(el('.st-people'), { scale: 1, y: 0 }, { scale: 1.12, y: H * 0.04, duration: 9, ease: 'none' }, 0);
  tl.fromTo(el('.st-leaves'), { scale: 1, y: 0 }, { scale: 1.5, y: H * 0.18, duration: 9, ease: 'none' }, 0);
  hide(el('.st-hero'), 2.5, 2.5);
  hide(el('.st-scene'), 7, 2.5);

  // 02 the open box, 03 packing
  const [open, ...packing] = q('.st-shot');
  show(el('.st-box'), 9, 2);
  show(open, 9, 0.1);
  tl.fromTo(el('.st-box'), { scale: 1.16 }, { scale: 1, duration: 8, ease: 'power3.out' }, 9);
  show(el('.st-in-box'), 12, 2, { y: 30 });
  hide(el('.st-in-box'), 21, 1.5);
  // Each photograph fades in over the one before, which stays put, so nothing shows through.
  packing.forEach((shot, i) => show(shot, [23, 29, 35, 40][i], 2.5));
  tl.fromTo(el('.st-box'), { scale: 1 }, { scale: 1.06, duration: 16, ease: 'none' }, 23);

  // 04 the box becomes a container
  tl.fromTo(el('.st-box'), { scale: 1.06 }, { scale: 0.86, duration: 3 }, 44);
  hide(el('.st-box'), 45.5, 2);
  tl.fromTo(top, { autoAlpha: 0, scale: lid / top.offsetWidth }, { autoAlpha: 1, scale: 1, duration: 3.5 }, 45);
  show(el('.st-on-top'), 49, 2, { y: 30 });
  hide(el('.st-on-top'), 55, 1.2);

  // 05 port: tip to the side view, crane takes it to the ship
  show(el('.st-port'), 55, 3);
  tl.fromTo(top, { scaleY: 1 }, { scaleY: 0.06, duration: 1.5, ease: 'power2.in' }, 56);
  tl.set(top, { autoAlpha: 0 }, 57.5);
  tl.set(lift, { autoAlpha: 1 }, 57.5);
  tl.fromTo(el('.st-cargo'), { scaleY: 0.1 }, { scaleY: 1, duration: 1.5, ease: 'power2.out' }, 57.5);
  tl.set(spreader, { autoAlpha: 1 }, 58.5);
  tl.fromTo(spreader, { y: -H }, { y: 0, duration: 3.5, ease: 'power3.out' }, 58.5);
  tl.fromTo(lift, { x: 0, y: 0, scale: 1 }, { y: -H * 0.2, scale: slot.scale * 2, duration: 3.5 }, 62);
  tl.set(ship, { autoAlpha: 1 }, 62.5);
  show(el('.st-drift .st-hull'), 62.5, 1);
  tl.fromTo(ship, { x: -W }, { x: 0, duration: 6, ease: 'power3.out' }, 62.5);
  tl.fromTo(lift, { x: 0, y: -H * 0.2, scale: slot.scale * 2 }, { ...slot, duration: 5 }, 68);
  tl.set(el('.st-hold'), { autoAlpha: 1 }, 73.2);
  tl.set(el('.st-cargo'), { autoAlpha: 0 }, 73.25);
  tl.fromTo(spreader, { y: 0 }, { y: -H * 6, duration: 2.5, ease: 'power2.in' }, 73.5);
  tl.set(lift, { autoAlpha: 0 }, 76);

  // out to open sea
  show(el('.st-sea'), 75, 3);
  hide(el('.st-port'), 76, 2.5);
  colour('#070707', '#f2e8c4', 74);
  caption('.st-c-ship', 77.5, 83);
  tl.fromTo(el('.st-drift'), { x: 0 }, { x: W * 0.05, duration: 8, ease: 'none' }, 76);

  // 06 ship becomes plane, plane leaves
  const plane = el('.st-plane');
  tl.set(plane, { autoAlpha: 1 }, 84);
  tl.fromTo(stage, { '--wipe': -12 }, { '--wipe': 112, duration: 5, ease: 'power1.inOut' }, 84);
  tl.fromTo(el('.st-drift'), { y: 0 }, { y: -H * 0.14, duration: 5 }, 84);
  tl.fromTo(plane, { x: 0, y: H * 0.06 }, { x: 0, y: -H * 0.08, duration: 5 }, 84);
  hide(el('.st-sea'), 87, 4);
  tl.set(ship, { autoAlpha: 0 }, 89.2);
  tl.fromTo(plane, { x: 0, y: -H * 0.08 }, { x: W * 1.05, y: -H * 0.3, duration: 5, ease: 'power2.in' }, 90);
  caption('.st-c-plane', 94);

  // the three figures count up from zero each time the screen arrives
  const numbers = q('.st-c-plane dd').map((dd, i) => {
    const [, target, suffix] = STATS[i][0].match(/^([\d,.]+)(.*)$/);
    const value = Number(target.replace(/,/g, ''));
    const digits = (target.split('.')[1] || '').length;
    const text = (p) => (value * p).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }) + suffix;
    dd.textContent = text(0);
    return (p) => { dd.textContent = text(p); };
  });
  const count = { p: 0 };
  const counting = gsap.to(count, { p: 1, duration: 2.2, ease: 'power2.out', paused: true, onUpdate: () => numbers.forEach((set) => set(count.p)) });
  tl.call(() => counting.restart(), null, 94.5);
  tl.to({}, { duration: 0.1 }, 108);

  // one more scroll and the screen lifts away
  const shutter = gsap.to(stage, { yPercent: -101, duration: 1.1, ease: 'power3.inOut', paused: true });
  ScrollTrigger.create({
    trigger: root,
    start: 'bottom bottom-=2',
    end: 'max',
    onEnter: () => { shutter.play(); document.body.classList.add('film-done'); },
    onLeaveBack: () => { shutter.reverse(); document.body.classList.remove('film-done'); },
  });
}

export default function Story() {
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const root = useRef(null);

  useEffect(() => {
    if (still) return undefined;
    // the navigation stays away until the film has lifted
    document.body.classList.add('has-film');
    // unpack the film's pictures up front, so none is decoded in the middle of a scroll
    root.current?.querySelectorAll('img').forEach((img) => img.decode().catch(() => {}));
    let context = gsap.context(() => build(root.current), root);
    let width = innerWidth;
    let timer;
    // Only a width change rebuilds: phone address bars change the height while scrolling.
    const resize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (innerWidth === width) return;
        width = innerWidth;
        context.revert();
        context = gsap.context(() => build(root.current), root);
      }, 200);
    };
    addEventListener('resize', resize);
    return () => { clearTimeout(timer); removeEventListener('resize', resize); context.revert(); document.body.classList.remove('has-film', 'film-done'); };
  }, [still]);

  if (still) return <Stills />;

  const skip = () => document.getElementById('what-we-do')?.scrollIntoView();

  return (
    <section className="st" ref={root} aria-label="From our farmers to global markets">
      <div className="st-stage">
        <div className="st-scene"><Layers /></div>

        <div className="st-box">
          {PACK.map((name) => <Pic className="st-shot" name={name} key={name} />)}
          <Figure i={0} className="st-in-box" />
        </div>

        <div className="st-port"><Pic name="port" /></div>
        <div className="st-sea"><Pic name="sea" /></div>

        <div className="st-top">
          <Pic name="container-top" />
          <Figure i={2} className="st-on-top" />
        </div>

        <div className="st-drift">
          <div className="st-ship">
            <Pic name="ship" className="st-hull" />
            <Pic name="container" className="st-hold" />
          </div>
        </div>

        <div className="st-lift">
          <Pic name="container" className="st-cargo" />
          <div className="st-spreader"><Pic name="spreader" /></div>
        </div>

        <Pic name="plane" className="st-plane" />

        <div className="st-cap st-hero"><Hero onSkip={skip} /></div>
        <div className="st-cap st-c-ship"><h2>By sea</h2><p>Bound for {MARKETS}.</p></div>
        <div className="st-cap st-c-plane">
          <h2>Ready for global markets</h2>
          <Stats />
          <div className="st-cta"><a className="btn btn-primary" href="#contact">Request a quote</a></div>
        </div>
      </div>
    </section>
  );
}
