import "../lessons.css";
import { useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import SpeakButton from "../components/SpeakButton";
import { LESSONS } from "../data/lessons";
import { languageName, speechCode } from "../data/languages";
import "../voice.css";
import "../extras.css";

export default function Lessons() {
  const { profile } = useAuth();
  const [topicId, setTopicId] = useState(LESSONS[0].id);
  if (!profile) return <p className="center">Loading...</p>;

  const learn = profile.learn_language;
  const know = profile.teach_language;
  const topic = LESSONS.find((t) => t.id === topicId);
  if (!topic.items[0][learn]) return <div className="panel wide lessons-card"><h2>{languageName(learn)} lessons</h2><p>Lessons for this language are coming soon.</p></div>;

  return (
    <div className="panel wide lessons-card">
      <h2>{languageName(learn)} lessons</h2>
      <p><Link to="/levels">&#127942; Play English levels</Link></p>
      <div className="topics">
        {LESSONS.map((t) => (
          <button key={t.id} className={t.id === topicId ? "" : "secondary"} onClick={() => setTopicId(t.id)}>
            {t.title}
          </button>
        ))}
      </div>
      <ul className="phrases">
        {topic.items.map((item) => (
          <li key={item.en}>
            <div>
              <p className="phrase" lang={learn}>{item[learn]}</p>
              <p className="meaning">{item[know] ?? item.en}</p>
            </div>
            <SpeakButton text={item[learn]} lang={speechCode(learn)} />
          </li>
        ))}
      </ul>
    </div>
  );
}



