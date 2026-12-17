import { h, confirmDialog } from './dom.js';
import { gameInfo } from '../games/index.js';

export function render(root, { store, go }) {
  const active = store.getActive();
  let banner = null;
  if (active) {
    const info = gameInfo(active.gameId);
    banner = h('div', { class: 'resume' },
      h('button', { class: 'btn primary resume-btn', onclick: () => go('play') },
        `▶ Fortsett: ${info?.name ?? active.gameId} – ${active.sides.map((s) => s.name).join(' – ')}`),
      h('button', {
        class: 'btn ghost',
        onclick: async () => {
          if (await confirmDialog('Forkaste det pågående spillet?', 'Forkast')) {
            store.saveActive(null);
            go('home');
          }
        },
      }, 'Forkast'),
    );
  }

  const tile = (icon, label, category) =>
    h('button', { class: 'tile', onclick: () => go('newgame', { category }) },
      h('span', { class: 'tile-icon' }, icon), h('span', {}, label));

  root.append(
    h('header', { class: 'topbar' }, h('span'), h('h1', {}, 'Spillapp'), h('span')),
    h('div', { class: 'home' },
      banner,
      h('div', { class: 'tiles' },
        tile('🎯', 'Dart', 'dart'),
        tile('🎱', 'Biljard', 'biljard'),
        tile('➕', 'Fri teller', 'annet'),
      ),
      h('div', { class: 'row home-links' },
        h('button', { class: 'btn', onclick: () => go('players') }, '👥 Spillere'),
        h('button', { class: 'btn', onclick: () => go('history') }, '📜 Historikk'),
        h('button', { class: 'btn', onclick: () => go('stats') }, '📊 Statistikk'),
        h('button', { class: 'btn', onclick: () => go('settings') }, '⚙️ Innstillinger'),
      ),
    ),
  );
}
