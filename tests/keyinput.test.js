import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDart, dartKey } from '../js/core/keyinput.js';

test('parseDart: number with multiplier', () => {
  assert.deepEqual(parseDart('20', 3), { type: 'dart', segment: 20, mult: 3 });
  assert.deepEqual(parseDart('5', 1), { type: 'dart', segment: 5, mult: 1 });
});

test('parseDart: 25 only as single, 0 is miss', () => {
  assert.deepEqual(parseDart('25', 1), { type: 'dart', segment: 25, mult: 1 });
  assert.deepEqual(parseDart('25', 2), { type: 'dart', segment: 25, mult: 2 });
  assert.equal(parseDart('25', 3), null);
  assert.deepEqual(parseDart('0', 3), { type: 'dart', segment: 0, mult: 1 });
});

test('parseDart: invalid input gives null', () => {
  assert.equal(parseDart('21', 1), null);
  assert.equal(parseDart('', 1), null);
  assert.equal(parseDart('abc', 1), null);
});

test('dartKey: builds buffer, sets multiplier and throws on Enter', () => {
  let st = { buf: '', mult: 1 };
  let r = dartKey(st, 't'); st = r.state; assert.equal(st.mult, 3);
  r = dartKey(st, '2'); st = r.state;
  r = dartKey(st, '0'); st = r.state; assert.equal(st.buf, '20');
  r = dartKey(st, 'Enter');
  assert.deepEqual(r.action, { type: 'dart', segment: 20, mult: 3 });
  assert.deepEqual(r.state, { buf: '', mult: 1 });
});

test('dartKey: b = bull, m = miss, buffer max 2 digits, Backspace edits buffer', () => {
  assert.deepEqual(dartKey({ buf: '', mult: 1 }, 'b').action, { type: 'dart', segment: 25, mult: 2 });
  assert.deepEqual(dartKey({ buf: '', mult: 3 }, 'm').action, { type: 'dart', segment: 0, mult: 1 });
  assert.equal(dartKey({ buf: '20', mult: 1 }, '1').state.buf, '20');
  const r = dartKey({ buf: '20', mult: 1 }, 'Backspace');
  assert.equal(r.state.buf, '2');
  assert.equal(r.undo, undefined);
});

test('dartKey: Backspace on empty buffer asks for undo; Escape clears', () => {
  assert.equal(dartKey({ buf: '', mult: 1 }, 'Backspace').undo, true);
  assert.deepEqual(dartKey({ buf: '7', mult: 2 }, 'Escape').state, { buf: '', mult: 1 });
});

test('dartKey: invalid Enter keeps state and gives no action', () => {
  const r = dartKey({ buf: '25', mult: 3 }, 'Enter');
  assert.equal(r.action, undefined);
  assert.equal(r.invalid, true);
});
