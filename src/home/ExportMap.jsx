import { useEffect, useRef, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';

// [ISO numeric id, name, longitude, latitude, label offset]
const HOME = [73, 19];
const MARKETS = [
  ['784', 'United Arab Emirates', 54.4, 24.3, [-6, -16]],
  ['512', 'Oman', 56.5, 21, [-8, 30]],
  ['704', 'Vietnam', 106.5, 15.5, [0, 32]],
  ['834', 'Tanzania', 35, -6.5, [0, 34]],
  ['826', 'United Kingdom', -2, 53.5, [0, -18]],
];

const projection = geoNaturalEarth1().fitSize([1000, 500], { type: 'MultiPoint', coordinates: [[-16, 61], [118, -16], [-16, -16], [118, 61]] });
const path = geoPath(projection);
const LANDS = feature(world, world.objects.countries).features;
const at = (lon, lat) => projection([lon, lat]);
const arc = (lon, lat) => {
  const [ax, ay] = at(...HOME);
  const [bx, by] = at(lon, lat);
  return `M${ax},${ay} Q${(ax + bx) / 2},${(ay + by) / 2 - Math.hypot(bx - ax, by - ay) * 0.28} ${bx},${by}`;
};

// The routes draw out from India when the map comes into view.
export default function ExportMap() {
  const root = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { threshold: 0.35 });
    watch.observe(root.current);
    return () => watch.disconnect();
  }, []);

  const [hx, hy] = at(...HOME);
  return (
    <section ref={root} className={`hm-markets${seen ? ' is-seen' : ''}`}>
      <div className="wrap">
        <h2>Where we export today</h2>
        <svg viewBox="0 0 1000 500" role="img" aria-label={`Map of export routes from India to ${MARKETS.map((m) => m[1]).join(', ')}`}>
          {LANDS.map((land, i) => (
            <path key={i} className={land.id === '356' ? 'is-home' : MARKETS.some((m) => m[0] === land.id) ? 'is-market' : undefined} d={path(land)} />
          ))}
          {MARKETS.map(([id, , lon, lat], i) => <path key={id} className="route" pathLength="1" d={arc(lon, lat)} style={{ transitionDelay: `${i * 0.22}s` }} />)}
          {MARKETS.map(([id, name, lon, lat, [dx, dy]]) => {
            const [x, y] = at(lon, lat);
            return <g key={id}><circle cx={x} cy={y} r="5" /><text x={x + dx} y={y + dy}>{name}</text></g>;
          })}
          <circle className="hub" cx={hx} cy={hy} r="8" />
          <text x={hx + 14} y={hy + 6}>India</text>
        </svg>
        <ul>{MARKETS.map((m) => <li key={m[0]}>{m[1]}</li>)}</ul>
      </div>
    </section>
  );
}
