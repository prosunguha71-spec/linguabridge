import '../levels.css';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { supabase } from '../services/supabase';

const LEVELS = [
  ['Animals', '🐶 dog,🐱 cat,🐮 cow,🐟 fish,🐦 bird'],
  ['Fruit', '🍎 apple,🍌 banana,🍇 grapes,🥭 mango,🍊 orange'],
  ['Colours', '🔴 red,🔵 blue,🟢 green,🟡 yellow,⚫ black'],
  ['Body', '👁️ eye,👂 ear,👃 nose,👄 mouth,✋ hand'],
  ['Home', '🏠 house,🚪 door,🛏️ bed,🪑 chair,🪟 window'],
  ['School', '📕 book,✏️ pencil,🎒 bag,📏 ruler,🏫 school'],
  ['Food', '🍚 rice,🥛 milk,🥚 egg,🍞 bread,💧 water'],
  ['Nature', '☀️ sun,🌙 moon,⭐ star,🌳 tree,🌸 flower'],
  ['Travel', '🚗 car,🚌 bus,🚆 train,✈️ plane,🚲 bicycle'],
  ['Actions', '🏃 run,😴 sleep,🍽️ eat,📖 read,🎤 sing'],
  ['Clothes', '👕 shirt,👖 trousers,👗 dress,👟 shoe,🧢 cap'],
  ['Weather', '🌧️ rain,☁️ cloud,❄️ snow,🌈 rainbow,🔥 fire'],
  ['Wild animals', '🦁 lion,🐯 tiger,🐘 elephant,🐒 monkey,🐻 bear'],
  ['Things', '⚽ ball,🔑 key,📱 phone,⏰ clock,☂️ umbrella'],
  ['Vegetables', '🥕 carrot,🥔 potato,🍅 tomato,🧅 onion,🌽 corn'],
].map(([title, list]) => ({
  title,
  words: list.split(',').map((w) => {
    const [pic, word] = w.split(' ');
    return { pic, word };
  }),
}));

const shuffle = (list) => [...list].sort(() => Math.random() - 0.5);

function say(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = 0.8;
  window.speechSynthesis.speak(u);
}

function makeQuestions(words, count) {
  return shuffle(words).slice(0, count).map((w) => ({
    ...w,
    options: shuffle([w, ...shuffle(words.filter((x) => x !== w)).slice(0, 2)]),
  }));
}

function Fox({ text }) {
  return (
    <div aria-live="polite">
      <div style={{ fontSize: 80, display: 'inline-block', animation: 'hop 1.5s ease-in-out infinite' }}>🦊</div>
      <p style={{ background: '#fff4cc', border: '3px solid #ffc83d', borderRadius: 20, padding: '8px 16px', fontSize: 22 }}>
        {text}
      </p>
    </div>
  );
}

// Steps: a test after every 5 levels
const STEPS = [0, 1, 2, 3, 4, 'test1', 5, 6, 7, 8, 9, 'test2', 10, 11, 12, 13, 14, 'test3'];

export default function Levels() {
  const { profile } = useAuth();
  const key = 'levels-' + (profile?.id ?? 'me');
  const [done, setDone] = useState(() => Number(localStorage.getItem(key)) || 0);
  const [game, setGame] = useState(null);

  // Load saved stars; keep whichever is further, this device or the database
  useEffect(() => {
    if (!profile?.id) return;
    supabase.from('profiles').select('level_done').eq('id', profile.id).single()
      .then(({ data }) => {
        const local = Number(localStorage.getItem(key)) || 0;
        const best = Math.max(local, data?.level_done ?? 0);
        setDone(best);
        localStorage.setItem(key, best);
        if (data && best > data.level_done) save(best);
      });
  }, [profile?.id]);

  async function save(value) {
    const { error } = await supabase.from('profiles')
      .update({ level_done: value }).eq('id', profile.id);
    if (error) console.error('Could not save progress', error);
  }

  function open(index) {
    const step = STEPS[index];
    const isTest = typeof step !== 'number';
    const from = isTest ? (Number(step.slice(4)) - 1) * 5 : 0;
    const words = isTest
      ? LEVELS.slice(from, from + 5).flatMap((l) => l.words)
      : LEVELS[step].words;
    setGame({
      index, isTest, words,
      learning: !isTest,
      questions: makeQuestions(words, isTest ? 10 : 5),
      n: 0, score: 0, message: '',
    });
  }

  function answer(option) {
    const q = game.questions[game.n];
    const correct = option.word === q.word;
    say(correct ? 'Great job!' : `It was ${q.word}`);
    setGame({
      ...game,
      n: game.n + 1,
      score: game.score + (correct ? 1 : 0),
      message: correct ? '🎉 Great job!' : `It was "${q.word}". Keep going!`,
    });
  }

  function finish(passed) {
    if (passed && game.index >= done) {
      localStorage.setItem(key, game.index + 1);
      setDone(game.index + 1);
      if (profile?.id) save(game.index + 1);
    }
    setGame(null);
  }

  if (!game) {
    return (
      <div className="panel wide levels-card" style={{ textAlign: 'center' }}>
        <h2>🦊 Your English path</h2>
        <p>Finish a level to unlock the next one.</p>
        {STEPS.map((s, i) => (
          <p key={s}>
            <button className={i === done ? "current" : ""} disabled={i > done} onClick={() => open(i)} style={{ minWidth: 220 }}>
              {i < done ? '⭐ ' : i > done ? '🔒 ' : '▶ '}
              {typeof s === 'number' ? `Level ${s + 1}: ${LEVELS[s].title}` : `🏆 Test ${s.slice(4)}`}
            </button>
          </p>
        ))}
        <Link to="/lessons">Back to lessons</Link>
      </div>
    );
  }

  const q = game.questions[game.n];
  const total = game.questions.length;
  const passed = game.score >= Math.ceil(total * 0.8);

  return (
    <div className="panel wide levels-card" style={{ textAlign: 'center' }}>
      {game.learning ? (
        <>
          <Fox text="Hello! Tap a word to hear it." />
          {game.words.map((w) => (
            <p key={w.word}>
              <span style={{ fontSize: 48 }}>{w.pic}</span>{' '}
              <button onClick={() => say(w.word)}>🔊 {w.word}</button>
            </p>
          ))}
          <button onClick={() => setGame({ ...game, learning: false })}>I am ready!</button>
        </>
      ) : q ? (
        <>
          <p>Question {game.n + 1} of {total}</p>
          <div style={{ fontSize: 96 }}>{q.pic}</div>
          <Fox text={game.message || 'What is this?'} />
          {q.options.map((o) => (
            <p key={o.word}>
              <button onClick={() => answer(o)} style={{ minWidth: 180 }}>{o.word}</button>
            </p>
          ))}
        </>
      ) : (
        <>
          <h2>{passed ? '🏆 ' : ''}{game.score} out of {total}</h2>
          <Fox text={passed ? 'You did it! You have improved so much!' : 'Good try! Let us practise again.'} />
          <button onClick={() => finish(passed)}>Continue</button>
        </>
      )}
      <p><button onClick={() => setGame(null)}>Exit</button></p>
    </div>
  );
}

