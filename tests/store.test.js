import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../js/core/store.js';
import { memoryBackend } from './helpers.js';

test('players round-trip', () => {
  const s = createStore(memoryBackend());
  const p = [{ id: 'a', name: 'Ola', color: '#f00', emoji: '🎱' }];
  s.savePlayers(p);
  assert.deepEqual(s.getPlayers(), p);
});

test('saveHistory replaces the history list', () => {
  const s = createStore(memoryBackend());
  s.addHistory({ id: 'g1' });
  s.addHistory({ id: 'g2' });
  s.saveHistory(s.getHistory().slice(0, -1));
  assert.deepEqual(s.getHistory(), [{ id: 'g1' }]);
});

test('getActive returns null when empty', () => {
  assert.equal(createStore(memoryBackend()).getActive(), null);
});

test('exportAll then importAll into empty store restores players and history', () => {
  const a = createStore(memoryBackend());
  a.savePlayers([{ id: 'a', name: 'Ola', color: '#f00', emoji: '' }]);
  a.addHistory({ id: 'g1', gameId: 'free', config: {}, sides: [], actions: [] });
  const b = createStore(memoryBackend());
  b.importAll(a.exportAll());
  assert.deepEqual(b.getPlayers(), a.getPlayers());
  assert.deepEqual(b.getHistory(), a.getHistory());
});
