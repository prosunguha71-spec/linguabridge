import { useEffect } from "react";
import { supabase } from "./supabase";

const cache = new Map();

async function check(text, lang) {
  const code = /^(es|span)/i.test(lang) ? "es" : "en-US";
  const res = await fetch("https://api.languagetool.org/v2/check", {
    method: "POST",
    body: new URLSearchParams({ text, language: code }),
  });
  if (!res.ok) throw new Error("checker unavailable");
  const { matches } = await res.json();
  return matches.flatMap((m) => {
    const wrong = text.substr(m.offset, m.length);
    const fix = m.replacements[0]?.value;
    if (!fix || m.rule.issueType === "typographical") return [];
    if (fix.toLowerCase() === wrong.toLowerCase()) return [];
    return [`You wrote "${wrong}" \u2192 "${fix}"`];
  });
}

export function useWrongWords(partnerId) {
  useEffect(() => {
    const box = document.createElement("div");
    box.style.cssText = "margin-top:12px;padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.1);color:#fff;font-size:.9rem;max-height:140px;overflow-y:auto";
    let busy = false;
    let stopped = false;

    async function refresh() {
      if (busy) return;
      busy = true;
      try {
        const { data } = await supabase.from("messages").select("*")
          .eq("receiver_id", partnerId).not("practice", "is", null)
          .order("created_at", { ascending: false }).limit(10);
        const lines = [];
        for (const m of data ?? []) {
          if (!cache.has(m.id)) {
            cache.set(m.id, await check(m.content ?? m.body ?? m.text ?? "", String(m.practice)));
          }
          lines.push(...cache.get(m.id));
        }
        const panel = document.querySelector("div.panel.chat-glass");
        if (stopped || !panel) return;
        const title = document.createElement("strong");
        title.textContent = "Wrong words";
        const rows = (lines.length ? lines : ["No mistakes found yet."]).map((line) => {
          const p = document.createElement("p");
          p.textContent = line;
          p.style.margin = "6px 0 0";
          return p;
        });
        const link = document.createElement("a");
        link.href = "https://languagetool.org";
        link.target = "_blank";
        link.textContent = "Checked by LanguageTool";
        link.style.cssText = "display:block;margin-top:8px;color:#d9c8ff;font-size:.75rem";
        box.replaceChildren(title, ...rows, link);
        panel.appendChild(box);
      } catch (e) {
        console.warn(e);
      } finally {
        busy = false;
      }
    }

    refresh();
    const timer = setInterval(refresh, 4000);
    return () => { stopped = true; clearInterval(timer); box.remove(); };
  }, [partnerId]);
}
