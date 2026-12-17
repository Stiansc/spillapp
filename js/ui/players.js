import { h, topbar, confirmDialog } from './dom.js';
import { addPlayer, updatePlayer, removePlayer, PLAYER_COLORS } from '../core/players.js';

const EMOJIS = ['', '🎯', '🎱', '🍺', '🔥', '⭐', '🦊', '🐻', '🦁', '🐺', '🦅', '🐙', '👑', '🚀', '⚡', '🍀'];

export function render(root, ctx) {
  const { store, go, params } = ctx;
  let editing = null; // player id or 'new'
  let draft = null;
  let error = '';

  const back = () => (params.back ? go(params.back, params.backParams ?? {}) : go('home'));

  function draw() {
    const list = store.getPlayers();
    root.replaceChildren(
      topbar('Spillere', { back }),
      h('div', { class: 'split' },
        h('div', { class: 'panel list' },
          list.length === 0 ? h('p', { class: 'muted' }, 'Ingen spillere ennå.') : null,
          list.map((p) => h('button', {
            class: `player-row ${editing === p.id ? 'selected' : ''}`,
            style: { borderLeftColor: p.color },
            onclick: () => { editing = p.id; draft = { ...p }; error = ''; draw(); },
          }, h('span', { class: 'emoji' }, p.emoji || '●'), p.name)),
          h('button', {
            class: 'btn primary',
            onclick: () => {
              editing = 'new';
              draft = { name: '', color: PLAYER_COLORS[list.length % PLAYER_COLORS.length], emoji: '' };
              error = '';
              draw();
            },
          }, '+ Ny spiller'),
        ),
        h('div', { class: 'panel' }, editing ? form(list) : h('p', { class: 'muted' }, 'Velg en spiller eller legg til en ny.')),
      ),
    );
  }

  function form(list) {
    const input = h('input', {
      class: 'text-input', value: draft.name, placeholder: 'Navn', maxlength: '20',
      oninput: (e) => { draft.name = e.target.value; },
    });
    const save = () => {
      try {
        const next = editing === 'new' ? addPlayer(list, draft) : updatePlayer(list, editing, draft);
        store.savePlayers(next);
        editing = null;
        draw();
      } catch (e) {
        error = e.message;
        draw();
      }
    };
    setTimeout(() => editing === 'new' && input.focus(), 0);
    return h('div', { class: 'form' },
      h('h2', {}, editing === 'new' ? 'Ny spiller' : 'Endre spiller'),
      input,
      error ? h('p', { class: 'error' }, error) : null,
      h('div', { class: 'swatches' }, PLAYER_COLORS.map((c) =>
        h('button', {
          class: `swatch ${draft.color === c ? 'selected' : ''}`, style: { background: c },
          'aria-label': c, onclick: () => { draft.color = c; draw(); },
        }))),
      h('div', { class: 'emojis' }, EMOJIS.map((e) =>
        h('button', {
          class: `emoji-btn ${draft.emoji === e ? 'selected' : ''}`,
          onclick: () => { draft.emoji = e; draw(); },
        }, e || 'Ingen'))),
      h('div', { class: 'row' },
        editing !== 'new' ? h('button', {
          class: 'btn danger',
          onclick: async () => {
            if (await confirmDialog(`Slette ${draft.name}? Historikken beholdes.`, 'Slett')) {
              store.savePlayers(removePlayer(list, editing));
              editing = null;
              draw();
            }
          },
        }, 'Slett') : null,
        h('button', { class: 'btn', onclick: () => { editing = null; draw(); } }, 'Avbryt'),
        h('button', { class: 'btn primary', onclick: save }, 'Lagre'),
      ),
    );
  }

  draw();
}
