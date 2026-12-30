import FoxGuide from "../components/FoxGuide";
import "../register.css";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabase";

export default function Register() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [parentEmail, setParentEmail] = useState("");
  const age = birthDate ? Math.floor((Date.now() - new Date(birthDate)) / 31557600000) : null;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, birth_date: birthDate, parent_email: age < 18 ? parentEmail : null } },
    });
    setBusy(false);
    if (error) {
      setError(error.message);
      return;
    }
    if (data.session) navigate("/onboarding");
    else setNotice("Account created. Check your email to confirm it, then log in.");
  }

  return (
    <form className="panel register-card" onSubmit={handleSubmit}>
      <h2>Create account</h2><FoxGuide />
      <label className="field">
        Full name
        <input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
      </label>
      <label className="field">
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label className="field">
        Password (at least 6 characters)
        <input type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required />
      </label>
      <label className="field">
        Date of birth
        <input type="date" max={new Date().toISOString().slice(0, 10)} value={birthDate} onChange={(e) => setBirthDate(e.target.value)} required />
      </label>
      {age !== null && age < 18 && (
        <><label className="field">Parent email<input type="email" value={parentEmail} onChange={(e) => setParentEmail(e.target.value)} required /></label><label className="field">
          <span><input type="checkbox" required /> My parent or guardian is here and agrees.</span>
        </label></>
      )}
      {error && <p className="error">{error}</p>}
      {notice && <p className="notice">{notice}</p>}
      <button disabled={busy}>{busy ? "Creating..." : "Create account"}</button>
      <p style={{ textAlign: "center", fontSize: 14 }}><a href="https://linguabridge-web.onrender.com/privacy">Privacy Policy</a></p>
      <p>Already have an account? <Link to="/login">Log in</Link></p>
    </form>
  );
}





