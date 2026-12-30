import { useEffect, useState } from "react";
import nspell from "nspell";
import { supabase } from "./supabase";

const cache = {};
function dictionary(lang) {
  if (lang !== "en" && lang !== "es") return Promise.resolve(null);
  const base = `https://cdn.jsdelivr.net/npm/dictionary-${lang}@4.0.0/index.`;
  const get = (ext) => fetch(base + ext).then((r) => { if (!r.ok) throw new Error(); return r.text(); });
  cache[lang] ??= Promise.all([get("aff"), get("dic")])
    .then(([aff, dic]) => nspell(aff, dic))
    .catch(() => { delete cache[lang]; return null; });
  return cache[lang];
}

export async function markPractice(id, text, lang) {
  const spell = await dictionary(lang);
  const words = text.replace(/\u2019/g, "'").match(/[\p{L}\p{M}']+/gu) ?? [];
  const wrong = spell ? [...new Set(words.filter((w) => !spell.correct(w)))] : [];
  const note = wrong.map((w) => {
    const fix = spell.suggest(w)[0];
    return fix ? `"${w}" \u2192 "${fix}"` : `"${w}"`;
  }).join(", ");
  await supabase.rpc("mark_practice", {
    msg_id: String(id),
    bad: wrong.flatMap((w) => w.toLowerCase().split("'")).filter(Boolean),
    note: note ? `Check spelling: ${note} (not counted)` : null,
  });
  window.dispatchEvent(new Event("words-changed"));
}

export function useSpellNotes(partnerId) {
  const [notes, setNotes] = useState({});
  useEffect(() => {
    const load = () => supabase.from("messages").select("id, spell_note")
      .eq("receiver_id", partnerId).not("spell_note", "is", null)
      .then(({ data }) => setNotes(Object.fromEntries((data ?? []).map((m) => [m.id, m.spell_note]))));
    load();
    window.addEventListener("words-changed", load);
    return () => window.removeEventListener("words-changed", load);
  }, [partnerId]);
  return notes;
}
