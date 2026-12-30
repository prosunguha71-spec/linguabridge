import "../profile.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { supabase } from "../services/supabase";
import LanguagePicker from "../components/LanguagePicker";
import { COMMON_LANGUAGES } from "../data/languages";

export default function Onboarding() {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [teach, setTeach] = useState(profile?.teach_language ?? "");
  const [common, setCommon] = useState(profile?.common_languages ?? []);
  const [learn, setLearn] = useState(profile?.learn_language ?? "");
  const [city, setCity] = useState(profile?.city ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (teach === learn) {
      setError("Choose two different languages.");
      return;
    }
    if (common.length === 0) {
      setError("Choose at least one language you can chat in.");
      return;
    }
    setBusy(true);
    setError("");
    const { error } = await supabase
      .from("profiles")
      .update({ teach_language: teach, learn_language: learn, city, common_languages: common })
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
    <form className="panel profile-card lang-form" onSubmit={handleSubmit}>
      <h2>Which languages?</h2>
      <LanguagePicker label="Language I can teach" value={teach} onChange={setTeach} exclude={learn} />
      <LanguagePicker label="Language I want to learn" value={learn} onChange={setLearn} exclude={teach} />
      <fieldset>
        <legend>Languages I can chat in</legend>
        {COMMON_LANGUAGES.map((name) => (
          <label key={name} style={{ display: "inline-flex", gap: 6, marginRight: 14 }}>
            <input type="checkbox" style={{ width: "auto" }} checked={common.includes(name)}
              onChange={(e) => setCommon(e.target.checked ? [...common, name] : common.filter((n) => n !== name))} />
            {name}
          </label>
        ))}
      </fieldset>
      <label className="field">
        City (optional)
        <input value={city} onChange={(e) => setCity(e.target.value)} />
      </label>
      {error && <p className="error">{error}</p>}
      <button disabled={busy}>{busy ? "Saving..." : "Save languages"}</button>
    </form>
  );
}

