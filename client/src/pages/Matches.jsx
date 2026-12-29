import "../matches.css";
import { useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import { getMatches } from "../services/match";
import UserCard from "../components/UserCard";
import { languageName } from "../data/languages";
import "../voice.css";
import "../social.css";

export default function Matches() {
  const { profile } = useAuth();
  const [people, setPeople] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getMatches().then(setPeople).catch((e) => setError(e.message));
  }, []);

  return (
    <div className="partners-page panel wide">
      <h2>Language partners</h2>
      {profile && (
        <p>
          Verified teachers of {languageName(profile.learn_language)} who want to learn{" "}
          {languageName(profile.teach_language)}.
        </p>
      )}
      {error && <p className="error">{error}</p>}
      {!people && !error && <p>Loading...</p>}
      {people?.length === 0 && (
        <p>No partners yet. People appear here after they pass the voice test. Invite a friend and check again.</p>
      )}
      {people?.map((p) => <UserCard key={p.id} person={p} />)}
    </div>
  );
}


