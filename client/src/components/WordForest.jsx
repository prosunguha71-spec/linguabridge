import '../forest.css';

export default function WordForest({ levels, say, onBack }) {
  const total = levels.reduce((n, l) => n + l.words.length, 0);
  return (
    <div className="panel wide levels-card" style={{ textAlign: 'center' }}>
      <h2>My word forest</h2>
      <p>{total ? `You have grown ${total} words! Tap one to hear it.` : 'Finish Level 1 to plant your first words.'}</p>
      <div className="forest">
        <span className="sun" aria-hidden="true">{'\u2600\uFE0F'}</span>
        {levels.map((l) => (
          <div key={l.title} className="grove">
            <span className="tree" aria-hidden="true">{'\u{1F333}'}</span>
            {l.words.map((w, i) => (
              <button key={w.word} type="button" className="plant" aria-label={w.word}
                style={{ animationDelay: `${i * -0.5}s` }} onClick={() => say(w.word)}>{w.pic}</button>
            ))}
          </div>
        ))}
        <span className="friend" aria-hidden="true">{'\u{1F98A}'}</span>
      </div>
      <p><button type="button" onClick={onBack}>Back to levels</button></p>
    </div>
  );
}
