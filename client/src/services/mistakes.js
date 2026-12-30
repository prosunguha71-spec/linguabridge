const read = (key) => {
  try { return JSON.parse(localStorage.getItem('missed-' + key)) || {}; } catch { return {}; }
};

const mix = (list) => [...list].sort(() => Math.random() - 0.5);

// A missed word stays until it is answered correctly twice
export function remember(key, word, correct) {
  const missed = read(key);
  if (!correct) missed[word] = 2;
  else if (missed[word]) {
    missed[word] -= 1;
    if (!missed[word]) delete missed[word];
  }
  try { localStorage.setItem('missed-' + key, JSON.stringify(missed)); } catch { /* storage unavailable */ }
}

// Swap up to 2 new questions for words the child missed earlier
export function addReview(key, questions, allWords) {
  const missed = read(key);
  const old = mix(allWords.filter((w) => missed[w.word] && !questions.some((q) => q.word === w.word))).slice(0, 2);
  const review = old.map((w) => ({
    ...w,
    review: true,
    options: mix([w, ...mix(allWords.filter((x) => x.word !== w.word)).slice(0, 2)]),
  }));
  return mix([...questions.slice(0, questions.length - review.length), ...review]);
}
