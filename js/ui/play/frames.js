import { h } from '../dom.js';

export function render(main, { state, act }) {
  main.append(
    h('div', { class: 'round-label' }, `Først til ${state.raceTo}`),
    h('div', { class: 'columns' }, state.sides.map((s) => h('div', { class: 'col', style: { borderTopColor: s.color } },
      h('div', { class: 'name', style: { color: s.color } }, s.name),
      h('div', { class: 'total' }, String(state.scores[s.id])),
      h('button', { class: 'btn primary huge', onclick: () => act({ type: 'frame', sideId: s.id }) }, '+1 frame'),
    ))),
  );
}
