// Turn order shared by dart games: sides take turns; within a team the players rotate.
export function initTurns(sides) {
  return { turn: 0, playerIdx: Object.fromEntries(sides.map((s) => [s.id, 0])) };
}

export function current(state) {
  const side = state.sides[state.turn];
  const p = side.players[state.playerIdx[side.id] % side.players.length];
  return { sideId: side.id, playerId: p?.id ?? side.id };
}

export function passTurn(state) {
  const side = state.sides[state.turn];
  return {
    ...state,
    turn: (state.turn + 1) % state.sides.length,
    playerIdx: { ...state.playerIdx, [side.id]: state.playerIdx[side.id] + 1 },
  };
}

export const dartValue = (a) => (a.segment === 0 ? 0 : a.segment * a.mult);
export const isDouble = (a) => a.mult === 2 && a.segment > 0;
export const validDart = (a) =>
  a && a.type === 'dart' &&
  ((a.segment >= 0 && a.segment <= 20 && [1, 2, 3].includes(a.mult)) ||
    (a.segment === 25 && [1, 2].includes(a.mult)));
