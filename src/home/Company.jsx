import './home.css';

const HISTORY = [
  ['One World', 'Our first organisation, working in education and international exchange.'],
  ['Merriment Engineers', 'Steel structure design and detailing, exported to clients abroad.'],
  ['Import and export', 'Agricultural trade grows alongside the engineering business.'],
  ['18 February 2026', 'Merriment Industries Private Limited is incorporated, registered with ROC Mumbai.'],
];

const LEADERS = [
  ['Mohammed Bilal Mohammed Nawaz', 'Director. Civil engineer and entrepreneur.', 'bilal'],
  ['Khan Alina Kulsum Munawar Khan', 'Director. Civil engineer and BIM professional.', 'alina'],
];

export default function Company() {
  return (
    <div className="wrap co">
      <h1>Our company</h1>
      <p className="co-lead">Merriment Industries is one company with three areas of work. Agriculture leads it, alongside engineering services and education and diplomacy.</p>

      <h2 id="sec-history">Our history</h2>
      <ol className="co-history">
        {HISTORY.map(([when, text]) => <li key={when}><h3>{when}</h3><p>{text}</p></li>)}
      </ol>

      <h2 id="sec-leadership">Our leadership</h2>
      <div className="co-leaders">
        {LEADERS.map(([name, role, photo]) => (
          <figure key={name}>
            <img src={`/images/company/${photo}.webp`} alt={name} loading="lazy" />
            <figcaption><h3>{name}</h3><p>{role}</p></figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
