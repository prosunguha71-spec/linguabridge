import { Link, Navigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import "../welcome.css";

const WORDS = ["Hello", "Hola", "\u041f\u0440\u0438\u0432\u0435\u0442", "\u09a8\u09ae\u09b8\u09cd\u0995\u09be\u09b0", "\u0928\u092e\u0938\u094d\u0924\u0947", "\u00a1Vamos!"];

export default function Welcome() {
  const { user, loading } = useAuth();
  if (loading) return <p className="center">Loading...</p>;
  if (user) return <Navigate to="/profile" replace />;

  return (
    <main className="welcome">
      {WORDS.map((word, i) => <span key={word} className={`bubble b${i}`} aria-hidden="true">{word}</span>)}
      <div className="hero">
        <svg className="logo" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 6C9 3.5 5 4 2 5v14c3-1 7-1.5 10 1 3-2.5 7-2 10-1V5c-3-1-7-1.5-10 1zm0 0v14" />
        </svg>
        <h1>LINGUABRIDGE</h1>
        <p className="tagline">Share your language. Learn a new one. Build a bridge.</p>
        <p className="small">For adults: partner chat and calls. For children: lessons, with a parent's approval.</p>
        <div className="actions">
          <Link to="/register" className="start">Get started</Link>
          <Link to="/login" className="signin">Log in</Link>
        </div>
        <div className="guide">
          <svg className="fox" viewBox="0 0 120 120" aria-hidden="true">
            <path d="M14 8l34 24-32 26z" fill="#f27a2b" /><path d="M106 8L72 32l32 26z" fill="#f27a2b" />
            <ellipse cx="60" cy="66" rx="48" ry="42" fill="#ff9440" /><path d="M14 72q28-6 46 24 18-30 46-24-10 38-46 38T14 72z" fill="#fff" />
            <g className="eyes" fill="#33264d"><circle cx="42" cy="62" r="8" /><circle cx="78" cy="62" r="8" /></g>
            <ellipse cx="60" cy="86" rx="8" ry="6" fill="#33264d" />
            <path d="M48 98q12 10 24 0" stroke="#33264d" strokeWidth="3" fill="none" strokeLinecap="round" />
          </svg>
          <p className="say"><span className="point" aria-hidden="true">{"\u261d\ufe0f"}</span> Log in to continue. New here? Tap Get started!</p>
        </div>
      </div>
    </main>
  );
}
