// A trial of the path, not an entry: the one to beat, plus files that changed together before.
module.exports = (finished, open, past) => {
  const near = new Set(finished.changed);
  for (const t of past) if (t.changed.filter((f) => finished.changed.includes(f)).length >= 2) t.changed.forEach((f) => near.add(f));
  return open.names.some((f) => near.has(f));
};
