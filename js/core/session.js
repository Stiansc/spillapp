import { getEngine } from '../games/index.js';

const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `g${Date.now()}${Math.random().toString(36).slice(2)}`;

export function createSession(gameId, config, sides) {
  return { id: newId(), gameId, config, sides, actions: [], startedAt: new Date().toISOString() };
}

export function currentState(session) {
  const e = getEngine(session.gameId);
  return session.actions.reduce((s, a) => e.apply(s, a), e.create(session.config, session.sides));
}

export function isSessionOver(session) {
  return getEngine(session.gameId).isOver(currentState(session));
}

export function sessionResult(session) {
  return getEngine(session.gameId).result(currentState(session));
}

export function addAction(session, action) {
  const e = getEngine(session.gameId);
  const state = currentState(session);
  if (e.isOver(state)) return session;
  // Engines return the same state object for actions they ignore; don't record those,
  // otherwise the next undo would appear to do nothing.
  if (e.apply(state, action) === state) return session;
  return { ...session, actions: [...session.actions, action] };
}

export function undo(session) {
  if (session.actions.length === 0) return session;
  return { ...session, actions: session.actions.slice(0, -1) };
}
