import { rankByScore } from './rank.js';

function makeCounter({ useTarget }) {
  return {
    create(config, sides) {
      return {
        sides,
        target: useTarget ? config.target ?? 100 : null,
        scores: Object.fromEntries(sides.map((s) => [s.id, 0])),
        over: false,
      };
    },
    apply(state, action) {
      if (state.over) return state;
      if (action?.type === 'finish') return { ...state, over: true };
      const pts = Number(action?.points);
      if (action?.type !== 'add' || !(action.sideId in state.scores) || !Number.isFinite(pts)) return state;
      const scores = { ...state.scores, [action.sideId]: state.scores[action.sideId] + pts };
      const over = state.target != null && scores[action.sideId] >= state.target;
      return { ...state, scores, over };
    },
    isOver: (state) => state.over,
    result: (state) => rankByScore(state.sides, state.scores),
  };
}

export const counter = makeCounter({ useTarget: false });
export const straight = makeCounter({ useTarget: true });
