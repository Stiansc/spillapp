import { createStore } from './core/store.js';
import * as home from './ui/home.js';
import * as players from './ui/players.js';
import * as newgame from './ui/newgame.js';
import * as play from './ui/play.js';
import * as result from './ui/result.js';
import * as stats from './ui/stats.js';
import * as settings from './ui/settings.js';
import * as history from './ui/history.js';

const screens = { home, players, newgame, play, result, stats, settings, history };
const root = document.getElementById('app');
const store = createStore();

let wakeLock = null;
async function setWakeLock(on) {
  try {
    if (on && !wakeLock && navigator.wakeLock && document.visibilityState === 'visible') {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!on && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch {
    wakeLock = null; // not supported or refused: the iPad's own auto-lock setting applies
  }
}

let currentScreen = 'home';
export function go(screen, params = {}) {
  currentScreen = screen;
  document.querySelectorAll('.overlay, .toast').forEach((o) => o.remove());
  document.onkeydown = null;
  root.replaceChildren();
  root.className = `screen-${screen}`;
  screens[screen].render(root, { store, go, params });
  setWakeLock(screen === 'play');
  window.scrollTo(0, 0);
}

document.addEventListener('visibilitychange', () => setWakeLock(currentScreen === 'play'));

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

go('home');
