import { h, topbar } from './dom.js';
import { gameInfo } from '../games/index.js';
import { sessionResult, createSession, undo } from '../core/session.js';

export function render(root, { store, go, params }) {
  const history = store.getHistory();
  const session = params.session ?? history[history.length - 1];
  if (!session) return go('home');
  const info = gameInfo(session.gameId);
  const r = sessionResult(session);
  const side = (id) => session.sides.find((s) => s.id === id);
  const winners = r.places.filter((p) => p.place === 1).map((p) => side(p.sideId).name);

  const reopen = () => {
    const list = store.getHistory();
    if (list.length && list[list.length - 1].id === session.id) {
      store.saveHistory(list.slice(0, -1));
      const { finishedAt, ...rest } = session;
      store.saveActive(undo(rest));
      go('play');
    }
  };

  root.append(
    topbar(info?.name ?? session.gameId, { back: () => go('home') }),
    h('div', { class: 'result' },
      h('div', { class: 'winner' }, r.draw ? `Uavgjort! ${winners.join(' og ')}` : `🏆 ${winners[0]} vinner!`),
      h('ol', { class: 'ranking' }, r.places.map((p) => h('li', { style: { borderLeftColor: side(p.sideId).color } },
        h('span', { class: 'place' }, `${p.place}.`),
        h('span', { class: 'name' }, side(p.sideId).name),
        h('span', { class: 'score' }, String(r.scores[p.sideId]))))),
      h('div', { class: 'row' },
        h('button', { class: 'btn', onclick: reopen }, '↶ Angre siste'),
        h('button', { class: 'btn', onclick: () => go('stats') }, '📊 Statistikk'),
        h('button', { class: 'btn', onclick: () => go('home') }, 'Hjem'),
        h('button', {
          class: 'btn primary',
          onclick: () => { store.saveActive(createSession(session.gameId, session.config, session.sides)); go('play'); },
        }, 'Spill igjen'),
      ),
    ),
  );
}
