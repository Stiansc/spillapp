// h('button', { class: 'btn', onclick: fn }, 'Tekst', child, [more])
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'class') el.className = v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children) {
    if (c == null || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export function topbar(title, { back, right = [] } = {}) {
  return h('header', { class: 'topbar' },
    back ? h('button', { class: 'btn ghost', onclick: back }, '‹ Tilbake') : h('span'),
    h('h1', {}, title),
    h('div', { class: 'topbar-right' }, right),
  );
}

export function confirmDialog(text, okLabel = 'OK', cancelLabel = 'Avbryt') {
  return new Promise((resolve) => {
    const close = (v) => { overlay.remove(); resolve(v); };
    const overlay = h('div', { class: 'overlay' },
      h('div', { class: 'dialog' },
        h('p', {}, text),
        h('div', { class: 'row' },
          h('button', { class: 'btn', onclick: () => close(false) }, cancelLabel),
          h('button', { class: 'btn primary', onclick: () => close(true) }, okLabel),
        ),
      ),
    );
    document.body.append(overlay);
  });
}

export function overlay(content, onClose) {
  const o = h('div', { class: 'overlay', onclick: (e) => { if (e.target === o) close(); } },
    h('div', { class: 'dialog wide' }, content,
      h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => close() }, 'Lukk'))));
  const close = () => { o.remove(); onClose?.(); };
  document.body.append(o);
  return close;
}

// Number pad dialog; resolves with a number or null.
export function numberPad(title, { allowNegative = false } = {}) {
  return new Promise((resolve) => {
    let value = '';
    let negative = false;
    const display = h('div', { class: 'numpad-display' }, '0');
    const update = () => { display.textContent = (negative ? '−' : '') + (value || '0'); };
    const done = (v) => { o.remove(); resolve(v); };
    const key = (label, fn, cls = '') => h('button', { class: `btn key ${cls}`, onclick: () => { fn(); update(); } }, label);
    const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => key(String(n), () => { if (value.length < 4) value += n; }));
    const o = h('div', { class: 'overlay' },
      h('div', { class: 'dialog' },
        h('h2', {}, title),
        display,
        h('div', { class: 'numpad' },
          digits,
          allowNegative ? key('±', () => { negative = !negative; }) : key('C', () => { value = ''; }),
          key('0', () => { if (value && value.length < 4) value += '0'; }),
          key('⌫', () => { value = value.slice(0, -1); }),
        ),
        h('div', { class: 'row' },
          h('button', { class: 'btn', onclick: () => done(null) }, 'Avbryt'),
          h('button', { class: 'btn primary', onclick: () => done((negative ? -1 : 1) * Number(value || 0)) }, 'OK'),
        ),
      ),
    );
    document.body.append(o);
  });
}

// Team members in their set order, e.g. "1. Ola → 2. Per". Nothing for a single player.
export function memberOrder(side) {
  if (!side.players || side.players.length < 2) return null;
  return h('div', { class: 'members' }, side.players.map((p, i) => `${i + 1}. ${p.name}`).join(' → '));
}

export function toast(text, ms = 2000) {
  document.querySelectorAll('.toast').forEach((x) => x.remove());
  const t = h('div', { class: 'toast' }, text);
  document.body.append(t);
  setTimeout(() => t.remove(), ms);
}
