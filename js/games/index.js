import femmerball from './femmerball.js';
import { x501, x301 } from './x01.js';
import cricket from './cricket.js';
import atc from './atc.js';
import frames from './frames.js';
import { counter, straight } from './counter.js';

const engines = new Map();

export function registerEngine(gameId, engine) {
  engines.set(gameId, engine);
}

export function getEngine(gameId) {
  const e = engines.get(gameId);
  if (!e) throw new Error(`Ukjent spill: ${gameId}`);
  return e;
}

// kind tells the UI which play screen to use.
export const CATALOGUE = [
  { id: '501', name: '501', category: 'dart', kind: 'x01', minPlayers: 1, maxPlayers: 8, teams: true, defaults: { doubleOut: true } },
  { id: '301', name: '301', category: 'dart', kind: 'x01', minPlayers: 1, maxPlayers: 8, teams: true, defaults: { doubleOut: true } },
  { id: 'cricket', name: 'Cricket', category: 'dart', kind: 'cricket', minPlayers: 2, maxPlayers: 8, teams: true, defaults: {} },
  { id: 'atc', name: 'Around the Clock', category: 'dart', kind: 'atc', minPlayers: 1, maxPlayers: 8, teams: true, defaults: {} },
  { id: 'femmerball', name: 'Femmerball', category: 'biljard', kind: 'femmerball', minPlayers: 3, maxPlayers: 3, teams: false, defaults: { rounds: 12, balls: 5 } },
  { id: '8ball', name: '8-ball', category: 'biljard', kind: 'frames', minPlayers: 2, maxPlayers: 8, teams: true, defaults: { raceTo: 5 } },
  { id: '9ball', name: '9-ball', category: 'biljard', kind: 'frames', minPlayers: 2, maxPlayers: 8, teams: true, defaults: { raceTo: 5 } },
  { id: 'snooker', name: 'Snooker', category: 'biljard', kind: 'snooker', minPlayers: 2, maxPlayers: 8, teams: true, defaults: {} },
  { id: 'straight', name: 'Straight pool', category: 'biljard', kind: 'straight', minPlayers: 2, maxPlayers: 8, teams: true, defaults: { target: 100 } },
  { id: 'free', name: 'Fri teller', category: 'annet', kind: 'free', minPlayers: 1, maxPlayers: 8, teams: false, defaults: {} },
];

export const gameInfo = (id) => CATALOGUE.find((g) => g.id === id);

registerEngine('501', x501);
registerEngine('301', x301);
registerEngine('cricket', cricket);
registerEngine('atc', atc);
registerEngine('femmerball', femmerball);
registerEngine('8ball', frames);
registerEngine('9ball', frames);
registerEngine('snooker', counter);
registerEngine('straight', straight);
registerEngine('free', counter);
