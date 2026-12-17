import { test } from 'node:test';
import assert from 'node:assert/strict';
import cricket from '../js/games/cricket.js';
import atc from '../js/games/atc.js';
import { current } from '../js/games/turns.js';

const side = (id) => ({ id, name: id, color: '#fff', players: [{ id: id.toLowerCase(), name: id }] });
const two = [side('A'), side('B')];
const d = (segment, mult = 1) => ({ type: 'dart', segment, mult });
const M = d(0);
const run = (eng, actions) => actions.reduce((s, a) => eng.apply(s, a), eng.create({}, two));

test('cricket: T20 gives 3 marks', () => {
  assert.equal(run(cricket, [d(20, 3)]).marks.A[20], 3);
});

test('cricket: non-cricket numbers do nothing but count as dart', () => {
  const s = run(cricket, [d(5, 3), d(14), d(1)]);
  assert.equal(current(s).sideId, 'B');
  assert.equal(s.points.A, 0);
});

test('cricket: extra marks score only while an opponent is open', () => {
  let s = run(cricket, [d(20, 3), d(20, 2), M]);
  assert.equal(s.points.A, 40);
  s = run(cricket, [d(20, 3), M, M, d(20, 3), M, M, d(20, 3)]);
  assert.equal(s.points.A, 0);
});

test('cricket: closing all with fewer points does not win', () => {
  const B = [d(20, 3), d(20, 3), d(20, 3)]; // B: 20 closed + 120
  const Bmiss = [M, M, M];
  const A = [d(20, 3), d(19, 3), d(18, 3), d(17, 3), d(16, 3), d(15, 3), d(25, 2), d(25, 1), M];
  const s = run(cricket, [M, M, M, ...B, ...A.slice(0, 3), ...Bmiss, ...A.slice(3, 6), ...Bmiss, ...A.slice(6, 9)]);
  assert.equal(s.points.B, 120);
  assert.ok([15, 16, 17, 18, 19, 20, 25].every((n) => s.marks.A[n] === 3));
  assert.equal(cricket.isOver(s), false);
});

test('cricket: closing all with most points wins and later actions ignored', () => {
  const A = [d(20, 3), d(19, 3), d(18, 3), d(17, 3), d(16, 3), d(15, 3), d(25, 2), d(25, 1)];
  const s = run(cricket, [...A.slice(0, 3), M, M, M, ...A.slice(3, 6), M, M, M, ...A.slice(6)]);
  assert.equal(cricket.isOver(s), true);
  assert.equal(cricket.result(s).places[0].sideId, 'A');
  assert.deepEqual(cricket.apply(s, d(20)), s);
});

test('atc: hit target advances, wrong number does nothing', () => {
  const s = run(atc, [d(1), d(5), d(2, 3)]);
  assert.equal(s.target.A, 3);
});

test('atc: hitting 20 wins', () => {
  let s = atc.create({}, two);
  s = { ...s, target: { A: 20, B: 1 } };
  s = atc.apply(s, d(20));
  assert.equal(atc.isOver(s), true);
  assert.equal(atc.result(s).places[0].sideId, 'A');
});
