import { h, topbar, confirmDialog } from './dom.js';

export function render(root, { store, go }) {
  const msg = h('p', { class: 'muted' });

  const exportData = () => {
    const blob = new Blob([store.exportAll()], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `spillapp-backup-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    msg.textContent = 'Backup lastet ned.';
  };

  const fileInput = h('input', {
    type: 'file', accept: 'application/json,.json', style: { display: 'none' },
    onchange: async (e) => {
      const file = e.target.files[0];
      e.target.value = '';
      if (!file) return;
      if (!(await confirmDialog('Dette erstatter alle spillere og all historikk. Fortsette?', 'Importer'))) return;
      try {
        store.importAll(await file.text());
        msg.textContent = 'Backup importert.';
      } catch (err) {
        msg.textContent = err.message;
      }
    },
  });

  root.append(
    topbar('Innstillinger', { back: () => go('home') }),
    h('div', { class: 'settings panel' },
      h('h2', {}, 'Backup'),
      h('p', {}, 'Alle data lagres bare på denne iPaden. Ta backup innimellom.'),
      h('div', { class: 'row' },
        h('button', { class: 'btn primary', onclick: exportData }, 'Eksporter backup'),
        h('button', { class: 'btn', onclick: () => fileInput.click() }, 'Importer backup'),
        fileInput,
      ),
      msg,
      h('h2', {}, 'Tips for iPad på veggen'),
      h('ul', {},
        h('li', {}, 'Innstillinger → Skjerm og lysstyrke → Automatisk lås → Aldri.'),
        h('li', {}, 'Innstillinger → Tilgjengelighet → Begrenset tilgang → på. Åpne Spillapp og trippelklikk på sideknappen for å låse iPaden til appen.'),
      ),
    ),
  );
}
