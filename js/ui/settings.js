import { h, topbar, confirmDialog } from './dom.js';

export function render(root, { store, go }) {
  const msg = h('p', { class: 'muted' });

  // iPad/iPhone: a download link does nothing in a home-screen app, so use the share sheet
  // ("Arkiver i Filer", AirDrop, Mail …). PC: ordinary download.
  const touchDevice = () => window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 1;

  function shareableFile(json, name) {
    if (!navigator.canShare) return null;
    for (const type of ['application/json', 'text/plain']) {
      const f = new File([json], name, { type });
      if (navigator.canShare({ files: [f] })) return f;
    }
    return null;
  }

  const exportData = async () => {
    const json = store.exportAll();
    const name = `spillapp-backup-${new Date().toISOString().slice(0, 10)}.json`;
    const file = touchDevice() ? shareableFile(json, name) : null;
    if (file) {
      try {
        await navigator.share({ files: [file], title: 'Spillapp backup' });
        msg.textContent = 'Backup delt. Velg «Arkiver i Filer» for å lagre den på iPaden eller i iCloud.';
      } catch (err) {
        msg.textContent = err?.name === 'AbortError' ? 'Backup avbrutt.' : `Kunne ikke dele backup: ${err?.message ?? err}`;
      }
      return;
    }
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = h('a', { href: url, download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    msg.textContent = 'Backup lastet ned.';
  };

  const fileInput = h('input', {
    type: 'file', style: { display: 'none' },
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
