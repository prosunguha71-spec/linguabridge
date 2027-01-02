import "../voice-design.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useRecorder from "../hooks/useRecorder";
import Recorder from "../components/Recorder";
import { getPrompt, submitVoiceTest } from "../services/voiceTest";
import { languageName } from "../data/languages";
import "../voice.css";

export default function VoiceTest() {
  const { profile, refreshProfile } = useAuth();
  const [content, setContent] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const reading = useRecorder();
  const speaking = useRecorder();
  const language = profile?.teach_language;

  useEffect(() => {
    if (!language) return;
    getPrompt(language).then(setContent).catch((e) => setError(e.message));
  }, [language]);

  async function handleSubmit() {
    setBusy(true);
    setError("");
    try {
      const data = await submitVoiceTest({
        language,
        reading: reading.audioBlob,
        speaking: speaking.audioBlob,
      });
      setResult(data);
      if (data.passed) await refreshProfile();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function tryAgain() {
    setResult(null);
    reading.reset();
    speaking.reset();
  }

  if (!profile) return <p className="center">Loading...</p>;
  if (!["en", "es", "ru"].includes(profile.teach_language)) return <div className="panel voice-card"><h2>Voice test</h2><p>The voice test for this language is coming soon.</p></div>;

  if (result) {
    return (
      <div className={`panel wide voice-card ${result.passed ? "pass" : "fail"}`}>
        <h2>{result.passed ? "You are a verified teacher" : "Not passed yet"}</h2>
        <p>Total score: <strong>{result.totalScore}</strong> (pass mark {result.passMark})</p>
        <ul className="scores">
          <li>Reading accuracy: {result.readingScore}</li>
          <li>Speaking: {result.speakingScore} (grammar {result.grammar}, vocabulary {result.vocabulary}, clarity {result.coherence})</li>
        </ul>
        {result.feedback && <p>{result.feedback}</p>}
        {result.passed
          ? <Link to="/profile">Back to profile</Link>
          : <button onClick={tryAgain}>Try again</button>}
      </div>
    );
  }

  if (profile.teach_verified) {
    return (
      <div className="panel voice-card">
        <h2>Already verified</h2>
        <p>You are a verified {languageName(language)} teacher.</p>
        <Link to="/profile">Back to profile</Link>
      </div>
    );
  }

  const ready = reading.audioBlob && speaking.audioBlob && !busy;

  return (
    <div className="panel wide voice-card">
      <h2>{languageName(language)} voice test</h2>
      <p>Find a quiet place. Record two short answers in {languageName(language)}.</p>

      <h3>1. Read this aloud</h3>
      {content ? <p className="passage" lang={language}>{content.passage}</p> : <p>Loading...</p>}
      <Recorder recorder={reading} />

      <h3>2. Answer this question (20 to 40 seconds)</h3>
      {content ? <p className="passage" lang={language}>{content.question}</p> : <p>Loading...</p>}
      <Recorder recorder={speaking} />

      {error && <p className="error">{error}</p>}
      <button disabled={!ready} onClick={handleSubmit}>
        {busy ? "Checking your voice... about 20 seconds" : "Submit test"}
      </button>
    </div>
  );
}



