import { h, topbar } from './dom.js';
import { summarize, summarizeTeams } from '../core/stats.js';
import { CATALOGUE, gameInfo } from '../games/index.js';

const pct = (r) => (r.games ? `${Math.round((r.wins / r.games) * 100)} %` : '–');
const byWins = (a, b) => b.wins - a.wins || a.name.localeCompare(b.name, 'nb');

// Rows for the chosen game filter (or all games).
function forFilter(list, filter) {
  return list
    .map((s) => {
      const g = filter ? s.byGame[filter] : s;
      return g ? { ...s, games: g.games, wins: g.wins, draws: g.draws } : null;
    })
    .filter(Boolean)
    .sort(byWins);
}

function table(firstHeader, rows, showDart, onRow) {
  return h('table', { class: 'table' },
    h('thead', {}, h('tr', {}, [firstHeader, 'Spill', 'Seire', 'Uavgjort', 'Seier %', showDart ? 'Dartsnitt' : null]
      .filter(Boolean).map((t) => h('th', {}, t)))),
    h('tbody', {}, rows.map((r) => h('tr', onRow ? { class: 'clickable', title: 'Vis spillene', onclick: () => onRow(r) } : {},
      h('td', {}, r.name), h('td', {}, String(r.games)), h('td', {}, String(r.wins)), h('td', {}, String(r.draws)),
      h('td', {}, pct(r)),
      showDart ? h('td', {}, r.dartAvg != null ? String(r.dartAvg) : '–') : null))));
}

export function render(root, { store, go }) {
  const history = store.getHistory();
  let filter = null;

  function draw() {
    const played = CATALOGUE.filter((g) => history.some((s) => s.gameId === g.id));
    const players = forFilter(Object.entries(summarize(history)).map(([id, s]) => ({ id, ...s })), filter);
    const teams = forFilter(summarizeTeams(history), filter);
    const showDart = !filter || gameInfo(filter)?.kind === 'x01';

    root.replaceChildren(
      topbar('Statistikk', {
        back: () => go('home'),
        right: [h('button', { class: 'btn', onclick: () => go('history', { gameId: filter }) }, '📜 Historikk')],
      }),
      h('div', { class: 'stats' },
        h('div', { class: 'segmented wrap' },
          h('button', { class: `btn ${filter ? '' : 'primary'}`, onclick: () => { filter = null; draw(); } }, 'Alle'),
          played.map((g) => h('button', { class: `btn ${filter === g.id ? 'primary' : ''}`, onclick: () => { filter = g.id; draw(); } }, g.name))),
        players.length === 0 ? h('p', { class: 'muted' }, 'Ingen ferdige spill ennå.') : [
          h('h2', {}, 'Spillere'),
          table('Spiller', players, showDart, (r) => go('history', { playerId: r.id, gameId: filter })),
          h('h2', {}, 'Lag'),
          teams.length
            ? table('Lag', teams, showDart)
            : h('p', { class: 'muted' }, 'Ingen lagspill ennå.'),
        ],
      ),
    );
  }
  draw();
}
