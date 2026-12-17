import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeGame, filterHistory, historyPlayers } from '../js/core/history.js';
import { createSession, addAction } from '../js/core/session.js';
import { createStore } from '../js/core/store.js';
import { makeSides } from '../js/core/sides.js';
import { memoryBackend } from './helpers.js';
import '../js/games/index.js';

const P = [
  { id: 'a', name: 'Ola', color: '#f00' }, { id: 'b', name: 'Kari', color: '#0f0' }, { id: 'c', name: 'Per', color: '#00f' },
];
const play = (gameId, cfg, sides, actions, startedAt, finishedAt) => ({
  ...actions.reduce((s, a) => addAction(s, a), createSession(gameId, cfg, sides)),
  startedAt, finishedAt,
});

const g8 = play('8ball', { raceTo: 2 }, makeSides('individual', P.slice(0, 2)),
  [{ type: 'frame', sideId: 's2' }, { type: 'frame', sideId: 's2' }],
  '2026-12-10T18:00:00.000Z', '2026-12-10T18:42:00.000Z');
const gFree = play('free', {}, makeSides('individual', [P[0], P[2]]),
  [{ type: 'add', sideId: 's1', points: 3 }, { type: 'add', sideId: 's2', points: 3 }, { type: 'finish' }],
  '2026-12-12T20:00:00.000Z', '2026-12-12T20:05:00.000Z');

test('describeGame: winner, scores, duration', () => {
  const d = describeGame(g8);
  assert.equal(d.gameName, '8-ball');
  assert.equal(d.draw, false);
  assert.deepEqual(d.winners, ['Kari']);
  assert.deepEqual(d.places.map((p) => [p.place, p.name, p.score]), [[1, 'Kari', 2], [2, 'Ola', 0]]);
  assert.equal(d.minutes, 42);
  assert.equal(d.date, '2026-12-10T18:42:00.000Z');
});

test('describeGame: draw', () => {
  const d = describeGame(gFree);
  assert.equal(d.draw, true);
  assert.deepEqual(d.winners.sort(), ['Ola', 'Per']);
});

test('describeGame: broken session does not throw', () => {
  const d = describeGame({ id: 'x', gameId: 'ukjent', sides: [], actions: [], startedAt: '2026-01-01T00:00:00.000Z' });
  assert.equal(d.broken, true);
  assert.equal(d.gameName, 'ukjent');
});

test('filterHistory: newest first, by game and by player', () => {
  const h = [g8, gFree];
  assert.deepEqual(filterHistory(h).map((s) => s.gameId), ['free', '8ball']);
  assert.deepEqual(filterHistory(h, { gameId: '8ball' }).map((s) => s.gameId), ['8ball']);
  assert.deepEqual(filterHistory(h, { playerId: 'c' }).map((s) => s.gameId), ['free']);
  assert.deepEqual(filterHistory(h, { playerId: 'a' }).length, 2);
});

test('historyPlayers: everyone who has played, by name', () => {
  assert.deepEqual(historyPlayers([g8, gFree]), [
    { id: 'b', name: 'Kari' }, { id: 'a', name: 'Ola' }, { id: 'c', name: 'Per' },
  ]);
});

test('store.deleteHistory removes only that game', () => {
  const s = createStore(memoryBackend());
  s.addHistory(g8);
  s.addHistory(gFree);
  s.deleteHistory(g8.id);
  assert.deepEqual(s.getHistory().map((x) => x.id), [gFree.id]);
});
