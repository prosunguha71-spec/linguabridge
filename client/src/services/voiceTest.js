import { supabase } from "./supabase";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function authHeader() {
  const { data } = await supabase.auth.getSession();
  return { Authorization: `Bearer ${data.session?.access_token}` };
}

async function readJson(res, fallback) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || fallback);
  return data;
}

export async function getPrompt(language) {
  const res = await fetch(`${API}/voice-test/prompt?language=${language}`, {
    headers: await authHeader(),
  });
  return readJson(res, "Could not load the test.");
}

const extensionFor = (blob) => (blob.type.includes("mp4") ? "mp4" : "webm");

export async function submitVoiceTest({ language, reading, speaking }) {
  const form = new FormData();
  form.append("language", language);
  form.append("reading", reading, `reading.${extensionFor(reading)}`);
  form.append("speaking", speaking, `speaking.${extensionFor(speaking)}`);
  const res = await fetch(`${API}/voice-test`, {
    method: "POST",
    headers: await authHeader(),
    body: form,
  });
  return readJson(res, "Voice test failed. Try again.");
}
