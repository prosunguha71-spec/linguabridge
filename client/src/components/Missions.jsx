import { useState } from "react";
import { Confetti } from "./PlayGames";

const MISSIONS = [
  "Find three red things at home and say \"red\" for each one.",
  "Touch your eyes, ears, nose and mouth, and name them.",
  "At mealtime, name two foods in English.",
  "Find a door, a chair and a bed, and say their names.",
  "Pretend to be two animals. Your grown-up guesses their names.",
  "Draw a fruit, colour it, and tell your family what it is.",
  "Find a book, a bag and a pencil, and say their names.",
  "Look out of the window together and name three things you see.",
];

export default function Missions({ userKey, onBack }) {
  const store = "missions-" + userKey;
  const [done, setDone] = useState(() => {
    try { return JSON.parse(localStorage.getItem(store)) || []; } catch { return []; }
  });
  const [grownUp, setGrownUp] = useState(false);
  const [party, setParty] = useState(false);
  const next = MISSIONS.findIndex((_, i) => !done.includes(i));

  function complete() {
    const list = [...done, next];
    setDone(list);
    try { localStorage.setItem(store, JSON.stringify(list)); } catch { /* storage unavailable */ }
    setGrownUp(false);
    setParty(true);
  }

  return (
    <div className="panel wide levels-card" style={{ textAlign: "center" }}>
      <h2>{"\u{1F98A}"} Family missions</h2>
      <p>{"\u2B50".repeat(done.length)} {done.length} of {MISSIONS.length} done</p>
      {party && <><Confetti /><p>Great teamwork!</p></>}
      {next < 0 ? <p>You finished every mission!</p> : party ? (
        <button type="button" className="current" onClick={() => setParty(false)}>Next mission</button>
      ) : (
        <>
          <p style={{ fontSize: "1.4rem" }}>{MISSIONS[next]}</p>
          <p><label><input type="checkbox" checked={grownUp} onChange={(e) => setGrownUp(e.target.checked)} /> I am the grown-up and we did this together.</label></p>
          <button type="button" className={grownUp ? "current" : ""} disabled={!grownUp} onClick={complete}>We did it!</button>
        </>
      )}
      <p><button type="button" onClick={onBack}>Back to levels</button></p>
    </div>
  );
}
