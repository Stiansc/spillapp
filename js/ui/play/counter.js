import { h, confirmDialog, numberPad, memberOrder } from '../dom.js';

export function extraButtons({ act }) {
  return h('button', {
    class: 'btn primary',
    onclick: async () => { if (await confirmDialog('Avslutte og lagre resultatet?', 'Ferdig')) act({ type: 'finish' }); },
  }, 'Ferdig');
}

export function render(main, { state, act, info }) {
  const add = (sideId, points) => act({ type: 'add', sideId, points });
  const btn = (sideId, pts, text, cls = '') =>
    h('button', { class: `btn ${cls}`, onclick: () => add(sideId, pts) }, text ?? (pts > 0 ? `+${pts}` : String(pts)));

  const buttons = (s) => {
    if (info.kind === 'snooker') {
      return [
        h('div', { class: 'btn-grid' }, [1, 2, 3, 4, 5, 6, 7].map((p) => btn(s.id, p))),
        h('div', { class: 'muted small' }, 'Motstander feil:'),
        h('div', { class: 'btn-grid' }, [4, 5, 6, 7].map((p) => btn(s.id, p, `+${p}`, 'ghost'))),
      ];
    }
    if (info.kind === 'straight') {
      return h('div', { class: 'btn-grid' }, btn(s.id, 1, '+1', 'primary huge'), btn(s.id, -1, 'Feil −1', 'danger'));
    }
    return h('div', { class: 'btn-grid' },
      btn(s.id, 1, '+1', 'primary'), btn(s.id, 5), btn(s.id, -1, '−1', 'danger'),
      h('button', {
        class: 'btn', onclick: async () => {
          const v = await numberPad(`Poeng til ${s.name}`, { allowNegative: true });
          if (v) add(s.id, v);
        },
      }, '±…'));
  };

  if (info.kind === 'straight') main.append(h('div', { class: 'round-label' }, `Mål: ${state.target}`));
  main.append(
    h('div', { class: `columns n${state.sides.length}` }, state.sides.map((s) => h('div', { class: 'col', style: { borderTopColor: s.color } },
      h('div', { class: 'name', style: { color: s.color } }, s.name),
      memberOrder(s),
      h('div', { class: 'total' }, String(state.scores[s.id])),
      buttons(s),
    ))),
  );
}
