const P = 'spillapp.';

export function createStore(backend = globalThis.localStorage) {
  const read = (key, fallback) => {
    try {
      const raw = backend.getItem(P + key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  };
  const write = (key, value) => {
    if (value == null) backend.removeItem(P + key);
    else backend.setItem(P + key, JSON.stringify(value));
  };

  return {
    getPlayers: () => read('players', []),
    savePlayers: (list) => write('players', list),
    getActive: () => read('active', null),
    saveActive: (session) => write('active', session),
    getHistory: () => read('history', []),
    addHistory(session) {
      write('history', [...read('history', []), session]);
    },
    saveHistory: (list) => write('history', list),
    deleteHistory(id) {
      write('history', read('history', []).filter((s) => s.id !== id));
    },
    getSettings: () => read('settings', {}),
    saveSettings: (obj) => write('settings', obj),
    exportAll() {
      return JSON.stringify({
        app: 'spillapp',
        version: 1,
        players: read('players', []),
        history: read('history', []),
        settings: read('settings', {}),
      });
    },
    importAll(json) {
      let data;
      try {
        data = JSON.parse(json);
      } catch {
        throw new Error('Ugyldig backup-fil');
      }
      if (
        !data || data.app !== 'spillapp' || data.version !== 1 ||
        !Array.isArray(data.players) || !Array.isArray(data.history)
      ) {
        throw new Error('Ugyldig backup-fil');
      }
      write('players', data.players);
      write('history', data.history);
      write('settings', data.settings && typeof data.settings === 'object' ? data.settings : {});
    },
  };
}
