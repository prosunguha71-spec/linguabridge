import { Link } from "react-router-dom";
import { languageName } from "../data/languages";
import RatingStars from "./RatingStars";

export default function UserCard({ person }) {
  return (
    <div className="user-card">
      <div>
        <strong>{person.full_name}</strong>{" "}
        {person.sameCity && <span className="badge">Same city</span>}
        <p>Teaches {languageName(person.teach_language)} and is learning {languageName(person.learn_language)}.</p>
        {person.city && <p>From {person.city}</p>}
        <p>Can chat in: {person.common_languages?.join(", ")}</p>
        <p>
          {person.ratingCount > 0
            ? <><RatingStars value={Math.round(person.ratingAvg)} /> {person.ratingAvg} from {person.ratingCount} {person.ratingCount === 1 ? "rating" : "ratings"}</>
            : "No ratings yet"}
        </p>
      </div>
      <Link className="button-link" to={`/chat/${person.id}`}>Message</Link>
    </div>
  );
}
