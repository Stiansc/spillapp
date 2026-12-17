// Ranks sides by score (higher is better unless lowerIsBetter). Equal score → equal place.
export function rankByScore(sides, scores, { lowerIsBetter = false, winner = null } = {}) {
  const order = [...sides].sort((a, b) => {
    if (winner) {
      if (a.id === winner) return -1;
      if (b.id === winner) return 1;
    }
    return lowerIsBetter ? scores[a.id] - scores[b.id] : scores[b.id] - scores[a.id];
  });
  const places = [];
  order.forEach((s, i) => {
    const prev = order[i - 1];
    const same = prev && prev.id !== winner && s.id !== winner && scores[prev.id] === scores[s.id];
    places.push({ sideId: s.id, place: same ? places[i - 1].place : i + 1 });
  });
  const draw = places.filter((p) => p.place === 1).length > 1;
  return { places, draw, scores: { ...scores } };
}
