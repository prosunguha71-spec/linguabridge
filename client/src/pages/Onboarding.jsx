import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { supabase } from "../services/supabase";
import LanguagePicker from "../components/LanguagePicker";

export default function Onboarding() {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [teach, setTeach] = useState("");
  const [learn, setLearn] = useState("");
  const [city, setCity] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (teach === learn) {
      setError("Choose two different languages.");
      return;
    }
    setBusy(true);
    setError("");
    const { error } = await supabase
      .from("profiles")
      .update({ teach_language: teach, learn_language: learn, city })
      .eq("id", user.id);
    if (error) {
      setError(error.message);
      setBusy(false);
      return;
    }
    await refreshProfile();
    navigate("/profile");
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h2>Which languages?</h2>
      <LanguagePicker label="Language I can teach" value={teach} onChange={setTeach} exclude={learn} />
      <LanguagePicker label="Language I want to learn" value={learn} onChange={setLearn} exclude={teach} />
      <label className="field">
        City (optional)
        <input value={city} onChange={(e) => setCity(e.target.value)} />
      </label>
      {error && <p className="error">{error}</p>}
      <button disabled={busy}>{busy ? "Saving..." : "Save languages"}</button>
    </form>
  );
}
