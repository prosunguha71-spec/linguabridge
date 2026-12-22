import useSpeech from "../hooks/useSpeech";

export default function SpeakButton({ text, lang }) {
  const { supported, speak } = useSpeech();
  if (!supported) return null;
  return (
    <button type="button" className="secondary small" onClick={() => speak(text, lang)}>
      Listen
    </button>
  );
}
