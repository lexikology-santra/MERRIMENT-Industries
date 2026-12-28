import { useEffect, useState } from 'react';
import './story.css';

let played = false; // once per page load: every reload shows it, moving around the site does not
const due = () => !played && !matchMedia('(prefers-reduced-motion: reduce)').matches;

// The opening advertisement: about 3.5 s, skippable by click or any key.
export default function Intro() {
  const [on, setOn] = useState(due);

  useEffect(() => {
    if (!on) return undefined;
    played = true;
    const done = () => setOn(false);
    const timer = setTimeout(done, 3600);
    addEventListener('keydown', done);
    return () => { clearTimeout(timer); removeEventListener('keydown', done); };
  }, [on]);

  if (!on) return null;
  return (
    <div className="intro" onClick={() => setOn(false)}>
      <span className="intro-mark" aria-hidden="true" />
      <p className="intro-name" aria-label="Merriment Industries">
        {['Merriment', 'Industries'].map((word) => <span className="intro-word" data-word={word} key={word} aria-hidden="true">{word}</span>)}
      </p>
    </div>
  );
}
