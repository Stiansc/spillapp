const snap = (p) => ({ id: p.id, name: p.name });

export function makeSides(mode, players, teams = []) {
  if (mode === 'teams') {
    const byId = new Map(players.map((p) => [p.id, p]));
    return teams.map((ids, i) => {
      const members = ids.map((id) => byId.get(id)).filter(Boolean);
      return {
        id: `s${i + 1}`,
        name: members.map((p) => p.name).join(' & '),
        color: members[0]?.color ?? '#888',
        players: members.map(snap),
      };
    });
  }
  return players.map((p, i) => ({
    id: `s${i + 1}`,
    name: p.name,
    color: p.color,
    players: [snap(p)],
  }));
}

export function shuffle(array, rng = Math.random) {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
