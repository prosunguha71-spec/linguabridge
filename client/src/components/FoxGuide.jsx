import { useEffect, useRef, useState } from "react";

const TIPS = {
  text: "First, tell me your name.",
  email: "Great! Now type your email.",
  password: "Make a password with 6 or more characters.",
  date: "Now pick your date of birth.",
  checkbox: "Please ask your parent to tick the box.",
};

export default function FoxGuide() {
  const ref = useRef(null);
  const [tip, setTip] = useState(TIPS.text);

  useEffect(() => {
    const timer = setInterval(() => {
      const inputs = [...ref.current.closest("form").querySelectorAll("input")];
      const next = inputs.find((i) => (i.type === "checkbox" ? !i.checked : !i.value || !i.validity.valid));
      inputs.forEach((i) => i.classList.toggle("next-step", i === next));
      setTip(next ? TIPS[next.type] ?? "Fill in the next box." : "All done! Press Create account.");
    }, 400);
    return () => clearInterval(timer);
  }, []);

  return <p ref={ref} className="fox-tip" aria-live="polite">{tip}</p>;
}
