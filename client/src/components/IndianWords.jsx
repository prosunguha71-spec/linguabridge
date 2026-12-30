import { useEffect, useState } from 'react';
import { Confetti } from './PlayGames';

const LANGS = {
  hi: { name: 'Hindi', code: 'hi-IN' },
  bn: { name: 'Bengali', code: 'bn-IN' },
};

// picture | Hindi | how to say it | Bengali | how to say it
const TOPICS = Object.entries({
  Animals: ['🐶|कुत्ता|kutta|কুকুর|kukur', '🐱|बिल्ली|billi|বিড়াল|biral', '🐮|गाय|gaay|গরু|goru', '🐟|मछली|machhli|মাছ|machh', '🐦|चिड़िया|chidiya|পাখি|pakhi'],
  Fruit: ['🍎|सेब|seb|আপেল|apel', '🍌|केला|kela|কলা|kola', '🍇|अंगूर|angoor|আঙুর|angur', '🥭|आम|aam|আম|aam', '🍊|संतरा|santara|কমলালেবু|komolalebu'],
  Colours: ['🔴|लाल|laal|লাল|lal', '🔵|नीला|neela|নীল|neel', '🟢|हरा|hara|সবুজ|shobuj', '🟡|पीला|peela|হলুদ|holud', '⚫|काला|kaala|কালো|kalo'],
  Body: ['👁️|आँख|aankh|চোখ|chokh', '👂|कान|kaan|কান|kaan', '👃|नाक|naak|নাক|naak', '👄|मुँह|munh|মুখ|mukh', '✋|हाथ|haath|হাত|haat'],
  Home: ['🏠|घर|ghar|বাড়ি|bari', '🚪|दरवाज़ा|darwaza|দরজা|dorja', '🛏️|बिस्तर|bistar|বিছানা|bichhana', '🪑|कुर्सी|kursi|চেয়ার|cheyar', '🪟|खिड़की|khidki|জানালা|janala'],
});

const mix = (list) => [...list].sort(() => Math.random() - 0.5);

function words(rows, lang) {
  return rows.map((row) => {
    const p = row.split('|');
    return lang === 'hi'
      ? { pic: p[0], word: p[1], sound: p[2] }
      : { pic: p[0], word: p[3], sound: p[4] };
  });
}

function say(text, code) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = code;
  u.rate = 0.8;
  window.speechSynthesis.speak(u);
}

function Game({ list, code, onDone }) {
  const [shown] = useState(() => mix(list));
  const [targets] = useState(() => mix(list));
  const [found, setFound] = useState(0);
  const [wrong, setWrong] = useState(false);
  const target = targets[found];

  useEffect(() => {
    if (target) say(target.word, code);
  }, [found]);

  function tap(w) {
    if (!target) return;
    if (w === shown.find((x) => x.word === target.word)) {
      setWrong(false);
      setFound(found + 1);
    } else {
      setWrong(true);
      say(target.word, code);
    }
  }

  return (
    <div>
      <div className="fox-friend">🦊</div>
      <p className="fox-says" aria-live="polite">
        {!target ? 'Hooray! You did it!' : `${wrong ? 'Try again. ' : ''}Tap: ${target.word} (${target.sound})`}
      </p>
      <div className="play-field kind0">
        {shown.map((w, i) => (
          <button key={w.word} type="button" aria-label={w.pic}
            className={`toy ${targets.indexOf(targets.find((t) => t.word === w.word)) < found ? 'popped' : ''}`}
            style={{ animationDelay: `${i * -0.6}s` }} onClick={() => tap(w)}>{w.pic}</button>
        ))}
      </div>
      {target
        ? <button type="button" onClick={() => say(target.word, code)}>🔊 Hear it again</button>
        : <><Confetti /><button type="button" onClick={onDone}>Play more</button></>}
    </div>
  );
}

export default function IndianWords({ onBack }) {
  const [lang, setLang] = useState('hi');
  const [topic, setTopic] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [title, rows] = TOPICS[topic];
  const list = words(rows, lang);
  const { code } = LANGS[lang];

  return (
    <div className="panel wide levels-card" style={{ textAlign: 'center' }}>
      <h2>Learn {LANGS[lang].name}: {title}</h2>
      {playing ? (
        <Game key={lang + topic} list={list} code={code} onDone={() => setPlaying(false)} />
      ) : (
        <>
          <p>
            {Object.entries(LANGS).map(([id, l]) => (
              <button key={id} type="button" className={id === lang ? 'current' : ''} onClick={() => setLang(id)}>{l.name}</button>
            ))}
          </p>
          <p>
            {TOPICS.map(([name], i) => (
              <button key={name} type="button" className={i === topic ? 'current' : ''} onClick={() => setTopic(i)}>{name}</button>
            ))}
          </p>
          {list.map((w) => (
            <p key={w.word}>
              <span style={{ fontSize: 44 }}>{w.pic}</span>{' '}
              <button type="button" lang={lang} onClick={() => say(w.word, code)}>🔊 {w.word} ({w.sound})</button>
            </p>
          ))}
          <button type="button" className="current" onClick={() => setPlaying(true)}>Play the game</button>
        </>
      )}
      <p><button type="button" onClick={playing ? () => setPlaying(false) : onBack}>Back</button></p>
    </div>
  );
}
