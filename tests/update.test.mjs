/* Nouvelles versions (v2.20, js/core/update.js) : écran de chargement qui installe tout seul, sans jamais bloquer l'ouverture,
   ni tourner en boucle, ni relancer l'appli pendant un jeu. Service worker et horloge simulés. */
import { test, assert } from './_t.mjs';
import { readFileSync } from 'node:fs';
import { createUpdates } from '../js/core/update.js';

const target = extra => {
  const on = {};
  return Object.assign({ addEventListener: (t, f) => { (on[t] = on[t] || []).push(f); }, fire: (t, e = {}) => { for (const f of on[t] || []) f(e); } }, extra);
};
const worker = (state = 'installing') => target({ state, got: [], postMessage(m) { this.got.push(m.type); if (this.onSkip) this.onSkip(); },
  to(s) { this.state = s; this.fire('statechange'); } });
const tick = () => new Promise(r => setImmediate(r));

/* net : ce que fait reg.update() ; les attentes longues ne finissent que si l'on avance l'horloge (skip) */
function world({ controller = {}, waiting = null, net = async () => {}, calm = true, session = new Map(), broken = false } = {}) {
  const w = { t: 1e9, reloads: 0, changes: 0, shown: [], timers: [], session, calm, updates: 0 };
  w.reg = target({ waiting, installing: null, update: async () => { w.updates++; return net(w); } });
  w.sw = target({ controller, register: async () => w.reg, startMessages() {} });
  w.doc = target({ visibilityState: 'visible' });
  const st = { getItem: k => session.get(k) ?? null, setItem: (k, v) => session.set(k, v) };
  w.up = createUpdates({ sw: w.sw, doc: w.doc, session: () => { if (broken) throw new Error('refusée'); return st; }, reload: () => { w.reloads++; }, calm: () => w.calm,
    onChange: () => { w.changes++; }, now: () => w.t, wait: ms => new Promise(r => w.timers.push({ at: w.t + ms, r })) });
  w.skip = async ms => { w.t += ms; for (const x of w.timers.filter(y => y.at <= w.t)) x.r(); w.timers = w.timers.filter(y => y.at > w.t); await tick(); };
  w.open = () => { w.opened = false; const p = w.up.opening(x => w.shown.push(x)).then(() => { w.opened = true; }); return Promise.race([p, tick()]); };
  w.found = nw => { w.reg.installing = nw; w.reg.fire('updatefound'); };
  w.hide = async () => { w.doc.visibilityState = 'hidden'; w.doc.fire('visibilitychange'); await tick(); };
  w.show = async () => { w.doc.visibilityState = 'visible'; w.doc.fire('visibilitychange'); await tick(); };
  return w;
}

test('première visite, rien de neuf, hors ligne, réseau muet : l’appli s’ouvre', async () => {
  const first = world({ controller: null });
  await first.open();
  assert.ok(first.opened && !first.updates, 'première visite : aucune attente');
  const same = world();
  await same.open(); await tick();
  assert.ok(same.opened && same.updates === 1 && !same.shown.length);
  const off = world({ net: async () => { throw new TypeError('hors ligne'); } });
  await off.open(); await tick();
  assert.ok(off.opened);
  const mute = world({ net: () => new Promise(() => {}) });
  await mute.open(); await tick();
  assert.ok(!mute.opened, 'on attend un peu la réponse…');
  await mute.skip(2600);
  assert.ok(mute.opened, '… puis l’appli s’ouvre');
  const none = createUpdates({ sw: null, doc: target({}), session: () => null, reload() {} });
  await none.opening(() => {}); none.watch();
  assert.equal(none.ready(), false, 'navigateur sans service worker');
});

test('nouvelle version à l’ouverture : installée avec son avancée, puis UNE relance', async () => {
  const nw = worker();
  const w = world({ net: async x => { x.found(nw); } });
  await w.open(); await tick();
  assert.deepEqual(w.shown, [0]);
  w.sw.fire('message', { data: { type: 'PROGRESS', part: .25 } });
  w.sw.fire('message', { data: { type: 'AUTRE' } });
  nw.to('installed'); await tick();
  assert.deepEqual(w.shown, [0, .25, 1]);
  assert.deepEqual(nw.got, ['SKIP_WAITING']);
  assert.equal(w.reloads, 0, 'on attend que la nouvelle version ait la main');
  w.sw.fire('controllerchange'); await tick();
  assert.equal(w.reloads, 1);
  await w.skip(6000);
  assert.equal(w.reloads, 1, 'le filet de sécurité ne relance pas une seconde fois');
  assert.ok(!w.opened, 'l’ancienne version ne s’ouvre pas entre-temps');
  await w.skip(5000);
  assert.ok(w.opened, 'et si la relance n’a pas lieu, l’appli s’ouvre quand même');
});

test('version déjà téléchargée : prise tout de suite ; si elle ne prend pas, jamais de boucle', async () => {
  const session = new Map(), stuck = worker('installed');
  const a = world({ waiting: stuck, session });
  await a.open(); await tick();
  assert.deepEqual([stuck.got.length, a.updates], [1, 0]);
  await a.skip(5100);
  assert.equal(a.reloads, 1, 'filet de sécurité');
  const b = world({ waiting: stuck, session }); b.t = a.t + 1000;
  await b.open(); await tick();
  assert.ok(b.opened && !b.reloads, 'une minute sans nouvel essai : l’appli s’ouvre');
  b.up.watch(); await tick();
  assert.ok(b.up.ready() && b.changes, 'le bandeau prend le relais');
  const c = world({ waiting: worker('installed'), broken: true });
  await c.open(); await tick();
  assert.ok(c.opened && !c.reloads, 'mémoire de session refusée : aucune relance sans geste');
});

test('installation trop longue ou interrompue : l’appli s’ouvre, la version prête attend le bon moment', async () => {
  const nw = worker();
  const w = world({ net: async x => { x.found(nw); } });
  await w.open(); await tick();
  for (let n = 0; n < 7; n++) { w.sw.fire('message', { data: { type: 'PROGRESS', part: n / 10 } }); await w.skip(2000); }
  assert.ok(!w.opened, 'elle avance : on attend');
  await w.skip(1500);
  assert.ok(w.opened && !w.reloads, 'quinze secondes au plus');
  w.sw.fire('message', { data: { type: 'PROGRESS', part: .9 } });
  assert.ok(!w.shown.includes(.9), 'l’appli est ouverte : l’écran de chargement ne bouge plus');
  const still = world({ net: async x => { x.found(worker()); } });
  await still.open(); await tick();
  for (let n = 0; n < 11; n++) await still.skip(500);
  assert.ok(still.opened, 'cinq secondes sans avancer : on ouvre');
  w.up.watch(); await tick();
  nw.to('installed'); await tick();
  assert.ok(w.up.ready() && w.changes, 'bandeau');
  w.calm = false; await w.hide();
  assert.deepEqual(nw.got, [], 'en plein jeu, même quitté : rien');
  w.calm = true; await w.show(); await w.hide();
  assert.deepEqual(nw.got, ['SKIP_WAITING'], 'appli quittée sur un écran calme : installée derrière');
  w.sw.fire('controllerchange');
  assert.equal(w.reloads, 1);
  const bad = worker(), k = world({ net: async x => { x.found(bad); } });
  await k.open(); await tick();
  bad.to('redundant'); await tick();
  assert.ok(k.opened && !k.reloads, 'installation échouée : l’ancienne version s’ouvre');
});

test('retour d’un mini-jeu : pas de nouvelle recherche ; retour au premier plan : au plus toutes les 30 s', async () => {
  const session = new Map(), a = world({ session });
  await a.open(); await tick();
  const b = world({ session }); b.t = a.t + 60000;
  await b.open(); await tick();
  assert.ok(b.opened && b.updates === 0);
  b.up.watch(); await b.hide(); await b.show();
  assert.equal(b.updates, 1);
  await b.hide(); await b.show();
  assert.equal(b.updates, 1);
  b.t += 31000; await b.hide(); await b.show();
  assert.equal(b.updates, 2);
});

test('bandeau : un geste relance tout de suite ; autre fenêtre déjà à jour ; première installation : rien', async () => {
  const nw = worker('installed'), w = world({ waiting: nw });
  w.up.watch(); await tick();
  w.up.apply(); w.up.apply();
  assert.deepEqual(nw.got, ['SKIP_WAITING']);
  w.sw.fire('controllerchange');
  assert.equal(w.reloads, 1);
  const o = world(); o.up.watch(); await tick();
  o.sw.fire('controllerchange');
  assert.ok(o.up.ready() && !o.reloads, 'autre fenêtre : bandeau, pas de relance sous les yeux');
  o.up.apply();
  assert.equal(o.reloads, 1);
  const f = world({ controller: null }); f.up.watch(); await tick();
  f.sw.fire('controllerchange');
  assert.ok(!f.up.ready() && !f.reloads, 'première installation');
});

test('branchements : avant toute lecture des données, jamais de relance pendant un jeu ni une saisie', () => {
  const m = readFileSync('js/main.js', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(m.indexOf('await opening;') > 0 && m.indexOf('await opening;') < m.indexOf('store.init()'));
  assert.ok(m.indexOf('finishWipe()') < m.indexOf('updates.opening('), 'après la fin d’un effacement');
  assert.ok(m.indexOf('updates.watch();') > m.indexOf('await router.start('), 'première visite : le précache ne retarde pas le premier écran');
  const list = n => new Function('return ' + m.match(new RegExp('const ' + n + ' = (\\[[^\\]]*\\]);'))[1])();
  const calm = list('CALM_ROUTES'), busy = list('BUSY_ROUTES');
  for (const r of [...busy, 'parents', 'famille', 'balade']) assert.ok(!calm.includes(r), r);
  assert.match(m, /classList\.contains\('kit-lock'\)/, 'feuille ouverte : on attend');
  const html = readFileSync('index.html', 'utf8');
  assert.match(html, /role="progressbar" aria-label="Chargement de Caramel" aria-valuemin="0" aria-valuemax="100"/);
  assert.match(html, /class="boot-txt" role="status">Caramel arrive…</);
});

test('écran de chargement : l’animal du dernier enfant, sinon l’icône ; la même clé des deux côtés', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), home = readFileSync(new URL('../js/ui/home.js', import.meta.url), 'utf8');
  const code = /<img class="boot-horse"[^>]*>\s*<script>([\s\S]*?)<\/script>/.exec(html)[1];
  const joue = pet => { const img = { src: 'icon.svg', width: 112, style: {} };
    new Function('localStorage', 'document', code)({ getItem: k => (k === 'caramel-pet' ? pet : null) }, { querySelector: () => img }); return img; };
  assert.equal(joue(null).src, 'icon.svg');
  const img = joue('<svg xmlns="http://www.w3.org/2000/svg"><g class="é"/></svg>');
  assert.ok(img.src.startsWith('data:image/svg+xml,%3Csvg') && img.width === 150);
  img.onerror();
  assert.ok(img.src === 'icon.svg' && img.width === 112, 'image illisible : l’icône revient');
  assert.match(home, /localStorage\.setItem\('caramel-pet', new XMLSerializer\(\)/);
});
