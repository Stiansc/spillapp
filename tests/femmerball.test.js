import { test } from 'node:test';
import assert from 'node:assert/strict';
import femmerball from '../js/games/femmerball.js';
import '../js/games/index.js';
import { createSession, addAction, undo, currentState } from '../js/core/session.js';

const sides = ['A', 'B', 'C'].map((id) => ({ id, name: id, color: '#fff', players: [{ id, name: id }] }));
const cfg = { rounds: 12, balls: 5 };
const run = (actions, config = cfg) =>
  actions.reduce((s, a) => femmerball.apply(s, a), femmerball.create(config, sides));
const pots = (id, n) => Array.from({ length: n }, () => ({ type: 'pot', sideId: id }));
const round = (first, second) => [...pots(first, 5), ...pots(second, 5)];

test('starts with 5 balls each, round 1', () => {
  const s = run([]);
  assert.equal(s.round, 1);
  assert.deepEqual(s.balls, { A: 5, B: 5, C: 5 });
});

test('pot decrements', () => {
  assert.equal(run(pots('A', 2)).balls.A, 3);
});

test('first to 0 gets 2, second 1, third 0, round advances', () => {
  const s = run(round('A', 'B'));
  assert.deepEqual(s.totals, { A: 2, B: 1, C: 0 });
  assert.equal(s.round, 2);
  assert.deepEqual(s.balls, { A: 5, B: 5, C: 5 });
  assert.deepEqual(s.rounds[0].placings, ['A', 'B', 'C']);
});

test('foul subtracts 1 and total can go negative', () => {
  const s = run([{ type: 'foul', sideId: 'C' }]);
  assert.equal(s.totals.C, -1);
  assert.equal(s.fouls.C, 1);
});

test('pot for side with 0 balls is ignored', () => {
  const s = run([...pots('A', 5), { type: 'pot', sideId: 'A' }]);
  assert.equal(s.balls.A, 0);
  assert.deepEqual(s.finished, ['A']);
});

test('after 12 rounds isOver and further actions ignored', () => {
  let actions = [];
  for (let i = 0; i < 12; i++) actions = actions.concat(round('A', 'B'));
  const s = run(actions);
  assert.equal(femmerball.isOver(s), true);
  assert.equal(s.round, 12);
  assert.deepEqual(s.totals, { A: 24, B: 12, C: 0 });
  const after = femmerball.apply(s, { type: 'foul', sideId: 'A' });
  assert.deepEqual(after, s);
  const r = femmerball.result(s);
  assert.equal(r.draw, false);
  assert.deepEqual(r.places, [{ sideId: 'A', place: 1 }, { sideId: 'B', place: 2 }, { sideId: 'C', place: 3 }]);
});

test('tie on top gives draw with shared place 1', () => {
  const s = run([...round('A', 'C'), ...round('B', 'C')], { rounds: 2, balls: 5 });
  // A 2+0, B 0+2, C 1+1 → all 2
  assert.equal(femmerball.isOver(s), true);
  const r = femmerball.result(s);
  assert.equal(r.draw, true);
  assert.ok(r.places.every((p) => p.place === 1));
});

test('undo of round-ending pot restores round', () => {
  let ses = createSession('femmerball', cfg, sides);
  for (const a of round('A', 'B')) ses = addAction(ses, a);
  assert.equal(currentState(ses).round, 2);
  ses = undo(ses);
  const s = currentState(ses);
  assert.equal(s.round, 1);
  assert.equal(s.balls.B, 1);
  assert.deepEqual(s.totals, { A: 0, B: 0, C: 0 });
});
