import { h, topbar } from './dom.js';
import { CATALOGUE, gameInfo } from '../games/index.js';
import { makeSides, shuffle, cycleTeam, shuffleTeams, moveInList } from '../core/sides.js';
import { createSession } from '../core/session.js';

const CATEGORY_NAMES = { dart: 'Dart', biljard: 'Biljard', annet: 'Fri teller' };

export function render(root, { store, go, params }) {
  const category = params.category ?? 'dart';
  const games = CATALOGUE.filter((g) => g.category === category);
  const st = {
    gameId: params.gameId ?? (games.length === 1 ? games[0].id : null),
    mode: 'individual',
    selected: [], // individual: player ids in play order
    teams: [[], []], // teams: player ids in throwing order; team 1 starts
    config: {},
    drawing: false,
  };
  if (st.gameId) st.config = { ...gameInfo(st.gameId).defaults };

  const players = () => store.getPlayers();
  const byId = () => new Map(players().map((p) => [p.id, p]));

  const isDart = () => gameInfo(st.gameId)?.category === 'dart';

  function sides() {
    const map = byId();
    if (st.mode === 'teams') return makeSides('teams', players(), st.teams);
    return makeSides('individual', st.selected.map((id) => map.get(id)).filter(Boolean));
  }

  function problem() {
    const info = gameInfo(st.gameId);
    if (st.mode === 'teams') {
      const [a, b] = sides().map((s) => s.players.length);
      if (a < 1 || b < 1) return 'Begge lag må ha minst én spiller';
      if (a > 4 || b > 4) return 'Maks 4 spillere per lag';
      return null;
    }
    const n = st.selected.length;
    if (info.minPlayers === info.maxPlayers && n !== info.minPlayers) return `${info.name} krever nøyaktig ${info.minPlayers} spillere`;
    if (n < info.minPlayers) return `Velg minst ${info.minPlayers} spiller${info.minPlayers > 1 ? 'e' : ''}`;
    if (n > info.maxPlayers) return `Maks ${info.maxPlayers} spillere`;
    return null;
  }

  function draw() {
    if (!st.gameId) return drawGamePicker();
    const info = gameInfo(st.gameId);
    const err = problem();
    root.replaceChildren(
      topbar(info.name, { back: () => (games.length > 1 ? (st.gameId = null, draw()) : go('home')) }),
      h('div', { class: 'split' },
        h('div', { class: 'panel' },
          options(info),
          info.teams ? h('div', { class: 'segmented' },
            ['individual', 'teams'].map((m) => h('button', {
              class: `btn ${st.mode === m ? 'primary' : ''}`,
              onclick: () => { st.mode = m; draw(); },
            }, m === 'individual' ? 'Individuelt' : 'Lag'))) : null,
          h('h2', {}, st.mode === 'teams' ? 'Trykk for å velge lag' : 'Velg spillere'),
          playerPool(),
          h('button', {
            class: 'btn ghost',
            onclick: () => go('players', { back: 'newgame', backParams: { category, gameId: st.gameId } }),
          }, '+ Ny spiller'),
        ),
        h('div', { class: 'panel' },
          h('h2', {}, st.mode === 'teams' ? 'Lagrekkefølge' : 'Rekkefølge'),
          orderList(sides().map((s) => ({ name: s.name, color: s.color })), (from, to) => {
            if (st.mode === 'teams') st.teams = moveInList(st.teams, from, to);
            else st.selected = moveInList(st.selected, from, to);
          }),
          teamThrowOrder(),
          h('div', { class: 'row' },
            h('button', { class: 'btn', disabled: sides().length < 2 || st.drawing, onclick: drawOrder }, '🎲 Trekk rekkefølge'),
          ),
          err ? h('p', { class: 'muted' }, err) : null,
          h('button', { class: 'btn primary big', disabled: !!err || st.drawing, onclick: start }, 'Start ▶'),
        ),
      ),
    );
  }

  function drawGamePicker() {
    root.replaceChildren(
      topbar(CATEGORY_NAMES[category], { back: () => go('home') }),
      h('div', { class: 'tiles' }, games.map((g) => h('button', {
        class: 'tile',
        onclick: () => { st.gameId = g.id; st.config = { ...g.defaults }; st.mode = 'individual'; draw(); },
      }, h('span', {}, g.name)))),
    );
  }

  function stepper(label, key, min, max, step = 1) {
    const v = st.config[key];
    const set = (x) => { st.config[key] = Math.max(min, Math.min(max, x)); draw(); };
    return h('div', { class: 'stepper' },
      h('span', {}, label),
      h('button', { class: 'btn', onclick: () => set(v - step) }, '−'),
      h('strong', {}, String(v)),
      h('button', { class: 'btn', onclick: () => set(v + step) }, '+'),
    );
  }

  function options(info) {
    switch (info.kind) {
      case 'x01':
        return h('div', { class: 'segmented' }, [true, false].map((d) => h('button', {
          class: `btn ${st.config.doubleOut === d ? 'primary' : ''}`,
          onclick: () => { st.config.doubleOut = d; draw(); },
        }, d ? 'Double out' : 'Single out')));
      case 'frames': return stepper('Først til', 'raceTo', 1, 21);
      case 'straight': return stepper('Mål', 'target', 25, 500, 25);
      case 'femmerball': return h('p', { class: 'muted' }, '3 spillere · 5 baller hver · 12 runder · 2/1/0 poeng · feil −1');
      default: return null;
    }
  }

  function playerPool() {
    const list = players();
    if (list.length === 0) return h('p', { class: 'muted' }, 'Ingen spillere. Legg til først.');
    return h('div', { class: 'pool' }, list.map((p) => {
      let cls = '';
      let tag = '';
      if (st.mode === 'teams') {
        const t = st.teams.findIndex((x) => x.includes(p.id));
        if (t >= 0) {
          cls = `team${t + 1}`;
          tag = `Lag ${t + 1} · ${st.teams[t].indexOf(p.id) + 1}`;
        }
      } else if (st.selected.includes(p.id)) {
        cls = 'selected';
        tag = String(st.selected.indexOf(p.id) + 1);
      }
      return h('button', {
        class: `chip ${cls}`, style: { borderColor: p.color },
        onclick: () => {
          if (st.mode === 'teams') {
            st.teams = cycleTeam(st.teams, p.id);
          } else if (st.selected.includes(p.id)) {
            st.selected = st.selected.filter((x) => x !== p.id);
          } else {
            st.selected = [...st.selected, p.id];
          }
          draw();
        },
      }, h('span', { class: 'emoji' }, p.emoji || '●'), p.name, tag ? h('span', { class: 'tag' }, tag) : null);
    }));
  }

  // items: [{ name, color }]; onMove(from, to) updates st before the redraw.
  function orderList(items, onMove) {
    const ul = h('ol', { class: 'order' }, items.map((s, i) => h('li', {
      class: 'order-row', style: { borderLeftColor: s.color }, 'data-index': String(i),
    }, h('span', { class: 'grip' }, '☰'), s.name)));
    enableDrag(ul, onMove);
    return ul;
  }

  // Teams: the order the players on each team throw (dart) or shoot (biljard) in.
  function teamThrowOrder() {
    if (st.mode !== 'teams') return null;
    const map = byId();
    return st.teams.map((ids, ti) => {
      const members = ids.map((id) => map.get(id)).filter(Boolean);
      if (members.length < 2) return null;
      return h('div', { class: 'team-order' },
        h('h3', {}, `${isDart() ? 'Kasterekkefølge' : 'Skyterekkefølge'} lag ${ti + 1}`),
        orderList(members.map((p) => ({ name: p.name, color: p.color })), (from, to) => {
          st.teams = st.teams.map((t, i) => (i === ti ? moveInList(t, from, to) : t));
        }));
    });
  }

  function enableDrag(ul, onMove) {
    ul.addEventListener('pointerdown', (e) => {
      const row = e.target.closest('.order-row');
      if (!row || st.drawing) return;
      e.preventDefault();
      const from = Number(row.dataset.index);
      row.classList.add('dragging');
      row.setPointerCapture(e.pointerId);
      let to = from;
      const rows = [...ul.children];
      const move = (ev) => {
        to = rows.findIndex((r) => {
          const b = r.getBoundingClientRect();
          return ev.clientY < b.top + b.height / 2;
        });
        if (to === -1) to = rows.length - 1;
        else if (to > from) to -= 1;
        row.style.transform = `translateY(${ev.clientY - e.clientY}px)`;
      };
      const up = () => {
        row.removeEventListener('pointermove', move);
        row.removeEventListener('pointerup', up);
        row.removeEventListener('pointercancel', up);
        if (to !== from) onMove(from, to);
        draw();
      };
      row.addEventListener('pointermove', move);
      row.addEventListener('pointerup', up);
      row.addEventListener('pointercancel', up);
    });
  }

  function drawOrder() {
    st.drawing = true;
    const teams = st.mode === 'teams';
    const final = teams ? shuffleTeams(st.teams) : shuffle(st.selected);
    let ticks = 0;
    const timer = setInterval(() => {
      if (root.className !== 'screen-newgame') { clearInterval(timer); return; } // user left the screen
      ticks++;
      if (teams) st.teams = shuffleTeams(st.teams);
      else st.selected = shuffle(st.selected);
      if (ticks >= 12) {
        clearInterval(timer);
        if (teams) st.teams = final;
        else st.selected = final;
        st.drawing = false;
      }
      draw();
      if (!st.drawing) root.querySelectorAll('.order').forEach((o) => o.classList.add('drawn'));
    }, 85);
  }

  function start() {
    if (problem()) return;
    const session = createSession(st.gameId, { ...st.config }, sides());
    store.saveActive(session);
    go('play');
  }

  draw();
}
