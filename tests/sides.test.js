import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeSides, shuffle, cycleTeam, shuffleTeams, moveInList } from '../js/core/sides.js';

const players = [
  { id: 'a', name: 'Ola', color: '#f00', emoji: '' },
  { id: 'b', name: 'Kari', color: '#0f0', emoji: '' },
  { id: 'c', name: 'Per', color: '#00f', emoji: '' },
  { id: 'd', name: 'Liv', color: '#ff0', emoji: '' },
];

test('makeSides individual copies name and color', () => {
  const s = makeSides('individual', players.slice(0, 2));
  assert.deepEqual(s, [
    { id: 's1', name: 'Ola', color: '#f00', players: [{ id: 'a', name: 'Ola' }] },
    { id: 's2', name: 'Kari', color: '#0f0', players: [{ id: 'b', name: 'Kari' }] },
  ]);
});

test('makeSides teams builds 2 sides with joined names', () => {
  const s = makeSides('teams', players, [['a', 'c'], ['b', 'd']]);
  assert.equal(s.length, 2);
  assert.equal(s[0].name, 'Ola & Per');
  assert.equal(s[0].color, '#f00');
  assert.deepEqual(s[1].players.map((p) => p.id), ['b', 'd']);
});

test('shuffle with fixed rng is deterministic and keeps all items', () => {
  const rng = () => 0.3;
  const a = shuffle([1, 2, 3, 4, 5], rng);
  const b = shuffle([1, 2, 3, 4, 5], rng);
  assert.deepEqual(a, b);
  assert.deepEqual([...a].sort(), [1, 2, 3, 4, 5]);
  assert.notDeepEqual(a, [1, 2, 3, 4, 5]);
});

test('shuffle does not mutate input', () => {
  const x = [1, 2, 3];
  shuffle(x);
  assert.deepEqual(x, [1, 2, 3]);
});

test('cycleTeam: none -> lag 1 -> lag 2 -> none, appended at the end', () => {
  let t = [[], []];
  t = cycleTeam(t, 'a');
  t = cycleTeam(t, 'b');
  assert.deepEqual(t, [['a', 'b'], []]);
  t = cycleTeam(t, 'a');
  assert.deepEqual(t, [['b'], ['a']]);
  t = cycleTeam(t, 'a');
  assert.deepEqual(t, [['b'], []]);
});

test('makeSides keeps the throwing order given inside each team', () => {
  const s = makeSides('teams', players, [['c', 'a'], ['d', 'b']]);
  assert.deepEqual(s[0].players.map((p) => p.id), ['c', 'a']);
  assert.equal(s[0].name, 'Per & Ola');
});

test('shuffleTeams shuffles members inside teams and keeps every player', () => {
  const rng = () => 0.1;
  const t = shuffleTeams([['a', 'b', 'c'], ['d', 'e']], rng);
  assert.equal(t.length, 2);
  assert.deepEqual(t.flat().sort(), ['a', 'b', 'c', 'd', 'e']);
  assert.deepEqual(t.map((x) => x.length).sort(), [2, 3]);
  assert.notDeepEqual(t, [['a', 'b', 'c'], ['d', 'e']]);
});

test('moveInList moves an item without mutating', () => {
  const a = ['a', 'b', 'c'];
  assert.deepEqual(moveInList(a, 2, 0), ['c', 'a', 'b']);
  assert.deepEqual(a, ['a', 'b', 'c']);
});
