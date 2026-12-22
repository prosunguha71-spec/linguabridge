import { getOpenAI } from "./openai.js";
import { SCORING_SYSTEM_PROMPT, speakingPrompt } from "../utils/prompts.js";

// lowercase, strip accents and punctuation, split into words (same rules for both sides)
export function normalize(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function editDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

// 0-100: how closely the words heard match the passage the user had to read
export function readingAccuracy(expected, heard) {
  const ref = normalize(expected);
  if (!ref.length) return 0;
  const errors = editDistance(ref, normalize(heard));
  return Math.max(0, Math.round((1 - errors / ref.length) * 100));
}

const clamp = (n) => Math.min(100, Math.max(0, Math.round(Number(n) || 0)));

export async function scoreSpeaking({ languageName, question, transcript }) {
  if (normalize(transcript).length < 8) {
    return { grammar: 0, vocabulary: 0, coherence: 0, feedback: "Your answer was too short. Speak for at least 20 seconds." };
  }
  const completion = await getOpenAI().chat.completions.create({
    model: process.env.SCORING_MODEL || "gpt-4o-mini",
    temperature: 0,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SCORING_SYSTEM_PROMPT },
      { role: "user", content: speakingPrompt({ languageName, question, transcript }) },
    ],
  });
  const raw = JSON.parse(completion.choices[0].message.content);
  return {
    grammar: clamp(raw.grammar),
    vocabulary: clamp(raw.vocabulary),
    coherence: clamp(raw.coherence),
    feedback: String(raw.feedback ?? "").slice(0, 300),
  };
}
