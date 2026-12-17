import { rankByScore } from './rank.js';
import { initTurns, current, passTurn, validDart } from './turns.js';

export default {
  create(config, sides) {
    return {
      sides,
      ...initTurns(sides),
      darts: 0,
      target: Object.fromEntries(sides.map((s) => [s.id, 1])),
      winner: null,
    };
  },

  apply(state, action) {
    if (state.winner || !validDart(action)) return state;
    const { sideId } = current(state);
    let s = state;
    if (action.segment === state.target[sideId]) {
      const t = state.target[sideId] + 1;
      s = { ...state, target: { ...state.target, [sideId]: t } };
      if (t > 20) return { ...s, winner: sideId };
    }
    const darts = s.darts + 1;
    return darts >= 3 ? { ...passTurn(s), darts: 0 } : { ...s, darts };
  },

  isOver: (state) => state.winner != null,

  result: (state) => rankByScore(state.sides, state.target, { winner: state.winner }),
};
