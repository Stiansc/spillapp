import { rankByScore } from './rank.js';

export default {
  create(config, sides) {
    return {
      sides,
      raceTo: config.raceTo ?? 5,
      scores: Object.fromEntries(sides.map((s) => [s.id, 0])),
      winner: null,
    };
  },
  apply(state, action) {
    if (state.winner || action?.type !== 'frame' || !(action.sideId in state.scores)) return state;
    const scores = { ...state.scores, [action.sideId]: state.scores[action.sideId] + 1 };
    return { ...state, scores, winner: scores[action.sideId] >= state.raceTo ? action.sideId : null };
  },
  isOver: (state) => state.winner != null,
  result: (state) => rankByScore(state.sides, state.scores),
};
