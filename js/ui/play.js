import { h, topbar, confirmDialog } from './dom.js';
import { gameInfo } from '../games/index.js';
import { addAction, undo, currentState, isSessionOver } from '../core/session.js';
import * as femmerball from './play/femmerball.js';
import * as dart from './play/dart.js';
import * as frames from './play/frames.js';
import * as counter from './play/counter.js';

const VIEWS = { femmerball, x01: dart, cricket: dart, atc: dart, frames, snooker: counter, straight: counter, free: counter };

export function render(root, { store, go }) {
  let session = store.getActive();
  if (!session) return go('home');
  const info = gameInfo(session.gameId);
  const view = VIEWS[info.kind];
  let prevState = null;

  function finish() {
    const done = { ...session, finishedAt: new Date().toISOString() };
    store.addHistory(done);
    store.saveActive(null);
    go('result', { session: done });
  }

  function act(action) {
    const next = addAction(session, action);
    if (next === session) return;
    prevState = currentState(session);
    session = next;
    store.saveActive(session);
    if (isSessionOver(session)) finish();
    else draw();
  }

  function draw() {
    const state = currentState(session);
    const main = h('div', { class: `play play-${info.kind}` });
    root.replaceChildren(
      topbar(info.name, {
        right: [
          view.extraButtons?.({ session, state, act }) ?? null,
          h('button', {
            class: 'btn', disabled: session.actions.length === 0,
            onclick: () => { prevState = null; session = undo(session); store.saveActive(session); draw(); },
          }, '↶ Angre'),
          h('button', {
            class: 'btn ghost',
            onclick: async () => {
              if (await confirmDialog('Avslutte uten å lagre?', 'Avslutt')) {
                store.saveActive(null);
                go('home');
              }
            },
          }, 'Avslutt'),
        ],
      }),
      main,
    );
    view.render(main, { session, state, prevState, act, info });
    prevState = null;
  }

  draw();
}
