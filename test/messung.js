/* Messskript für die Animation „Erweiterte Suche“ (nur Entwicklung).
 * In der Konsole einer Testseite: await (await import('/test/messung.js')).messen()
 * Misst gegen die Animations-Zeitachse, nicht gegen die Uhr. */
export async function messen() {
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const settle = async () => { await sleep(30); for (let k = 0; k < 5; k++) { const a = document.getAnimations(); if (!a.length) break; await Promise.all(a.map(x => x.finished.catch(() => {}))); await sleep(30); } await sleep(80); };
  const w = NortruckSuche.instances[0];
  const root = document.querySelector('.nts'), intro = document.querySelector('[data-nts-intro]'), child = intro.firstElementChild;
  const scope = document.querySelector('[data-nts-scope]');
  const vh = innerHeight, r1 = (n) => Math.round(n * 10) / 10;
  const m42 = () => new DOMMatrixReadOnly(getComputedStyle(root).transform).m42;
  const H = () => document.querySelector('[data-nts-form]').getBoundingClientRect().bottom - root.getBoundingClientRect().top + document.querySelector('.nts-adv').offsetHeight;
  const float = scope.getAttribute('data-nts-mode') === 'float';
  const centerErr = () => float ? r1(root.getBoundingClientRect().top - Math.max((vh - H()) / 2, 162)) : null;
  if (w.st.adv) w.toggleAdv(false);
  await settle();
  const rest0 = root.getBoundingClientRect().top, intro0 = intro.getBoundingClientRect().top;
  // Öffnen: solange das Intro noch sichtbar ist, darf sich nichts bewegen
  w.toggleAdv(true);
  let maxMoveWhileVisible = 0, maxIntroLayout = 0, samples = 0;
  for (let k = 0; k < 400; k++) {
    const op = parseFloat(getComputedStyle(child).opacity);
    if (op <= 0.02) break;
    samples++;
    maxMoveWhileVisible = Math.max(maxMoveWhileVisible, Math.abs(root.getBoundingClientRect().top - rest0));
    maxIntroLayout = Math.max(maxIntroLayout, Math.abs(intro.getBoundingClientRect().top - intro0));
    await sleep(8);
  }
  await settle();
  const res = { vp: innerWidth + 'x' + vh, mode: scope.getAttribute('data-nts-mode'), rest0: r1(rest0), samples,
    moveWhileIntroVisible: r1(maxMoveWhileVisible), introLayoutShift: r1(maxIntroLayout), openTop: r1(root.getBoundingClientRect().top), openErr: centerErr(), tabs: [] };
  for (const i of [1, 2, 3, 0]) { document.querySelector('[data-nts-cat="' + i + '"]').click(); await settle(); res.tabs.push(i + ':' + Math.round(H()) + '/' + centerErr()); }
  // schnelles Doppel- und Dreifachklicken
  w.toggleAdv(); await sleep(60); w.toggleAdv(); await settle(); res.afterDouble = centerErr();
  w.toggleAdv(); await sleep(40); w.toggleAdv(); await sleep(40); w.toggleAdv(); await settle(); res.afterTriple = { open: w.st.adv, restDiff: r1(root.getBoundingClientRect().top - rest0) };
  w.toggleAdv(true); await settle();
  // Schließen
  w.toggleAdv(false); await settle();
  res.restDiff = r1(root.getBoundingClientRect().top - rest0);
  res.introDiff = r1(intro.getBoundingClientRect().top - intro0);
  res.introOpacity = getComputedStyle(child).opacity;
  res.shiftAfter = m42();
  return res;
}

// Resize im offenen Zustand: neue Größe setzen (per Viewport-Emulation), dann prüfen.
export async function offen() {
  const w = NortruckSuche.instances[0];
  if (!w.st.adv) w.toggleAdv(true);
  await new Promise(r => setTimeout(r, 30));
  await Promise.all(document.getAnimations().map(x => x.finished.catch(() => {})));
}
export function lage() {
  const root = document.querySelector('.nts'), vh = innerHeight;
  const H = document.querySelector('[data-nts-form]').getBoundingClientRect().bottom - root.getBoundingClientRect().top + document.querySelector('.nts-adv').offsetHeight;
  const mode = document.querySelector('[data-nts-scope]').getAttribute('data-nts-mode');
  return { vp: innerWidth + 'x' + vh, mode, top: Math.round(root.getBoundingClientRect().top * 10) / 10,
    err: mode === 'float' ? Math.round((root.getBoundingClientRect().top - Math.max((vh - H) / 2, 162)) * 10) / 10 : null,
    anims: document.getAnimations().length };
}
