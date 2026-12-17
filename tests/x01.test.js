import { test } from 'node:test';
import assert from 'node:assert/strict';
import { x501, checkout, current } from '../js/games/x01.js';
import '../js/games/index.js';
import { createSession, addAction, undo, currentState } from '../js/core/session.js';

const side = (id, ...pl) => ({ id, name: id, color: '#fff', players: pl.map((p) => ({ id: p, name: p })) });
const two = [side('A', 'a'), side('B', 'b')];
const d = (segment, mult = 1) => ({ type: 'dart', segment, mult });
const run = (actions, cfg = { doubleOut: true }, sides = two, start) => {
  let s = x501.create(cfg, sides);
  if (start) s = { ...s, scores: { ...s.scores, ...start }, visit: { ...s.visit, startScore: start[sides[0].id] ?? s.visit.startScore } };
  return actions.reduce((st, a) => x501.apply(st, a), s);
};

test('three T20 from 501 gives 321 and passes turn', () => {
  const s = run([d(20, 3), d(20, 3), d(20, 3)]);
  assert.equal(s.scores.A, 321);
  assert.equal(current(s).sideId, 'B');
});

test('bust below zero restores score', () => {
  const s = run([d(20, 3), d(20, 1)], undefined, undefined, { A: 70 });
  assert.equal(s.scores.A, 70);
  assert.equal(current(s).sideId, 'B');
});

test('finishing on single with doubleOut is bust', () => {
  const s = run([d(20, 1)], undefined, undefined, { A: 20 });
  assert.equal(s.scores.A, 20);
  assert.equal(s.winner, null);
});

test('leaving 1 with doubleOut is bust', () => {
  const s = run([d(19, 1)], undefined, undefined, { A: 20 });
  assert.equal(s.scores.A, 20);
});

test('finishing on single without doubleOut wins', () => {
  const s = run([d(20, 1)], { doubleOut: false }, undefined, { A: 20 });
  assert.equal(s.winner, 'A');
  assert.equal(x501.isOver(s), true);
});

test('D20 from 40 wins', () => {
  const s = run([d(20, 2)], undefined, undefined, { A: 40 });
  assert.equal(s.winner, 'A');
  assert.deepEqual(x501.result(s).places[0], { sideId: 'A', place: 1 });
});

test('team rotation: A1, B1, A2, B2, A1', () => {
  const teams = [side('A', 'a1', 'a2'), side('B', 'b1', 'b2')];
  let s = x501.create({ doubleOut: true }, teams);
  const seen = [];
  for (let v = 0; v < 5; v++) {
    seen.push(current(s).playerId);
    for (let i = 0; i < 3; i++) s = x501.apply(s, d(1));
  }
  assert.deepEqual(seen, ['a1', 'b1', 'a2', 'b2', 'a1']);
});

test('total entry of 100 subtracts and passes turn', () => {
  const s = run([{ type: 'total', points: 100 }]);
  assert.equal(s.scores.A, 401);
  assert.equal(current(s).sideId, 'B');
});

test('total over 180 ignored', () => {
  const s0 = run([]);
  assert.deepEqual(run([{ type: 'total', points: 181 }]), s0);
});

test('total entry only allowed at start of visit', () => {
  const s = run([d(1), { type: 'total', points: 60 }]);
  assert.equal(s.scores.A, 500);
});

test('undo after bust restores the bust dart visit', () => {
  let ses = createSession('501', { doubleOut: true }, two);
  for (const a of [d(20, 3), d(20, 3), d(20, 3), d(1), d(1), d(1), d(20, 3), d(20, 3), d(20, 3)]) ses = addAction(ses, a);
  // A: 501-180=321, B: 498, A: 141
  for (const a of [d(1), d(1), d(1), d(20, 3), d(20, 3), d(20, 1)]) ses = addAction(ses, a);
  // B 495; A 141-120=21, then S20 → 1 → bust → 141
  assert.equal(currentState(ses).scores.A, 141);
  ses = undo(ses);
  const s = currentState(ses);
  assert.equal(s.scores.A, 21);
  assert.equal(s.visit.darts.length, 2);
  assert.equal(current(s).sideId, 'A');
});

test('checkout(170) -> T20 T20 BULL', () => {
  assert.deepEqual(checkout(170, true), ['T20', 'T20', 'BULL']);
});
test('checkout(40) -> D20', () => assert.deepEqual(checkout(40, true), ['D20']));
test('checkout(169) -> null', () => assert.equal(checkout(169, true), null));
test('checkout(3, single out) is one dart', () => assert.deepEqual(checkout(3, false), ['S3']));

test('checkout respects darts left', () => {
  assert.deepEqual(checkout(100, true, 2), ['T20', 'D20']);
  assert.equal(checkout(100, true, 1), null);
  assert.deepEqual(checkout(40, true, 1), ['D20']);
  assert.equal(checkout(170, true, 2), null);
});

test('stats average: visits of 60 and 100', () => {
  let s = run([d(20), d(20), d(20)]);
  s = x501.apply(s, { type: 'total', points: 0 }); // B
  s = x501.apply(s, { type: 'total', points: 100 }); // A
  assert.deepEqual(s.stats.a, { points: 160, visits: 2 });
});
