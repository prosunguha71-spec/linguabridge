import GuidedTalk from "../components/GuidedTalk";
import Dictionary, { CODES } from "../components/Dictionary";
import { useWrongWords } from "../services/wrongWords";
import { useSpellNotes } from "../services/spelling";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useChat from "../hooks/useChat";
import { supabase } from "../services/supabase";
import { getRating, rateUser, reportUser, REPORT_REASONS } from "../services/ratings";
import { speechCode, languageName } from "../data/languages";
import MessageBubble from "../components/MessageBubble";
import RatingStars from "../components/RatingStars";
import "../voice.css";
import "../social.css";
import "../extras.css";
import "../chat-glass.css";
import "../chat-dream.css";
import PartnerList from "../components/PartnerList";
import PartnerProfile from "../components/PartnerProfile";

export default function Chat() {
  const { partnerId } = useParams();
  return (
    <div className="chat-layout">
      <PartnerList activeId={partnerId} />
      <ChatRoom key={partnerId} />
      <PartnerProfile key={'profile-' + partnerId} partnerId={partnerId} />
    </div>
  );
}

function ChatRoom() {
  const { partnerId } = useParams();
  const { user, profile } = useAuth();
  const { messages, send, error } = useChat(partnerId);
  const [partner, setPartner] = useState(null);
  const [rating, setRating] = useState({ average: null, count: 0, mine: 0 });
  const [text, setText] = useState(""); const [practising, setPractising] = useState(true);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const [reason, setReason] = useState("spam");
  const bottomRef = useRef(null); useWrongWords(partnerId); const notes = useSpellNotes(partnerId);

  useEffect(() => {
    supabase.from("profiles").select("full_name, teach_language, common_languages").eq("id", partnerId).maybeSingle()
      .then(({ data }) => setPartner(data));
    getRating(partnerId).then(setRating).catch(() => {});
  }, [partnerId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const [picked, setPicked] = useState("");
  const shared = (profile?.common_languages ?? []).filter((n) => partner?.common_languages?.includes(n));
  const chatLanguage = shared.includes(picked) ? picked : shared[0];
  const translateTo = CODES[chatLanguage] ?? profile?.teach_language;

  async function handleSend(e) {
    e.preventDefault();
    const content = text.trim();
    if (!content) return;
    setSending(true);
    if (await send(content, practising ? profile?.learn_language : null)) setText("");
    setSending(false);
  }

  async function handleRate(stars) {
    setNotice("");
    try {
      await rateUser(partnerId, stars);
      setRating(await getRating(partnerId));
      setNotice("Thanks for rating.");
    } catch (e) {
      setNotice(e.message);
    }
  }

  async function handleReport() {
    setNotice("");
    try {
      await reportUser(partnerId, reason);
      setNotice("Report sent. Thank you.");
    } catch (e) {
      setNotice(e.message);
    }
  }

  return (
    <div className="panel wide chat-glass">
      <div className="chat-header">
        <h2>{partner?.full_name ?? "Chat"}</h2>
        <div className="chat-actions">
          <Link className="button-link" to={`/call/${partnerId}`}>Voice call</Link>
          <Link to="/matches">All partners</Link>
        </div>
      </div>

      <div className="rating-row">
        <span>Your rating:</span>
        <RatingStars value={rating.mine} onChange={handleRate} />
        {rating.count > 0 && <span>Average {rating.average} from {rating.count}</span>}
      </div>

      <div className="messages">
        {messages.length === 0 && <p>Say hello. Write in either language.</p>}
        {messages.map((m) => (
          <div key={m.id} className={m.sender_id === user.id ? "row mine" : "row theirs"}><MessageBubble key={translateTo}
            message={m}
            mine={m.sender_id === user.id}
            translateTo={translateTo}
            listenLang={speechCode(partner?.teach_language)}
          />{notes[m.id] && <p className="spell-note">{notes[m.id]}</p>}</div>
        ))}
        {messages.length === 0 && (
          <div className="starters">
            {(profile?.learn_language === "es"
              ? ["\u00a1Hola! Mucho gusto en conocerle.", "\u00bfC\u00f3mo est\u00e1 usted hoy?", "\u00bfPodr\u00eda contarme un poco sobre usted?"]
              : ["Hello! It's nice to meet you.", "How are you today?", "Could you tell me a little about yourself?"]
            ).map((q) => <button type="button" key={q} onClick={() => setText(q)}>{q}</button>)}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {error && <p className="error">{error}</p>}
      {notice && <p className="notice">{notice}</p>}
      {shared.length > 0 ? (
        <label>Translate into{" "}
          <select value={chatLanguage} onChange={(e) => setPicked(e.target.value)}>
            {shared.map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
      ) : <p>No common language yet. Both of you can add one in your languages page.</p>}
      <Dictionary />
      <label className="practice-switch"><input type="checkbox" checked={practising} onChange={(e) => setPractising(e.target.checked)} /> Practising {languageName(profile?.learn_language)}</label>
      <GuidedTalk lang={profile?.learn_language} onPick={setText} />
      <form className="send-row" onSubmit={handleSend}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message" maxLength={1000} />
        <button disabled={sending || !text.trim()}>Send</button>
      </form>

      <details>
        <summary>Report this person</summary>
        <p>
          <select value={reason} onChange={(e) => setReason(e.target.value)}>
            {REPORT_REASONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <button type="button" className="secondary" onClick={handleReport}>Send report</button>
        </p>
      </details>
    </div>
  );
}









