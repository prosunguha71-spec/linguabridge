import { useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import { supabase } from "../services/supabase";
import { languageName } from "../data/languages";
import "../words.css";

export default function WordBoard({ partnerId }) {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);

  useEffect(() => {
    const load = () => supabase.rpc("word_board", { partner: partnerId })
      .then(({ data }) => setRows(data ?? []));
    load();
    const timer = setInterval(load, 15000);
    window.addEventListener("words-changed", load);
    return () => { clearInterval(timer); window.removeEventListener("words-changed", load); };
  }, [partnerId]);

  if (!rows.length) return null;

  return (
    <div className="word-board">
      <h4>Word board</h4>
      {[...rows].sort((a) => (a.who === user.id ? -1 : 1)).map((r) => (
        <div key={r.who} className="word-row">
          <small>{r.who === user.id ? "You" : "Partner"} - {languageName(r.lang)}</small>
          <strong>{r.total} words</strong>
          <small>+{r.week} this week</small>
        </div>
      ))}
    </div>
  );
}
