import { toFile } from "openai";
import { getOpenAI } from "./openai.js";

function extensionFor(mimetype = "") {
  if (mimetype.includes("mp4")) return "mp4";
  if (mimetype.includes("ogg")) return "ogg";
  if (mimetype.includes("wav")) return "wav";
  return "webm";
}

// language = optional hint (en, es, ru). Returns the text and the language Whisper heard.
export async function transcribe(file, language) {
  const upload = await toFile(file.buffer, `audio.${extensionFor(file.mimetype)}`);
  const result = await getOpenAI().audio.transcriptions.create({
    file: upload,
    model: process.env.WHISPER_MODEL || "whisper-1",
    response_format: "verbose_json",
    ...(language ? { language } : {}),
  });
  return { text: result.text ?? "", language: (result.language ?? "").toLowerCase() };
}
