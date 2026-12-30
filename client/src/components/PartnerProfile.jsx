import WordBoard from "./WordBoard";
import { useEffect, useState } from "react";
import { supabase } from "../services/supabase";
import { getRating } from "../services/ratings";
import { languageName } from "../data/languages";

export default function PartnerProfile({ partnerId }) {
  const [person, setPerson] = useState(null);
  const [rating, setRating] = useState(null);

  useEffect(() => {
    supabase.from("profiles").select("full_name, teach_language, learn_language").eq("id", partnerId).maybeSingle()
      .then(({ data }) => setPerson(data));
    getRating(partnerId).then(setRating).catch(() => {});
  }, [partnerId]);

  if (!person) return null;

  return (
    <aside className="partner-profile">
      <div className="big-avatar">{(person.full_name ?? "?").charAt(0).toUpperCase()}</div>
      <h3>{person.full_name}</h3>
      <p><small>Teaches</small>{languageName(person.teach_language)}</p>
      <p><small>Learning</small>{languageName(person.learn_language)}</p>
      <p><small>Rating</small>{rating?.count ? `${rating.average} from ${rating.count}` : "No ratings yet"}</p>
      <WordBoard partnerId={partnerId} />
    </aside>
  );
}

