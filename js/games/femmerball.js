import { rankByScore } from './rank.js';

const zero = (ids) => Object.fromEntries(ids.map((id) => [id, 0]));
const fill = (ids, n) => Object.fromEntries(ids.map((id) => [id, n]));

export default {
  create(config, sides) {
    const ids = sides.map((s) => s.id);
    return {
      ids,
      sides,
      rounds_total: config.rounds ?? 12,
      ballCount: config.balls ?? 5,
      round: 1,
      balls: fill(ids, config.balls ?? 5),
      finished: [],
      fouls: zero(ids),
      roundFouls: zero(ids),
      points: zero(ids),
      totals: zero(ids),
      rounds: [],
      over: false,
    };
  },

  apply(state, action) {
    if (state.over || !state.ids.includes(action.sideId)) return state;
    const id = action.sideId;

    if (action.type === 'foul') {
      return {
        ...state,
        fouls: { ...state.fouls, [id]: state.fouls[id] + 1 },
        roundFouls: { ...state.roundFouls, [id]: state.roundFouls[id] + 1 },
        totals: { ...state.totals, [id]: state.totals[id] - 1 },
      };
    }

    if (action.type !== 'pot' || state.balls[id] === 0) return state;

    const balls = { ...state.balls, [id]: state.balls[id] - 1 };
    const finished = balls[id] === 0 ? [...state.finished, id] : state.finished;
    if (finished.length < state.ids.length - 1) return { ...state, balls, finished };

    // Round over: 2 / 1 / 0 points.
    const placings = [...finished, ...state.ids.filter((x) => !finished.includes(x))];
    const award = [2, 1, 0];
    const points = { ...state.points };
    const totals = { ...state.totals };
    placings.forEach((sid, i) => {
      points[sid] += award[i] ?? 0;
      totals[sid] += award[i] ?? 0;
    });
    const rounds = [...state.rounds, { placings, fouls: state.roundFouls }];
    const over = rounds.length >= state.rounds_total;
    return {
      ...state,
      points,
      totals,
      rounds,
      over,
      round: over ? state.round : state.round + 1,
      balls: over ? balls : fill(state.ids, state.ballCount),
      finished: over ? finished : [],
      roundFouls: over ? state.roundFouls : zero(state.ids),
    };
  },

  isOver: (state) => state.over,

  result: (state) => rankByScore(state.sides, state.totals),
};
