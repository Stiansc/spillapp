import { rankByScore } from './rank.js';
import { initTurns, current, passTurn, dartValue, isDouble, validDart } from './turns.js';

export { current };

function addStat(state, playerId, points) {
  const prev = state.stats[playerId] ?? { points: 0, visits: 0 };
  return { ...state.stats, [playerId]: { points: prev.points + points, visits: prev.visits + 1 } };
}

function endVisit(state, scored) {
  const { sideId, playerId } = current(state);
  const next = passTurn({ ...state, stats: addStat(state, playerId, scored) });
  const nextSide = next.sides[next.turn].id;
  return { ...next, visit: { darts: [], startScore: next.scores[nextSide] } };
}

function makeEngine(start) {
  return {
    create(config, sides) {
      const scores = Object.fromEntries(sides.map((s) => [s.id, start]));
      return {
        start,
        doubleOut: config.doubleOut !== false,
        sides,
        scores,
        ...initTurns(sides),
        visit: { darts: [], startScore: start },
        stats: {},
        winner: null,
      };
    },

    apply(state, action) {
      if (state.winner) return state;
      const { sideId } = current(state);
      const score = state.scores[sideId];

      if (action?.type === 'total') {
        const pts = Number(action.points);
        if (state.visit.darts.length > 0 || !Number.isInteger(pts) || pts < 0 || pts > 180) return state;
        const left = score - pts;
        if (left < 0 || (state.doubleOut && left === 1)) return endVisit(state, 0);
        const s = { ...state, scores: { ...state.scores, [sideId]: left } };
        if (left === 0) {
          const { playerId } = current(s);
          return { ...s, winner: sideId, stats: addStat(s, playerId, pts) };
        }
        return endVisit(s, pts);
      }

      if (!validDart(action)) return state;
      const left = score - dartValue(action);
      const darts = [...state.visit.darts, action];
      const bust = left < 0 || (state.doubleOut && (left === 1 || (left === 0 && !isDouble(action))));
      if (bust) {
        const s = { ...state, scores: { ...state.scores, [sideId]: state.visit.startScore } };
        return endVisit(s, 0);
      }
      const s = { ...state, scores: { ...state.scores, [sideId]: left }, visit: { ...state.visit, darts } };
      if (left === 0) {
        const { playerId } = current(s);
        return { ...s, winner: sideId, stats: addStat(s, playerId, state.visit.startScore) };
      }
      if (darts.length === 3) return endVisit(s, state.visit.startScore - left);
      return s;
    },

    isOver: (state) => state.winner != null,

    result: (state) => rankByScore(state.sides, state.scores, { lowerIsBetter: true, winner: state.winner }),
  };
}

export const x501 = makeEngine(501);
export const x301 = makeEngine(301);

// ---- Checkout suggestions ----
const ALL = [];
for (let n = 20; n >= 1; n--) ALL.push({ label: `T${n}`, v: n * 3, dbl: false });
for (let n = 20; n >= 1; n--) ALL.push({ label: `D${n}`, v: n * 2, dbl: true });
for (let n = 20; n >= 1; n--) ALL.push({ label: `S${n}`, v: n, dbl: false });
ALL.push({ label: 'BULL', v: 50, dbl: true }, { label: '25', v: 25, dbl: false });
const BY_VALUE = [...ALL].sort((a, b) => b.v - a.v);
const finishers = (doubleOut) => {
  const doubles = ALL.filter((x) => x.dbl);
  const singles = ALL.filter((x) => x.label.startsWith('S') || x.label === '25');
  const trebles = ALL.filter((x) => x.label.startsWith('T'));
  return doubleOut ? doubles : [...doubles, ...singles, ...trebles];
};

export function checkout(remaining, doubleOut = true, dartsLeft = 3) {
  if (!Number.isInteger(remaining) || remaining < 1 || remaining > 170 || dartsLeft < 1) return null;
  const fin = finishers(doubleOut);
  const last = (r) => fin.find((x) => x.v === r);
  const one = last(remaining);
  if (one) return [one.label];
  if (dartsLeft < 2) return null;
  for (const a of BY_VALUE) {
    const l = last(remaining - a.v);
    if (l) return [a.label, l.label];
  }
  if (dartsLeft < 3) return null;
  for (const a of BY_VALUE) {
    for (const b of BY_VALUE) {
      const l = last(remaining - a.v - b.v);
      if (l) return [a.label, b.label, l.label];
    }
  }
  return null;
}
