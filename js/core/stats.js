import { currentState, sessionResult } from './session.js';

const empty = () => ({ games: 0, wins: 0, draws: 0 });

export function summarize(history) {
  const out = {};
  const dart = {}; // playerId -> { points, visits }

  for (const session of history) {
    let result;
    let state;
    try {
      state = currentState(session);
      result = sessionResult(session);
    } catch {
      continue; // unknown or broken game in history: skip it
    }
    const placeOf = Object.fromEntries(result.places.map((p) => [p.sideId, p.place]));

    for (const side of session.sides) {
      const won = placeOf[side.id] === 1 && !result.draw;
      const drew = placeOf[side.id] === 1 && result.draw;
      for (const p of side.players) {
        const s = (out[p.id] ??= { name: p.name, ...empty(), byGame: {}, dartAvg: null });
        s.name = p.name;
        const g = (s.byGame[session.gameId] ??= empty());
        s.games++; g.games++;
        if (won) { s.wins++; g.wins++; }
        if (drew) { s.draws++; g.draws++; }
      }
    }

    if (state?.stats) {
      for (const [pid, st] of Object.entries(state.stats)) {
        const d = (dart[pid] ??= { points: 0, visits: 0 });
        d.points += st.points;
        d.visits += st.visits;
      }
    }
  }

  for (const [pid, d] of Object.entries(dart)) {
    if (out[pid] && d.visits > 0) out[pid].dartAvg = Math.round((d.points / d.visits) * 10) / 10;
  }
  return out;
}

// Stats per team (sides with 2+ players). The same players form the same team,
// whatever their order or which side they played on.
export function summarizeTeams(history) {
  const teams = new Map();
  for (const session of history) {
    if (!session.sides?.some((s) => s.players.length > 1)) continue;
    let result;
    let state;
    try {
      state = currentState(session);
      result = sessionResult(session);
    } catch {
      continue;
    }
    const placeOf = Object.fromEntries(result.places.map((p) => [p.sideId, p.place]));
    for (const side of session.sides) {
      if (side.players.length < 2) continue;
      const members = [...side.players].sort((a, b) => a.name.localeCompare(b.name, 'nb'));
      const key = members.map((p) => p.id).sort().join('+');
      const t = teams.get(key) ?? { key, name: '', ...empty(), byGame: {}, points: 0, visits: 0, dartAvg: null };
      t.name = members.map((p) => p.name).join(' & ');
      const g = (t.byGame[session.gameId] ??= empty());
      t.games++; g.games++;
      if (placeOf[side.id] === 1 && !result.draw) { t.wins++; g.wins++; }
      if (placeOf[side.id] === 1 && result.draw) { t.draws++; g.draws++; }
      for (const p of side.players) {
        const st = state?.stats?.[p.id];
        if (st) { t.points += st.points; t.visits += st.visits; }
      }
      teams.set(key, t);
    }
  }
  return [...teams.values()]
    .map(({ points, visits, ...t }) => ({ ...t, dartAvg: visits ? Math.round((points / visits) * 10) / 10 : null }))
    .sort((a, b) => b.wins - a.wins || a.name.localeCompare(b.name, 'nb'));
}
