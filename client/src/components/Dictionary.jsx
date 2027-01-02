import { useState } from "react";
import { translateMessage } from "../services/translate";

export const CODES = { English: "en", Spanish: "es", Russian: "ru", Bengali: "bn", Hindi: "hi" };

export default function Dictionary() {
  const [from, setFrom] = useState("English");
  const [to, setTo] = useState("Bengali");
  const [word, setWord] = useState("");
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);

  async function look() {
    if (!word.trim()) return;
    setBusy(true);
    try {
      setResult(await translateMessage(word.trim(), CODES[to], CODES[from]));
    } catch (e) {
      setResult(e.message);
    }
    setBusy(false);
  }

  const picker = (value, set) => (
    <select value={value} onChange={(e) => { set(e.target.value); setResult(""); }}>
      {Object.keys(CODES).map((n) => <option key={n}>{n}</option>)}
    </select>
  );

  return (
    <details>
      <summary>Dictionary</summary>
      <p>{picker(from, setFrom)} to {picker(to, setTo)}</p>
      <p>
        <input value={word} maxLength={100} placeholder="Type a word" onChange={(e) => setWord(e.target.value)} />{" "}
        <button type="button" onClick={look} disabled={busy}>{busy ? "Looking..." : "Look up"}</button>
      </p>
      {result && <p><strong>{result}</strong></p>}
    </details>
  );
}
