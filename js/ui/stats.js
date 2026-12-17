import { h, topbar } from './dom.js';
import { summarize } from '../core/stats.js';
import { CATALOGUE, gameInfo } from '../games/index.js';
import { sessionResult } from '../core/session.js';

export function render(root, { store, go }) {
  const history = store.getHistory();
  let filter = null;

  function draw() {
    const all = summarize(history);
    const played = CATALOGUE.filter((g) => history.some((s) => s.gameId === g.id));
    const rows = Object.entries(all)
      .map(([id, s]) => {
        const g = filter ? s.byGame[filter] : s;
        return g ? { id, name: s.name, ...g, dartAvg: s.dartAvg } : null;
      })
      .filter(Boolean)
      .sort((a, b) => b.wins - a.wins || a.name.localeCompare(b.name));
    const showDart = !filter || gameInfo(filter)?.kind === 'x01';

    const recent = history.slice(-10).reverse().map((s) => {
      let text = '';
      try {
        const r = sessionResult(s);
        const names = r.places.filter((p) => p.place === 1).map((p) => s.sides.find((x) => x.id === p.sideId)?.name);
        text = r.draw ? `Uavgjort: ${names.join(', ')}` : `Vinner: ${names[0]}`;
      } catch { text = ''; }
      const date = new Date(s.finishedAt ?? s.startedAt).toLocaleDateString('nb-NO', { day: 'numeric', month: 'short' });
      return h('li', {}, `${date} · ${gameInfo(s.gameId)?.name ?? s.gameId} · ${text}`);
    });

    root.replaceChildren(
      topbar('Statistikk', { back: () => go('home') }),
      h('div', { class: 'stats' },
        h('div', { class: 'segmented wrap' },
          h('button', { class: `btn ${filter ? '' : 'primary'}`, onclick: () => { filter = null; draw(); } }, 'Alle'),
          played.map((g) => h('button', { class: `btn ${filter === g.id ? 'primary' : ''}`, onclick: () => { filter = g.id; draw(); } }, g.name))),
        rows.length === 0 ? h('p', { class: 'muted' }, 'Ingen ferdige spill ennå.') :
          h('table', { class: 'table' },
            h('thead', {}, h('tr', {}, ['Spiller', 'Spill', 'Seire', 'Uavgjort', 'Seier %', showDart ? 'Dartsnitt' : null].filter(Boolean).map((t) => h('th', {}, t)))),
            h('tbody', {}, rows.map((r) => h('tr', {},
              h('td', {}, r.name), h('td', {}, String(r.games)), h('td', {}, String(r.wins)), h('td', {}, String(r.draws)),
              h('td', {}, r.games ? `${Math.round((r.wins / r.games) * 100)} %` : '–'),
              showDart ? h('td', {}, r.dartAvg != null ? String(r.dartAvg) : '–') : null)))),
        recent.length ? [h('h2', {}, 'Siste spill'), h('ul', { class: 'recent' }, recent)] : null,
      ),
    );
  }
  draw();
}
