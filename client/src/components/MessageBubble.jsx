import { useState } from "react";
import { translateMessage } from "../services/translate";
import SpeakButton from "./SpeakButton";

// translateTo: language code I understand. listenLang: speech code used to read the message aloud.
export default function MessageBubble({ message, mine, translateTo, listenLang }) {
  const [translation, setTranslation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleTranslate() {
    setBusy(true);
    setError("");
    try {
      setTranslation(await translateMessage(message.content, translateTo));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`bubble ${mine ? "mine" : "theirs"}`}>
      <p>{message.content}</p>
      {translation && <p className="translation">{translation}</p>}
      {error && <p className="error">{error}</p>}
      {!mine && (
        <div className="bubble-actions">
          <SpeakButton text={message.content} lang={listenLang} />
          {!translation && (
            <button className="secondary small" onClick={handleTranslate} disabled={busy}>
              {busy ? "Translating..." : "Translate"}
            </button>
          )}
          {translation && <SpeakButton text={translation} lang={{ en: "en-US", es: "es-ES", ru: "ru-RU", bn: "bn-IN", hi: "hi-IN" }[translateTo]} />}
        </div>
      )}
    </div>
  );
}
