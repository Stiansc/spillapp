import { h, overlay, toast } from '../dom.js';

export function standings(state) {
  const sides = state.sides;
  return h('div', {},
    h('h2', {}, 'Stilling'),
    h('table', { class: 'table' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Runde'), sides.map((s) => h('th', { style: { color: s.color } }, s.name)))),
      h('tbody', {},
        state.rounds.map((r, i) => h('tr', {},
          h('td', {}, String(i + 1)),
          sides.map((s) => {
            const pts = [2, 1, 0][r.placings.indexOf(s.id)];
            const f = r.fouls[s.id];
            return h('td', {}, `${pts}${f ? ` (−${f})` : ''}`);
          }))),
        h('tr', { class: 'sum' }, h('td', {}, 'Totalt'), sides.map((s) => h('td', {}, String(state.totals[s.id])))),
      ),
    ),
  );
}

export function extraButtons({ state }) {
  return h('button', { class: 'btn', onclick: () => overlay(standings(state)) }, 'Se stilling');
}

// Keyboard (PC): 1/2/3 = ball i hull for column 1–3, Q/W/E = feil.
export function onKey(e, { state, act }) {
  const k = e.key.toLowerCase();
  let i = ['1', '2', '3'].indexOf(k);
  if (i >= 0 && state.sides[i]) { act({ type: 'pot', sideId: state.sides[i].id }); return true; }
  i = ['q', 'w', 'e'].indexOf(k);
  if (i >= 0 && state.sides[i]) { act({ type: 'foul', sideId: state.sides[i].id }); return true; }
  return false;
}

export function render(main, { state, prevState, act }) {
  if (prevState && state.rounds.length > prevState.rounds.length) {
    const r = state.rounds[state.rounds.length - 1];
    const name = (id) => state.sides.find((s) => s.id === id).name;
    toast(`Runde ${state.rounds.length}: ${r.placings.map((id, i) => `${name(id)} ${[2, 1, 0][i]}`).join(' · ')}`, 2500);
  }

  main.append(
    h('div', { class: 'round-label' }, `Runde ${state.round} av ${state.rounds_total}`),
    h('div', { class: 'columns' }, state.sides.map((s) => {
      const left = state.balls[s.id];
      const place = state.finished.indexOf(s.id);
      return h('div', { class: 'col', style: { borderTopColor: s.color } },
        h('div', { class: 'name', style: { color: s.color } }, s.name),
        h('div', { class: 'balls' }, Array.from({ length: state.ballCount }, (_, i) =>
          h('span', { class: `ball ${i < left ? 'on' : ''}`, style: i < left ? { background: s.color } : {} }))),
        h('div', { class: 'left' }, place >= 0 ? `Ferdig – ${[2, 1][place]} p` : `${left} igjen`),
        h('button', { class: 'btn primary huge', disabled: left === 0, onclick: () => act({ type: 'pot', sideId: s.id }) }, 'Ball i hull'),
        h('button', { class: 'btn danger', onclick: () => act({ type: 'foul', sideId: s.id }) }, 'Feil −1'),
        h('div', { class: 'total' }, String(state.totals[s.id])),
        h('div', { class: 'muted' }, `Feil: ${state.fouls[s.id]}`),
      );
    })),
    h('div', { class: 'kbd-hint' }, 'Tastatur: 1 / 2 / 3 = ball i hull · Q / W / E = feil · ⌫ = angre'),
  );
}
