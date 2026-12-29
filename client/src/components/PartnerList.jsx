import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMatches } from "../services/match";
import { languageName } from "../data/languages";

export default function PartnerList({ activeId }) {
  const [people, setPeople] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    getMatches().then(setPeople).catch((e) => setError(e.message));
  }, []);

  const shown = (people ?? []).filter((p) =>
    (p.full_name ?? "").toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <aside className="partner-list">
      <h3>Partners</h3>
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name" />
      {error && <p>{error}</p>}
      {!people && !error && <p>Loading...</p>}
      {people && shown.length === 0 && <p>No partners found.</p>}
      {shown.map((p) => (
        <Link key={p.id} to={`/chat/${p.id}`} className={p.id === activeId ? "person active" : "person"}>
          <span className="avatar">{(p.full_name ?? "?").charAt(0).toUpperCase()}</span>
          <span><strong>{p.full_name}</strong><small>Teaches {languageName(p.teach_language)}</small></span>
        </Link>
      ))}
    </aside>
  );
}
