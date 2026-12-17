import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addPlayer, removePlayer, updatePlayer } from '../js/core/players.js';

test('addPlayer trims and assigns id', () => {
  const l = addPlayer([], { name: '  Ola ', color: '#f00', emoji: '' });
  assert.equal(l.length, 1);
  assert.equal(l[0].name, 'Ola');
  assert.ok(l[0].id);
});

test('addPlayer rejects empty name', () => {
  assert.throws(() => addPlayer([], { name: '  ' }), { message: 'Navn mangler' });
});

test('addPlayer rejects duplicate case-insensitive', () => {
  const l = addPlayer([], { name: 'Ola' });
  assert.throws(() => addPlayer(l, { name: 'ola' }), { message: 'Navnet finnes allerede' });
});

test('updatePlayer allows keeping own name but rejects others', () => {
  let l = addPlayer([], { name: 'Ola' });
  l = addPlayer(l, { name: 'Kari' });
  l = updatePlayer(l, l[0].id, { name: 'Ola', emoji: '🎯' });
  assert.equal(l[0].emoji, '🎯');
  assert.throws(() => updatePlayer(l, l[0].id, { name: 'kari' }), { message: 'Navnet finnes allerede' });
});

test('removePlayer removes only that id', () => {
  let l = addPlayer([], { name: 'Ola' });
  l = addPlayer(l, { name: 'Kari' });
  l = removePlayer(l, l[0].id);
  assert.deepEqual(l.map((p) => p.name), ['Kari']);
});
