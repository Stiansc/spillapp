import { h, topbar, confirmDialog } from './dom.js';
import { describeGame, filterHistory, historyPlayers } from '../core/history.js';
import { createSession, currentState } from '../core/session.js';
import { CATALOGUE, gameInfo } from '../games/index.js';
import { standings } from './play/femmerball.js';

const fmtDate = (iso, opts) => new Date(iso).toLocaleString('nb-NO', opts);
const longDate = (iso) => fmtDate(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const shortDate = (iso) => fmtDate(iso, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

function scoreText(kind, score) {
  switch (kind) {
    case 'x01': return `${score} igjen`;
    case 'frames': return `${score} frames`;
    case 'atc': return score > 20 ? 'ferdig' : `på ${score}`;
    default: return `${score} p`;
  }
}

function extraDetails(session) {
  const kind = gameInfo(session.gameId)?.kind;
  let state;
  try { state = currentState(session); } catch { return null; }
  if (kind === 'femmerball') return standings(state);
  if (kind === 'x01' && state.stats) {
    const rows = session.sides.flatMap((s) => s.players.map((p) => {
      const st = state.stats[p.id];
      return st ? h('tr', {}, h('td', {}, p.name), h('td', {}, String(st.visits)),
        h('td', {}, st.visits ? (st.points / st.visits).toFixed(1) : '–')) : null;
    }));
    return h('div', {}, h('h2', {}, 'Dartsnitt'),
      h('table', { class: 'table' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Spiller'), h('th', {}, 'Runder'), h('th', {}, 'Snitt per runde'))),
        h('tbody', {}, rows)));
  }
  return null;
}

export function render(root, { store, go, params }) {
  const filter = { gameId: params.gameId ?? null, playerId: params.playerId ?? null };
  let selectedId = null;

  function draw() {
    const history = store.getHistory();
    const list = filterHistory(history, filter);
    if (!list.some((s) => s.id === selectedId)) selectedId = list[0]?.id ?? null;
    const games = CATALOGUE.filter((g) => history.some((s) => s.gameId === g.id));
    const people = historyPlayers(history);

    const select = (value, options, onChange) => h('select', {
      class: 'select', onchange: (e) => { onChange(e.target.value || null); draw(); },
    }, options.map(([v, label]) => h('option', { value: v ?? '', selected: (v ?? null) === value }, label)));

    root.replaceChildren(
      topbar('Historikk', { back: () => go('home'), right: [h('button', { class: 'btn', onclick: () => go('stats') }, '📊 Statistikk')] }),
      h('div', { class: 'history' },
        h('div', { class: 'row filters' },
          select(filter.gameId, [[null, 'Alle spill'], ...games.map((g) => [g.id, g.name])], (v) => { filter.gameId = v; }),
          select(filter.playerId, [[null, 'Alle spillere'], ...people.map((p) => [p.id, p.name])], (v) => { filter.playerId = v; }),
          h('span', { class: 'muted' }, `${list.length} spill`),
        ),
        list.length === 0
          ? h('p', { class: 'muted' }, history.length ? 'Ingen spill passer filteret.' : 'Ingen ferdige spill ennå.')
          : h('div', { class: 'split history-split' },
            h('div', { class: 'panel history-list' }, list.map((s) => {
              const d = describeGame(s);
              return h('button', {
                class: `history-row ${s.id === selectedId ? 'selected' : ''}`,
                onclick: () => { selectedId = s.id; draw(); },
              },
              h('div', { class: 'history-top' }, h('strong', {}, d.gameName), h('span', { class: 'muted' }, shortDate(d.date))),
              h('div', { class: 'history-sides' }, d.sides.map((x) => x.name).join(' – ')),
              h('div', { class: 'history-winner' }, d.broken ? '–' : d.draw ? `Uavgjort: ${d.winners.join(', ')}` : `🏆 ${d.winners[0]}`));
            })),
            detail(list.find((s) => s.id === selectedId)),
          ),
      ),
    );
  }

  function detail(session) {
    if (!session) return h('div', { class: 'panel' });
    const d = describeGame(session);
    const kind = gameInfo(session.gameId)?.kind;
    return h('div', { class: 'panel history-detail' },
      h('h2', {}, d.gameName),
      h('p', { class: 'muted' }, longDate(d.date), d.minutes != null ? ` · ${d.minutes < 1 ? 'under 1' : d.minutes} min` : ''),
      d.broken ? h('p', { class: 'error' }, 'Dette spillet kan ikke vises.') : [
        h('div', { class: 'winner small-winner' }, d.draw ? `Uavgjort: ${d.winners.join(' og ')}` : `🏆 ${d.winners[0]}`),
        h('ol', { class: 'ranking' }, d.places.map((p) => h('li', { style: { borderLeftColor: p.color } },
          h('span', { class: 'place' }, `${p.place}.`),
          h('span', { class: 'name' }, p.name),
          h('span', { class: 'score' }, scoreText(kind, p.score))))),
        extraDetails(session),
      ],
      h('div', { class: 'row' },
        h('button', {
          class: 'btn danger',
          onclick: async () => {
            if (await confirmDialog('Slette dette spillet fra historikken? Statistikken oppdateres.', 'Slett')) {
              store.deleteHistory(session.id);
              draw();
            }
          },
        }, 'Slett'),
        d.broken ? null : h('button', {
          class: 'btn primary',
          onclick: async () => {
            if (store.getActive() && !(await confirmDialog('Det pågående spillet blir forkastet. Fortsette?', 'Spill igjen'))) return;
            store.saveActive(createSession(session.gameId, session.config, session.sides));
            go('play');
          },
        }, 'Spill igjen'),
      ),
    );
  }

  draw();
}
