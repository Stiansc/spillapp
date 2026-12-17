import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from '../js/core/stats.js';
import { createSession, addAction } from '../js/core/session.js';
import { createStore } from '../js/core/store.js';
import { makeSides } from '../js/core/sides.js';
import { memoryBackend } from './helpers.js';
import '../js/games/index.js';

const P = [
  { id: 'a', name: 'Ola', color: '#f00' }, { id: 'b', name: 'Kari', color: '#0f0' },
  { id: 'c', name: 'Per', color: '#00f' }, { id: 'd', name: 'Liv', color: '#ff0' },
];
const play = (gameId, cfg, sides, actions) =>
  actions.reduce((s, a) => addAction(s, a), createSession(gameId, cfg, sides));

test('win counted for both team members', () => {
  const sides = makeSides('teams', P, [['a', 'b'], ['c', 'd']]);
  const g = play('8ball', { raceTo: 1 }, sides, [{ type: 'frame', sideId: 's1' }]);
  const st = summarize([g]);
  assert.equal(st.a.wins, 1);
  assert.equal(st.b.wins, 1);
  assert.equal(st.c.wins, 0);
  assert.equal(st.c.games, 1);
  assert.deepEqual(st.a.byGame['8ball'], { games: 1, wins: 1, draws: 0 });
});

test('femmerball draw counted as draw for tied players', () => {
  const sides = makeSides('individual', P.slice(0, 3));
  const pots = (id) => Array.from({ length: 5 }, () => ({ type: 'pot', sideId: id }));
  const g = play('femmerball', { rounds: 2, balls: 5 }, sides,
    [...pots('s1'), ...pots('s3'), ...pots('s2'), ...pots('s3')]);
  const st = summarize([g]);
  assert.equal(st.a.draws, 1);
  assert.equal(st.b.draws, 1);
  assert.equal(st.c.draws, 1);
  assert.equal(st.a.wins, 0);
});

test('dartAvg from x01 stats', () => {
  const sides = makeSides('individual', P.slice(0, 2));
  const g = play('501', {}, sides, [
    { type: 'total', points: 60 }, { type: 'total', points: 40 }, { type: 'total', points: 100 },
  ]);
  const st = summarize([g]);
  assert.equal(st.a.dartAvg, 80);
  assert.equal(st.b.dartAvg, 40);
});

test('history keeps name of deleted player', () => {
  const sides = makeSides('individual', P.slice(0, 2));
  const g = play('free', {}, sides, [{ type: 'finish' }]);
  const st = summarize([g]);
  assert.equal(st.a.name, 'Ola');
});

test('import rejects invalid file and keeps data', () => {
  const s = createStore(memoryBackend());
  s.savePlayers([P[0]]);
  assert.throws(() => s.importAll('ikke json'), { message: 'Ugyldig backup-fil' });
  assert.throws(() => s.importAll(JSON.stringify({ app: 'annet' })), { message: 'Ugyldig backup-fil' });
  assert.deepEqual(s.getPlayers(), [P[0]]);
});
