import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { languageName } from "../data/languages";

export default function Profile() {
  const { profile } = useAuth();
  if (!profile) return <p className="center">Loading profile...</p>;

  return (
    <div className="panel">
      <h2>{profile.full_name}</h2>
      {profile.city && <p>City: {profile.city}</p>}
      <p>
        I can teach: <strong>{languageName(profile.teach_language)}</strong>{" "}
        {profile.teach_verified
          ? <span className="badge">Verified teacher</span>
          : "(not verified yet)"}
      </p>
      {!profile.teach_verified && (
        <p><Link to="/voice-test">Take the voice test</Link></p>
      )}
      <p>I want to learn: <strong>{languageName(profile.learn_language)}</strong></p>
      <Link to="/onboarding">Change languages</Link>
    </div>
  );
}
