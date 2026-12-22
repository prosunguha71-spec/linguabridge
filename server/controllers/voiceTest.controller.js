import { supabaseAdmin } from "../services/supabaseAdmin.js";
import { transcribe } from "../services/whisper.js";
import { readingAccuracy, scoreSpeaking } from "../services/scoring.js";
import { TEST_CONTENT, LANGUAGE_NAMES } from "../utils/prompts.js";

const PASS_MARK = 70;
const MIN_READING = 50;
const MAX_ATTEMPTS_PER_DAY = 5;

export function getPrompt(req, res) {
  const content = TEST_CONTENT[req.query.language];
  if (!content) return res.status(400).json({ error: "Unsupported language." });
  res.json(content);
}

export async function submitVoiceTest(req, res, next) {
  try {
    const language = req.body?.language;
    const content = TEST_CONTENT[language];
    const reading = req.files?.reading?.[0];
    const speaking = req.files?.speaking?.[0];
    if (!content || !reading || !speaking) {
      return res.status(400).json({ error: "Send the language and both recordings." });
    }

    // The test must be for the language the user chose to teach
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles").select("teach_language").eq("id", req.user.id).single();
    if (profileError) throw profileError;
    if (profile.teach_language !== language) {
      return res.status(400).json({ error: "Take the test for the language you teach." });
    }

    // Limit attempts to control cost and guessing
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count, error: countError } = await supabaseAdmin
      .from("voice_tests").select("id", { count: "exact", head: true })
      .eq("user_id", req.user.id).gte("created_at", since);
    if (countError) throw countError;
    if (count >= MAX_ATTEMPTS_PER_DAY) {
      return res.status(429).json({ error: "You used all 5 attempts for today. Try again tomorrow." });
    }

    const name = LANGUAGE_NAMES[language];
    const [readHeard, speakHeard] = await Promise.all([
      transcribe(reading, language),
      transcribe(speaking), // no hint, so Whisper tells us which language it really heard
    ]);

    const readingScore = readingAccuracy(content.passage, readHeard.text);
    const languageOk = !speakHeard.language || speakHeard.language === name.toLowerCase();
    const spoke = languageOk
      ? await scoreSpeaking({ languageName: name, question: content.question, transcript: speakHeard.text })
      : { grammar: 0, vocabulary: 0, coherence: 0, feedback: `We did not hear ${name} in your answer. Speak only ${name}.` };

    const speakingScore = Math.round((spoke.grammar + spoke.vocabulary + spoke.coherence) / 3);
    const totalScore = Math.round(readingScore * 0.4 + speakingScore * 0.6);
    const passed = languageOk && readingScore >= MIN_READING && totalScore >= PASS_MARK;

    const { error: saveError } = await supabaseAdmin.from("voice_tests").insert({
      user_id: req.user.id, language, reading_score: readingScore,
      speaking_score: speakingScore, total_score: totalScore, passed, feedback: spoke.feedback,
    });
    if (saveError) throw saveError;

    if (passed) {
      const { error: badgeError } = await supabaseAdmin
        .from("profiles").update({ teach_verified: true }).eq("id", req.user.id);
      if (badgeError) throw badgeError;
    }

    res.json({
      passed, passMark: PASS_MARK, totalScore, readingScore, speakingScore,
      grammar: spoke.grammar, vocabulary: spoke.vocabulary, coherence: spoke.coherence,
      feedback: spoke.feedback,
    });
  } catch (err) {
    next(err);
  }
}
