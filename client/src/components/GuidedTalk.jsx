import { useState } from "react";

const TASKS = {
  "Order food": {
    en: ["Hello, may I see the menu?", "I would like some rice, please.", "Could I have some water?", "How much is it?", "Thank you, it was delicious."],
    es: ["Hola, \u00bfpuedo ver el men\u00fa?", "Quisiera arroz, por favor.", "\u00bfMe trae agua?", "\u00bfCu\u00e1nto es?", "Gracias, estaba delicioso."],
  },
  "Ask the way": {
    en: ["Excuse me, where is the station?", "Is it far from here?", "Should I turn left or right?", "Can I walk there?", "Thank you for your help."],
    es: ["Disculpe, \u00bfd\u00f3nde est\u00e1 la estaci\u00f3n?", "\u00bfEst\u00e1 lejos de aqu\u00ed?", "\u00bfGiro a la izquierda o a la derecha?", "\u00bfPuedo ir a pie?", "Gracias por su ayuda."],
  },
  "Make a new friend": {
    en: ["Hello, nice to meet you.", "What do you like to do?", "What is your favourite food?", "Tell me about your city.", "It was lovely talking to you."],
    es: ["Hola, mucho gusto.", "\u00bfQu\u00e9 le gusta hacer?", "\u00bfCu\u00e1l es su comida favorita?", "H\u00e1bleme de su ciudad.", "Fue un placer hablar con usted."],
  },
  "At the shop": {
    en: ["Hello, I am looking for a shirt.", "Do you have this in blue?", "May I try it on?", "How much does it cost?", "I will take it, thank you."],
    es: ["Hola, busco una camisa.", "\u00bfLa tiene en azul?", "\u00bfPuedo prob\u00e1rmela?", "\u00bfCu\u00e1nto cuesta?", "Me la llevo, gracias."],
  },
  "At school": {
    en: ["Good morning, teacher.", "Could you repeat that, please?", "I have a question.", "May I borrow a pencil?", "See you tomorrow."],
    es: ["Buenos d\u00edas, profesor.", "\u00bfPuede repetir, por favor?", "Tengo una pregunta.", "\u00bfMe presta un l\u00e1piz?", "Hasta ma\u00f1ana."],
  },
  "See a doctor": {
    en: ["Good morning, doctor.", "I have a headache.", "It started yesterday.", "What should I do?", "Thank you, doctor."],
    es: ["Buenos d\u00edas, doctor.", "Me duele la cabeza.", "Empez\u00f3 ayer.", "\u00bfQu\u00e9 debo hacer?", "Gracias, doctor."],
  },
  "Talk about family": {
    en: ["Do you have a big family?", "I live with my parents.", "Do you have any brothers or sisters?", "What does your family enjoy?", "Your family sounds lovely."],
    es: ["\u00bfTiene una familia grande?", "Vivo con mis padres.", "\u00bfTiene hermanos?", "\u00bfQu\u00e9 le gusta a su familia?", "Su familia parece encantadora."],
  },
  "Weekend plans": {
    en: ["What are you doing this weekend?", "I want to visit a park.", "Do you like films?", "That sounds fun.", "Have a nice weekend."],
    es: ["\u00bfQu\u00e9 va a hacer este fin de semana?", "Quiero visitar un parque.", "\u00bfLe gustan las pel\u00edculas?", "Suena divertido.", "Que tenga un buen fin de semana."],
  },
};

export default function GuidedTalk({ lang, onPick }) {
  const [task, setTask] = useState("");
  const lines = task ? TASKS[task][lang === "es" ? "es" : "en"] : [];
  return (
    <div style={{ margin: "8px 0" }}>
      <label>
        Guided conversation{" "}
        <select value={task} onChange={(e) => setTask(e.target.value)} style={{ color: "#2e1065" }}>
          <option value="">Choose a task</option>
          {Object.keys(TASKS).map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      {lines.length > 0 && (
        <div className="starters">
          {lines.map((line) => <button type="button" key={line} onClick={() => onPick(line)}>{line}</button>)}
        </div>
      )}
    </div>
  );
}

