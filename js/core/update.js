/* ============ NOUVELLES VERSIONS (v2.20) ============
   Demande du parent (24/12/2026) : « une page de chargement qui nous permet aussi d'installer les nouvelles versions en
   automatique ». Trois moments, jamais pendant un jeu ni une saisie :
   1. à l'ouverture (opening) : l'écran de chargement (index.html) cherche une nouvelle version, l'installe et relance
      l'appli ; pas de réponse en CHECK_MS, installation qui n'avance plus (STALL_MS) ou trop longue (INSTALL_MS) :
      l'appli s'ouvre, la suite se fait derrière (watch) ;
   2. appli quittée sur un écran calme (calm, js/main.js) : la version prête s'installe pendant qu'on ne regarde pas ;
   3. entre les deux : le bandeau « Nouvelle version » (js/main.js), pour l'avoir tout de suite (apply).
   Jamais de boucle : une relance sans geste par minute au plus, et aucune si la mémoire de session est refusée.
   Le téléchargement lui-même (fichiers changés seulement, reprise après une coupure) : sw.js, install. */
const CHECK_MS = 2500, STALL_MS = 5000, INSTALL_MS = 15000, SWITCH_MS = 5000;
const OPEN_AGAIN_MS = 3 * 60000;          /* retour d'un mini-jeu (autre page) : on vient de regarder, l'appli s'ouvre tout de suite */
const BACK_AGAIN_MS = 30000;              /* retour au premier plan */
const LOOP_MS = 60000;
const SEEN = 'caramel-maj-vue', DONE = 'caramel-maj-faite';      /* sessionStorage : dernière recherche, dernière relance sans geste */

export function createUpdates({ sw, doc, session, reload, calm = () => false, onChange = () => {}, now = Date.now,
  wait = ms => new Promise(r => setTimeout(r, ms)) }) {
  let controlled = !!(sw && sw.controller);                      /* faux : première visite, rien à mettre à jour */
  let registered = null, ready = null, asked = false, left = false;

  const read = k => { try { return +session().getItem(k) || 0; } catch (_) { return 0; } };
  const stamp = k => { try { session().setItem(k, String(now())); } catch (_) {} return read(k) > 0; };
  const within = (p, ms) => Promise.race([p.catch(() => null), wait(ms).then(() => null)]);
  const leave = () => { if (!left) { left = true; reload(); } };

  function apply() {
    if (asked || !ready) return;
    asked = true;
    try { ready.postMessage({ type: 'SKIP_WAITING' }); } catch (_) {}
    wait(SWITCH_MS).then(leave);                                 /* filet de sécurité si controllerchange n'arrive pas */
  }
  /* sans geste → vrai si la page va se relancer */
  function auto() {
    if (asked || now() - read(DONE) < LOOP_MS || !stamp(DONE)) return false;
    apply();
    return true;
  }
  const settle = () => { if (!(doc.visibilityState === 'hidden' && calm() && auto())) onChange(); };

  const installed = w => new Promise((ok, ko) => {
    const look = () => {
      if (w.state === 'installed') ok(w);
      else if (w.state === 'redundant') ko(new Error('installation interrompue'));
    };
    w.addEventListener('statechange', look);
    look();
  });
  function offer(w) {
    if (!sw.controller || ready === w) return;
    ready = w;
    w.addEventListener('statechange', () => {
      if (w.state === 'redundant' && ready === w && !asked) { ready = null; onChange(); }      /* remplacée ou échouée */
    });
    settle();
  }
  const follow = w => { if (w) installed(w).then(offer, () => {}); };
  const register = () => registered || (registered = sw.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    reg.addEventListener('updatefound', () => follow(reg.installing));
    return reg;
  }));

  if (sw) sw.addEventListener('controllerchange', () => {
    if (asked) { leave(); return; }
    if (!controlled) { controlled = true; return; }              /* première installation : la page est déjà la bonne */
    ready = { postMessage: leave };                              /* une autre fenêtre a tout installé : il reste à relancer celle-ci */
    settle();
  });

  return {
    /* show(part) : avancée de l'installation, de 0 à 1 ; la promesse se termine toujours : l'appli peut s'ouvrir */
    async opening(show) {
      if (!controlled) return;
      const reg = await within(register(), CHECK_MS);
      if (!reg) return;
      if (!reg.waiting) {
        if (now() - read(SEEN) < OPEN_AGAIN_MS) return;
        stamp(SEEN);
        await within(reg.update(), CHECK_MS);
      }
      const w = reg.waiting || reg.installing;
      if (!w || now() - read(DONE) < LOOP_MS) return;
      const start = now();
      let last = start, over = false;
      show(0);
      sw.addEventListener('message', e => { if (!over && e.data && e.data.type === 'PROGRESS') { last = now(); show(e.data.part); } });
      if (sw.startMessages) sw.startMessages();
      const stuck = (async () => { while (now() - last < STALL_MS && now() - start < INSTALL_MS) await wait(500); return null; })();
      const done = await Promise.race([installed(w).catch(() => null), stuck]);
      over = true;
      if (!done) return;
      show(1);
      ready = w;
      if (auto()) await wait(2 * SWITCH_MS);                     /* la page se relance ; sinon, on ouvre quand même */
    },
    /* après le premier écran */
    watch() {
      if (!sw) return;
      register().then(reg => { if (reg.waiting) offer(reg.waiting); else follow(reg.installing); })
        .catch(e => console.warn('Service worker non enregistré :', e));
      doc.addEventListener('visibilitychange', () => {
        if (doc.visibilityState === 'hidden') { if (ready && calm()) auto(); return; }
        if (now() - read(SEEN) < BACK_AGAIN_MS) return;
        stamp(SEEN);
        register().then(reg => reg.update()).catch(() => {});
      });
    },
    ready: () => !!ready,
    apply
  };
}
