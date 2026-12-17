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

// Teams are kept as arrays of player ids, in throwing order: [[lag 1 …], [lag 2 …]].
// Tapping a player cycles: not playing -> lag 1 -> lag 2 -> not playing (added at the end of a team).
export function cycleTeam(teams, playerId) {
  const at = teams.findIndex((t) => t.includes(playerId));
  const next = teams.map((t) => t.filter((id) => id !== playerId));
  if (at === -1) next[0] = [...next[0], playerId];
  else if (at === 0) next[1] = [...next[1], playerId];
  return next;
}

// Draws both the order of the teams and the throwing order inside each team.
export function shuffleTeams(teams, rng = Math.random) {
  return shuffle(teams.map((t) => shuffle(t, rng)), rng);
}

export function moveInList(list, from, to) {
  const a = [...list];
  a.splice(to, 0, a.splice(from, 1)[0]);
  return a;
}
