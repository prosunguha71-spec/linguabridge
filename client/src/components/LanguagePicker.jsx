import { LANGUAGES } from "../data/languages";

export default function LanguagePicker({ label, value, onChange, exclude }) {
  return (
    <label className="field">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} required>
        <option value="">Choose a language</option>
        {LANGUAGES.filter((l) => l.code !== exclude).map((l) => (
          <option key={l.code} value={l.code}>{l.name}</option>
        ))}
      </select>
    </label>
  );
}
