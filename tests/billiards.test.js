import { test } from 'node:test';
import assert from 'node:assert/strict';
import frames from '../js/games/frames.js';
import { counter, straight } from '../js/games/counter.js';
import { CATALOGUE, getEngine } from '../js/games/index.js';

const two = ['A', 'B'].map((id) => ({ id, name: id, color: '#fff', players: [{ id, name: id }] }));
const run = (eng, cfg, actions) => actions.reduce((s, a) => eng.apply(s, a), eng.create(cfg, two));

test('frames race to 3 ends at 3', () => {
  const f = (sideId) => ({ type: 'frame', sideId });
  const s = run(frames, { raceTo: 3 }, [f('A'), f('B'), f('A'), f('A')]);
  assert.equal(frames.isOver(s), true);
  assert.deepEqual(frames.result(s).scores, { A: 3, B: 1 });
  assert.deepEqual(frames.apply(s, f('B')), s);
});

test('counter add negative', () => {
  const s = run(counter, {}, [{ type: 'add', sideId: 'A', points: -3 }]);
  assert.equal(s.scores.A, -3);
});

test('counter finish ends game and ranks by score', () => {
  const s = run(counter, {}, [{ type: 'add', sideId: 'B', points: 5 }, { type: 'finish' }]);
  assert.equal(counter.isOver(s), true);
  assert.equal(counter.result(s).places[0].sideId, 'B');
});

test('straight pool ends at target', () => {
  const s = run(straight, { target: 10 }, [{ type: 'add', sideId: 'A', points: 10 }]);
  assert.equal(straight.isOver(s), true);
});

test('catalogue: every entry has a registered engine', () => {
  for (const g of CATALOGUE) assert.ok(getEngine(g.id), g.id);
  assert.equal(CATALOGUE.length, 10);
});

test('catalogue: femmerball is exactly 3 players and no teams', () => {
  const f = CATALOGUE.find((g) => g.id === 'femmerball');
  assert.equal(f.minPlayers, 3);
  assert.equal(f.maxPlayers, 3);
  assert.equal(f.teams, false);
  assert.equal(f.category, 'biljard');
});
