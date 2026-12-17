import { h, memberOrder } from '../dom.js';

// Keyboard (PC): 1–8 = +1 frame for that column.
export function onKey(e, { state, act }) {
  const i = Number(e.key) - 1;
  if (Number.isInteger(i) && state.sides[i]) { act({ type: 'frame', sideId: state.sides[i].id }); return true; }
  return false;
}

export function render(main, { state, act }) {
  main.append(
    h('div', { class: 'round-label' }, `Først til ${state.raceTo}`),
    h('div', { class: 'columns' }, state.sides.map((s) => h('div', { class: 'col', style: { borderTopColor: s.color } },
      h('div', { class: 'name', style: { color: s.color } }, s.name),
      memberOrder(s),
      h('div', { class: 'total' }, String(state.scores[s.id])),
      h('button', { class: 'btn primary huge', onclick: () => act({ type: 'frame', sideId: s.id }) }, '+1 frame'),
    ))),
    h('div', { class: 'kbd-hint' }, 'Tastatur: 1, 2, … = +1 frame for spiller 1, 2, … · ⌫ = angre'),
  );
}
