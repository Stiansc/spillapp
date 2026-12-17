import { rankByScore } from './rank.js';
import { initTurns, current, passTurn, validDart } from './turns.js';

export const CRICKET_NUMBERS = [20, 19, 18, 17, 16, 15, 25];
const blank = () => Object.fromEntries(CRICKET_NUMBERS.map((n) => [n, 0]));

function afterDart(state) {
  const darts = state.darts + 1;
  return darts >= 3 ? { ...passTurn(state), darts: 0 } : { ...state, darts };
}

export default {
  create(config, sides) {
    return {
      sides,
      ...initTurns(sides),
      darts: 0,
      marks: Object.fromEntries(sides.map((s) => [s.id, blank()])),
      points: Object.fromEntries(sides.map((s) => [s.id, 0])),
      winner: null,
    };
  },

  apply(state, action) {
    if (state.winner || !validDart(action)) return state;
    const { sideId } = current(state);
    const n = action.segment;
    if (!CRICKET_NUMBERS.includes(n)) return afterDart(state);

    const had = state.marks[sideId][n];
    const total = had + action.mult;
    const extra = Math.max(0, total - Math.max(had, 3));
    const opponentsOpen = state.sides.some((s) => s.id !== sideId && state.marks[s.id][n] < 3);
    const marks = { ...state.marks, [sideId]: { ...state.marks[sideId], [n]: Math.min(3, total) } };
    const points = { ...state.points, [sideId]: state.points[sideId] + (opponentsOpen ? extra * n : 0) };
    let s = { ...state, marks, points };

    const allClosed = CRICKET_NUMBERS.every((x) => marks[sideId][x] === 3);
    const best = state.sides.every((o) => points[sideId] >= points[o.id]);
    if (allClosed && best) return { ...s, winner: sideId };
    return afterDart(s);
  },

  isOver: (state) => state.winner != null,

  result: (state) => rankByScore(state.sides, state.points, { winner: state.winner }),
};
