import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerEngine } from '../js/games/index.js';
import { createSession, currentState, addAction, undo } from '../js/core/session.js';
import { createStore } from '../js/core/store.js';
import { memoryBackend } from './helpers.js';

registerEngine('stub', {
  create: (config, sides) => ({ n: 0, limit: config.limit }),
  apply: (s, a) => (a.type === 'inc' ? { ...s, n: s.n + 1 } : s),
  isOver: (s) => s.n >= s.limit,
  result: (s) => ({ places: [], draw: false, scores: {} }),
});

const sides = [{ id: 's1', name: 'Ola', color: '#f00', players: [{ id: 'a', name: 'Ola' }] }];

test('addAction then currentState reflects it', () => {
  let s = createSession('stub', { limit: 5 }, sides);
  s = addAction(s, { type: 'inc' });
  s = addAction(s, { type: 'inc' });
  assert.equal(currentState(s).n, 2);
});

test('addAction is ignored when game is over', () => {
  let s = createSession('stub', { limit: 1 }, sides);
  s = addAction(s, { type: 'inc' });
  s = addAction(s, { type: 'inc' });
  assert.equal(s.actions.length, 1);
});

test('ignored action is not recorded', () => {
  let s = createSession('stub', { limit: 5 }, sides);
  s = addAction(s, { type: 'inc' });
  const before = s;
  s = addAction(s, { type: 'nonsense' });
  assert.equal(s, before);
  assert.equal(s.actions.length, 1);
});

test('undo removes last action', () => {
  let s = createSession('stub', { limit: 5 }, sides);
  s = addAction(s, { type: 'inc' });
  s = undo(s);
  assert.equal(currentState(s).n, 0);
  assert.equal(s.actions.length, 0);
});

test('undo on empty is no-op', () => {
  const s = createSession('stub', { limit: 5 }, sides);
  assert.deepEqual(undo(s), s);
});

test('resume after reload', () => {
  const backend = memoryBackend();
  let s = createSession('stub', { limit: 5 }, sides);
  s = addAction(s, { type: 'inc' });
  createStore(backend).saveActive(s);
  const loaded = createStore(backend).getActive();
  assert.deepEqual(loaded, s);
  assert.deepEqual(currentState(loaded), currentState(s));
});
