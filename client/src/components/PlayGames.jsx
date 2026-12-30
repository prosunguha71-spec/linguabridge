import { useEffect, useState } from 'react';
import '../play.css';

const mix = (list) => [...list].sort(() => Math.random() - 0.5);

export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 60 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, background: `hsl(${i * 47}, 90%, 60%)`, animationDelay: `${(i % 12) / 8}s` }} />
      ))}
    </div>
  );
}

export function PlayGame({ words, kind, say, onDone }) {
  const [shown] = useState(() => mix(words));
  const [targets] = useState(() => mix(words));
  const [found, setFound] = useState(0);
  const [oops, setOops] = useState('');
  const target = targets[found];

  useEffect(() => {
    if (target) say(`Tap the ${target.word}`);
    else say('Hooray! You did it!');
  }, [found]);

  function tap(w) {
    if (w.word === target.word) { setOops(''); setFound(found + 1); }
    else { setOops(w.word); say(`That is the ${w.word}. Try again`); }
  }

  return (
    <div>
      <div className="fox-friend">{'\u{1F98A}'}</div>
      <p className="fox-says" aria-live="polite">
        {!target ? 'Hooray! You did it!' : oops ? `That is the ${oops}. Find the ${target.word}!` : `Can you tap the ${target.word}?`}
      </p>
      <div className={`play-field kind${kind}`}>
        {shown.map((w, i) => (
          <button key={w.word} type="button" aria-label={w.word}
            className={`toy ${targets.findIndex((t) => t.word === w.word) < found ? 'popped' : ''}`}
            style={{ animationDelay: `${i * -0.6}s` }} onClick={() => target && tap(w)}>{w.pic}</button>
        ))}
        {!target && <><Confetti /><button type="button" onClick={onDone}>Next</button></>}
      </div>
    </div>
  );
}
