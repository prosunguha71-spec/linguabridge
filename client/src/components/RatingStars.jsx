// Read-only when onChange is not given, clickable when it is
export default function RatingStars({ value = 0, onChange }) {
  const stars = [1, 2, 3, 4, 5];
  if (!onChange) {
    return (
      <span className="stars" role="img" aria-label={`${value} out of 5 stars`}>
        {stars.map((n) => (n <= value ? "★" : "☆"))}
      </span>
    );
  }
  return (
    <span className="stars" role="group" aria-label="Rate from 1 to 5 stars">
      {stars.map((n) => (
        <button key={n} type="button" className="star" aria-label={`${n} stars`} onClick={() => onChange(n)}>
          {n <= value ? "★" : "☆"}
        </button>
      ))}
    </span>
  );
}
