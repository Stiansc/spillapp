import { sessionResult } from './session.js';
import { gameInfo } from '../games/index.js';

const when = (s) => s.finishedAt ?? s.startedAt;

// A finished game, ready to show in the history list.
export function describeGame(session) {
  const base = {
    id: session.id,
    gameId: session.gameId,
    gameName: gameInfo(session.gameId)?.name ?? session.gameId,
    date: when(session),
    minutes: session.finishedAt && session.startedAt
      ? Math.round((Date.parse(session.finishedAt) - Date.parse(session.startedAt)) / 60000) : null,
    sides: session.sides ?? [],
  };
  try {
    const r = sessionResult(session);
    const side = (id) => base.sides.find((s) => s.id === id);
    const places = r.places.map((p) => ({
      sideId: p.sideId, place: p.place, name: side(p.sideId)?.name ?? '?',
      color: side(p.sideId)?.color ?? '#888', score: r.scores[p.sideId],
    }));
    return { ...base, draw: r.draw, places, winners: places.filter((p) => p.place === 1).map((p) => p.name), broken: false };
  } catch {
    return { ...base, draw: false, places: [], winners: [], broken: true };
  }
}

// Newest first; optionally only one game type and/or games one player took part in.
export function filterHistory(history, { gameId = null, playerId = null } = {}) {
  return history
    .filter((s) => !gameId || s.gameId === gameId)
    .filter((s) => !playerId || (s.sides ?? []).some((side) => side.players.some((p) => p.id === playerId)))
    .sort((a, b) => Date.parse(when(b)) - Date.parse(when(a)));
}

// Everyone who appears in the history (also deleted players), sorted by name.
export function historyPlayers(history) {
  const m = new Map();
  for (const s of history) for (const side of s.sides ?? []) for (const p of side.players) m.set(p.id, p.name);
  return [...m].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name, 'nb'));
}
