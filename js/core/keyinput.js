// Keyboard input for dart games (PC). Pure functions so they can be tested.

export function parseDart(buf, mult) {
  if (!/^\d{1,2}$/.test(buf)) return null;
  const n = Number(buf);
  if (n === 0) return { type: 'dart', segment: 0, mult: 1 };
  if (n === 25) return mult === 3 ? null : { type: 'dart', segment: 25, mult };
  if (n < 1 || n > 20) return null;
  return { type: 'dart', segment: n, mult };
}

const RESET = { buf: '', mult: 1 };

// Returns { state, action?, undo?, invalid? }
export function dartKey(state, key) {
  const k = key.length === 1 ? key.toLowerCase() : key;
  if (k === 's' || k === 'd' || k === 't') return { state: { ...state, mult: { s: 1, d: 2, t: 3 }[k] } };
  if (/^\d$/.test(k)) return { state: { ...state, buf: state.buf.length >= 2 ? state.buf : state.buf + k } };
  if (k === 'b') return { state: RESET, action: { type: 'dart', segment: 25, mult: 2 } };
  if (k === 'm') return { state: RESET, action: { type: 'dart', segment: 0, mult: 1 } };
  if (k === 'Escape') return { state: RESET };
  if (k === 'Backspace') {
    if (!state.buf) return { state, undo: true };
    return { state: { ...state, buf: state.buf.slice(0, -1) } };
  }
  if (k === 'Enter' || k === ' ') {
    const action = parseDart(state.buf, state.mult);
    return action ? { state: RESET, action } : { state, invalid: true };
  }
  return { state };
}
