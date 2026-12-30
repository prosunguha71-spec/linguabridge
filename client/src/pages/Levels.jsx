import Missions from '../components/Missions';
import WordForest from '../components/WordForest';
import IndianWords from '../components/IndianWords';
import { remember, addReview } from '../services/mistakes';
import '../level-map.css';
import { PlayGame, Confetti } from '../components/PlayGames';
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
  ['Farm', '\u{1F437} pig,\u{1F434} horse,\u{1F411} sheep,\u{1F986} duck,\u{1F414} hen'],
  ['Sea', '\u{1F419} octopus,\u{1F980} crab,\u{1F433} whale,\u{1F42C} dolphin,\u{1F422} turtle'],
  ['Toys', '\u{1FA81} kite,\u{1F9F8} teddy,\u{1F916} robot,\u{1F941} drum,\u{1FA80} yo-yo'],
  ['Treats', '\u{1F370} cake,\u{1F36A} cookie,\u{1F369} donut,\u{1F36B} chocolate,\u{1F36C} candy'],
  ['Shapes', '\u{1F53A} triangle,\u{1F7E6} square,\u{26AA} circle,\u{2764}\u{FE0F} heart,\u{1F48E} diamond'],
  ['Helpers', '\u{1F46E} police,\u{1F9D1}\u{200D}\u{1F373} chef,\u{1F9D1}\u{200D}\u{2695}\u{FE0F} doctor,\u{1F9D1}\u{200D}\u{1F3EB} teacher,\u{1F9D1}\u{200D}\u{1F33E} farmer'],
  ['Music', '\u{1F3B8} guitar,\u{1F3B9} piano,\u{1F3BB} violin,\u{1F3BA} trumpet,\u{1F514} bell'],
  ['Bathroom', '\u{1FAA5} toothbrush,\u{1F9FC} soap,\u{1F6C1} bathtub,\u{1FA9E} mirror,\u{1F6BF} shower'],
  ['Tiny friends', '\u{1F41D} bee,\u{1F98B} butterfly,\u{1F41C} ant,\u{1F41E} ladybird,\u{1F577}\u{FE0F} spider'],
  ['Space', '\u{1F680} rocket,\u{1F30D} earth,\u{1FA90} planet,\u{1F469}\u{200D}\u{1F680} astronaut,\u{2604}\u{FE0F} comet'],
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
const STEPS = [0, 1, 2, 3, 4, 'test1', 5, 6, 7, 8, 9, 'test2', 10, 11, 12, 13, 14, 'test3', 15, 16, 17, 18, 19, 'test4', 20, 21, 22, 23, 24, 'test5'];

export default function Levels() {
  const { profile } = useAuth();
  const key = 'levels-' + (profile?.id ?? 'me');
  const [done, setDone] = useState(() => Number(localStorage.getItem(key)) || 0);
  const [game, setGame] = useState(null);
  const [indian, setIndian] = useState(false);
  const [forest, setForest] = useState(false);
  const [missions, setMissions] = useState(false);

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
      questions: isTest ? makeQuestions(words, 10) : addReview(key, makeQuestions(words, 5), LEVELS.flatMap((l) => l.words)),
      n: 0, score: 0, message: '',
    });
  }

  function answer(option) {
    const q = game.questions[game.n];
    const correct = option.word === q.word; remember(key, q.word, correct);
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

  if (missions) return <Missions userKey={key} onBack={() => setMissions(false)} />;
  if (forest) return <WordForest levels={STEPS.slice(0, done).filter((s) => typeof s === 'number').map((s) => LEVELS[s])} say={say} onBack={() => setForest(false)} />;
  if (indian) return <IndianWords onBack={() => setIndian(false)} />;

  if (!game) {
    return (
      <div className="panel wide levels-card" style={{ textAlign: 'center' }}>
        <h2>🦊 Your English path</h2>
        <p>Finish a level to unlock the next one.</p>
        <p><button type="button" className="current" onClick={() => setForest(true)}>My word forest</button></p>
        <p><button type="button" onClick={() => setMissions(true)}>Family missions</button></p>
        <div className="level-map">{STEPS.map((s, i) => (
          <p key={s}>
            <button className={i === done ? "current" : ""} disabled={i > done} onClick={() => open(i)} style={{ minWidth: 220 }}>
              {i < done ? '⭐ ' : i > done ? '🔒 ' : '▶ '}
              {typeof s === 'number' ? `Level ${s + 1}: ${LEVELS[s].title}` : `🏆 Test ${s.slice(4)}`}
            </button>
          </p>
        ))}
        </div><p><button type="button" onClick={() => setIndian(true)}>Learn Hindi or Bengali</button></p>
        <Link to="/lessons">Back to lessons</Link>
      </div>
    );
  }

  const q = game.questions[game.n];
  const total = game.questions.length;
  const passed = game.score >= Math.ceil(total * 0.8);

  return (
    <div className="panel wide levels-card" style={{ textAlign: 'center' }}>
      {game.playing ? (<PlayGame words={game.words} kind={game.index % 3} say={say} onDone={() => setGame({ ...game, playing: false })} />) : game.learning ? (
        <>
          <Fox text="Hello! Tap a word to hear it." />
          {game.words.map((w) => (
            <p key={w.word}>
              <span style={{ fontSize: 48 }}>{w.pic}</span>{' '}
              <button onClick={() => say(w.word)}>🔊 {w.word}</button>
            </p>
          ))}
          <button onClick={() => setGame({ ...game, learning: false, playing: true })}>I am ready!</button>
        </>
      ) : q ? (
        <>
          <p>Question {game.n + 1} of {total}</p>
          <div style={{ fontSize: 96 }}>{q.pic}</div>
          <Fox text={[game.message, q.review ? 'You missed this one before. What is it?' : !game.message && 'What is this?'].filter(Boolean).join(' ')} />
          {q.options.map((o) => (
            <p key={o.word}>
              <button onClick={() => answer(o)} style={{ minWidth: 180 }}>{o.word}</button>
            </p>
          ))}
        </>
      ) : (
        <>
          {passed && <Confetti />}<h2>{passed ? '🏆 ' : ''}{game.score} out of {total}</h2>
          <Fox text={passed ? 'You did it! You have improved so much!' : 'Good try! Let us practise again.'} />
          <button onClick={() => finish(passed)}>Continue</button>
        </>
      )}
      <p><button onClick={() => setGame(null)}>Exit</button></p>
    </div>
  );
}







