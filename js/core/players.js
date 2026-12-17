export const PLAYER_COLORS = [
  '#ff4d4d', '#4da6ff', '#ffd11a', '#33cc66',
  '#c266ff', '#ff9933', '#1ad1d1', '#ff66b3',
];

function checkName(list, name, ownId) {
  const n = String(name ?? '').trim();
  if (!n) throw new Error('Navn mangler');
  if (list.some((p) => p.id !== ownId && p.name.toLowerCase() === n.toLowerCase())) {
    throw new Error('Navnet finnes allerede');
  }
  return n;
}

const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `p${Date.now()}${Math.random().toString(36).slice(2)}`;

export function addPlayer(list, { name, color, emoji } = {}) {
  const n = checkName(list, name);
  return [...list, {
    id: newId(),
    name: n,
    color: color || PLAYER_COLORS[list.length % PLAYER_COLORS.length],
    emoji: emoji || '',
  }];
}

export function updatePlayer(list, id, patch) {
  return list.map((p) => {
    if (p.id !== id) return p;
    const next = { ...p, ...patch, id };
    next.name = checkName(list, next.name, id);
    return next;
  });
}

export function removePlayer(list, id) {
  return list.filter((p) => p.id !== id);
}
