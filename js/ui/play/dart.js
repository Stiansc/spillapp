import { h, numberPad, toast } from '../dom.js';
import { current } from '../../games/turns.js';
import { checkout } from '../../games/x01.js';
import { CRICKET_NUMBERS } from '../../games/cricket.js';
import { dartKey } from '../../core/keyinput.js';

// S/D/T toggle (mult) and typed number (buf); shared by mouse and keyboard, resets after each dart.
let kb = { buf: '', mult: 1 };

export function reset() {
  kb = { buf: '', mult: 1 };
}

function showKb(main) {
  main.querySelectorAll('.mult .btn').forEach((b, i) => b.classList.toggle('primary', i + 1 === kb.mult));
  const el = main.querySelector('.kbd-buf');
  if (el) el.textContent = kb.buf ? `${'SDT'[kb.mult - 1]}${kb.buf}` : '';
}

export function onKey(e, { act, main }) {
  const r = dartKey(kb, e.key);
  kb = r.state;
  if (r.undo) return 'undo';
  if (r.invalid) toast('Ugyldig kast');
  if (r.action) act(r.action);
  else showKb(main);
  return true;
}

const label = (a) =>
  a.segment === 0 ? 'MISS' : a.segment === 25 ? (a.mult === 2 ? 'BULL' : '25') : `${'SDT'[a.mult - 1]}${a.segment}`;
const MARK = ['', '/', '✕', 'Ⓧ'];

function dartsInVisit(info, session, state) {
  const n = info.kind === 'x01' ? state.visit.darts.length : state.darts;
  return n > 0 ? session.actions.slice(-n) : [];
}

function avg(state, playerIds) {
  let p = 0; let v = 0;
  for (const id of playerIds) {
    p += state.stats?.[id]?.points ?? 0;
    v += state.stats?.[id]?.visits ?? 0;
  }
  return v ? (p / v).toFixed(1) : '–';
}

function scoreboard(info, state) {
  const cur = current(state);
  if (info.kind === 'cricket') {
    return h('table', { class: 'table cricket' },
      h('thead', {}, h('tr', {}, h('th', {}), state.sides.map((s) =>
        h('th', { class: s.id === cur.sideId ? 'active' : '', style: { color: s.color } }, s.name)))),
      h('tbody', {},
        CRICKET_NUMBERS.map((n) => h('tr', {},
          h('th', {}, n === 25 ? 'Bull' : String(n)),
          state.sides.map((s) => h('td', { class: 'mark' }, MARK[state.marks[s.id][n]])))),
        h('tr', { class: 'sum' }, h('th', {}, 'Poeng'), state.sides.map((s) => h('td', {}, String(state.points[s.id])))),
      ),
    );
  }
  return h('div', { class: 'sides' }, state.sides.map((s) => {
    const active = s.id === cur.sideId;
    const thrower = s.players.length > 1 && active ? s.players.find((p) => p.id === cur.playerId)?.name : null;
    let big; let sub = null;
    if (info.kind === 'x01') {
      big = state.scores[s.id];
      const co = active ? checkout(big, state.doubleOut, 3 - state.visit.darts.length) : null;
      sub = h('div', { class: 'sub' },
        `Snitt ${avg(state, s.players.map((p) => p.id))}`,
        co ? h('span', { class: 'checkout' }, ` · ${co.join(' ')}`) : null);
    } else {
      big = state.target[s.id] > 20 ? '✓' : state.target[s.id];
      sub = h('div', { class: 'sub' }, 'Mål');
    }
    return h('div', { class: `side ${active ? 'active' : ''}`, style: { borderLeftColor: s.color } },
      h('div', { class: 'side-name' }, s.name, thrower ? h('span', { class: 'thrower' }, ` – ${thrower} kaster`) : null),
      h('div', { class: 'side-score' }, String(big)),
      sub);
  }));
}

export function render(main, { session, state, act, info }) {
  const darts = dartsInVisit(info, session, state);
  const mult = kb.mult;
  const throwDart = (segment, m) => { reset(); act({ type: 'dart', segment, mult: m }); };
  const rerenderMult = (m) => { kb = { ...kb, mult: m }; showKb(main); };

  main.append(
    h('div', { class: 'scoreboard' }, scoreboard(info, state)),
    h('div', { class: 'keypad-area' },
      h('div', { class: 'visit' }, [0, 1, 2].map((i) => h('div', { class: 'slot' }, darts[i] ? label(darts[i]) : ''))),
      h('div', { class: 'mult segmented' }, ['Single', 'Double', 'Triple'].map((t, i) =>
        h('button', { class: `btn ${mult === i + 1 ? 'primary' : ''}`, onclick: () => rerenderMult(i + 1) }, t))),
      h('div', { class: 'keys' },
        Array.from({ length: 20 }, (_, i) => h('button', { class: 'btn key', onclick: () => throwDart(i + 1, kb.mult) }, String(i + 1)))),
      h('div', { class: 'keys-row' },
        h('button', { class: 'btn key', onclick: () => throwDart(25, 1) }, '25'),
        h('button', { class: 'btn key', onclick: () => throwDart(25, 2) }, 'BULL'),
        h('button', { class: 'btn key', onclick: () => throwDart(0, 1) }, 'MISS'),
        info.kind === 'x01' ? h('button', {
          class: 'btn key', disabled: darts.length > 0,
          onclick: async () => {
            const v = await numberPad('Sum for runden');
            if (v == null) return;
            if (v > 180) toast('Ugyldig sum (maks 180)');
            else act({ type: 'total', points: v });
          },
        }, 'Skriv sum') : null,
      ),
      h('div', { class: 'kbd-hint' },
        h('span', { class: 'kbd-buf' }),
        'Tastatur: S/D/T + tall + Enter · B = bull · M = bom · ⌫ = angre'),
    ),
  );
  showKb(main);
}
