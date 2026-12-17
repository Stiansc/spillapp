import femmerball from './femmerball.js';

const engines = new Map();

export function registerEngine(gameId, engine) {
  engines.set(gameId, engine);
}

export function getEngine(gameId) {
  const e = engines.get(gameId);
  if (!e) throw new Error(`Ukjent spill: ${gameId}`);
  return e;
}

registerEngine('femmerball', femmerball);
import { x501, x301 } from './x01.js';
registerEngine('501', x501);
registerEngine('301', x301);
