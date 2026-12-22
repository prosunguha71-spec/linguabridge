// Text-to-speech using the browser's built-in voices (free, works offline)
export default function useSpeech() {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  function speak(text, lang) {
    if (!supported) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    if (lang) utterance.lang = lang;
    window.speechSynthesis.speak(utterance);
  }

  return { supported, speak };
}
