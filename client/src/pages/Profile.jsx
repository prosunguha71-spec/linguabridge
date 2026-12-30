import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import "../profile.css";
import { languageName } from "../data/languages";

export default function Profile() {
  const { profile } = useAuth();
  if (!profile) return <p className="center">Loading profile...</p>;

  return (
    <div className="panel profile-card">
      <div className="profile-head"><span className="initial">{(profile.full_name ?? "?").charAt(0).toUpperCase()}</span><h2>{profile.full_name}</h2></div>
      {profile.city && <p>City: {profile.city}</p>}
      <p>
        <span className="icon" aria-hidden="true">&#127891;</span> I can teach: <strong>{languageName(profile.teach_language)}</strong>{" "}
        {profile.teach_verified
          ? <span className="badge">Verified teacher</span>
          : "(not verified yet)"}
      </p>
      {!profile.teach_verified && (
        <p><Link className="profile-btn" to="/voice-test"><span aria-hidden="true">&#127897;</span> Take the voice test</Link></p>
      )}
      <p><span className="icon" aria-hidden="true">&#128214;</span> I want to learn: <strong>{languageName(profile.learn_language)}</strong></p>
      <p>I can chat in: <strong>{profile.common_languages?.join(", ") || "Not chosen"}</strong></p>
      <Link className="profile-btn" to="/onboarding"><span aria-hidden="true">&#127760;</span> Change languages</Link>
    </div>
  );
}

