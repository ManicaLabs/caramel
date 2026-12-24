/* ============ « 🏡 MON VILLAGE » (v2.7) : l'univers des compagnons ============
   Demande du parent du 13/12/2026 : « créer un univers autour des compagnons : un espace où les animaux peuvent cohabiter,
   avec des bâtiments qui représentent la partie jeux, la partie je m'occupe de l'animal, etc., un peu dans l'esprit Mario
   Party (mais pas en 3D) ». Décisions : le village est un écran à part (l'accueil garde « Jouer ▶ », et un bouton secondaire
   « 🏡 Mon village » à côté de 🎲 Jeux) ; les jauges restent communes (profil.companion.pet) : TOUS les animaux possédés
   (companion.owned) vivent ici, l'actif (companion.type) suit l'enfant dans les jeux, les soins profitent à toute la troupe.

   Un plateau 2D dessiné (plan en unités, mis à l'échelle ; deux plans : portrait 360 × 700, paysage 840 × 440 — js/ui/village-plan.js,
   pur et testé) : ciel et décor selon l'heure réelle (skyAt), un chemin sinueux de cases colorées aux couleurs du thème, des
   bâtiments gros et touchables — chacun un vrai bouton (emoji, dessin simple, enseigne courte) — qui ouvrent ce qui existe déjà :
     🎪 Les jeux      la feuille des jeux de l'accueil (balade.js openFreeGames) ; temps de jeu épuisé : fermé, « À demain ! 💤 »
     🏡 La maison     les soins (garde-manger, brosse, promenade) : la scène du compagnon de l'accueil (companion.js), ici même
     🛍️ La boutique   la même scène, rayons habits et animaux déjà ouverts (les soins et la boutique restent ouverts au repos)
     🗺️ La balade     #/balade
     📚 L'école       les devoirs (dictée, poésies) — seulement s'il y en a ; ouverts même au repos
     🏆 La place      #/famille — seulement à partir de deux enfants
   Les animaux se promènent (herbe, chemin ; l'étang pour les nageurs), vivants grâce au moteur de companion-life.js
   (clignements, regard, actes propres à l'espèce). L'actif est plus grand, porte ⭐ et son nom ; les autres, le nom de leur
   espèce. Toucher un animal : il saute, son petit son, une bulle courte ; « ⭐ Il me suit » / « Elle me suit » en fait
   l'animal actif (store.mutateProfile : companion.type). Seul, il invite à en adopter d'autres à la boutique.
   Temps de jeu du jour épuisé (js/core/playtime.js) : écran .is-rest, tous les animaux dorment, aucun ne marche.
   Accessibilité : bâtiments et animaux = boutons avec nom accessible, ordre de tabulation = ordre du chemin puis les
   animaux, Échap ferme la bulle, mouvement réduit = les animaux ne marchent pas (js/core/motion.js), cibles ≥ 48 px.
   Écritures : store.mutateProfile (companion.type) seulement ; le reste passe par les modules existants.

   v2.8 — « créer son univers » (demande du parent du 13/12/2026) : le plateau GRANDIT (portrait : il défile en hauteur, le
   chemin continue ; paysage : il défile en largeur) et porte 6 terrains « 🚧 » à bâtir avec les 🍎 (js/content/village-data.js :
   catalogue, prix, seuils ; js/core/village.js : acheter, améliorer ; feuilles : js/ui/village-sheets.js). Un terrain
   s'ouvre avec le temps d'apprentissage (2 au départ) : fermé = un petit cadenas. Bâtiments de soins : 🛏️ la cabane-dodo
   (la nuit, les animaux y dorment), 🛁 le bain moussant, 🥕 la cantine, 🎠 l'aire de jeux, 🌳 le parc ; décors ⛲ 🌸. Toucher
   un bâtiment de soins ouvre sa feuille (UN gros bouton : le soin de care.js, 1 gratuit par jour puis payant) ; les animaux
   viennent alors devant le bâtiment pour une courte animation. « ⬆️ Améliorer » (niveaux 1 à 3, dessin et bonus) est en
   second plan dans la feuille des bâtiments de soins ; pour tous les bâtiments (fixes compris), le bouton « ⬆️ Améliorer » de
   la barre du haut ouvre un mode où toucher un bâtiment propose son amélioration (l'action habituelle reste le geste
   principal). Le temps de jeu épuisé n'empêche ni de construire ni de soigner. */

import { h, clear, dayStr, frTypo, loadCSS } from '../core/util.js';
import * as store from '../core/store.js';
import * as router from '../router.js';
import * as motion from '../core/motion.js';
import * as audio from '../core/audio.js';
import { CRIES } from '../content/cries.js';
import { MOUNTS, inWater, foodLine, FOOD_BY_ID } from '../content/companion-data.js';
import { mountReady, renderCompanionCard, avatarSVG, stageOf, setAvatar } from './companion.js';
import * as life from './companion-life.js';
import { openFreeGames } from './balade.js';
import { playNow, restKind, restNotice, hasHomework, homeworkOpen } from './play-limit.js';
import { readAloud, speak as voiceSpeak, hush as voiceHush } from './voice.js';
import * as vp from './village-plan.js';
import { buildingSVG } from './village-art.js';
import { landHTML } from './village-land.js';
import { openBuildSheet, openBuildingSheet, openUpgradeSheet, openDressSheet, openNameSheet } from './village-sheets.js';
import * as vcore from '../core/village.js';
import { doCare, feed } from '../core/care.js';
import { switchActive, wearOn, wornOf, petNameOf, renamePet } from '../core/profiles.js';
import { BUILDINGS, KIND_BUILDING, isPlotId, levelOf, plotOfBuilding, zoneOf } from '../content/village-data.js';

const SCALE_MAX = 1.6;                                       /* plus gros que ça, les bâtiments deviendraient énormes (tablette, bureau) */
let st = null;

const HILLS = '<svg viewBox="0 0 400 60" preserveAspectRatio="none" focusable="false" aria-hidden="true"><path class="h-far" d="M0,36C40,12 92,8 140,26C190,44 240,14 292,10C340,7 380,24 400,28V60H0Z"/><path class="h-near" d="M0,46C60,28 122,32 182,44C242,56 300,32 360,36C380,38 392,42 400,44V60H0Z"/></svg>';
const CLOUD = '<svg viewBox="0 0 64 30" focusable="false" aria-hidden="true"><path d="M12,27C5,27 2,22.5 3.5,18C5,14 9,12.5 12.5,13.5C13.5,7.5 19,4 25,5.5C28.5,1.5 36,1 40.5,5C45,3 52,5.5 53,11.5C58.5,11.5 62,15.5 61,20.5C60.2,24.5 57,27 53,27Z" fill="var(--vl-cloud)"/></svg>';

const depth = () => { try { return history.state && Number.isInteger(history.state.caramel) ? history.state.caramel : 0; } catch (_) { return 0; } };
function leave() {
  if (depth() > 0) router.back();
  else router.go('home', { replace: true });
}
const NBSP = ' ';

const VILLAGE = {
  async mount(root) {
    let p = store.getProfile();
    if (!p) { router.go(store.listProfiles().length ? 'profiles' : 'onboarding', { replace: true }); return; }
    if (!p.classe) { router.go('welcome', { replace: true }); return; }
    /* home.css : le trésor (.hm-coin) ; balade.css : tuiles de la feuille des jeux ; companion.css : la scène des soins */
    await Promise.all([loadCSS('css/ui/village.css'), loadCSS('css/ui/home.css'), loadCSS('css/ui/companion.css'), loadCSS('css/ui/balade.css'), mountReady()]);
    if (!root.isConnected) return;
    teardown();
    p = store.getProfile();
    if (!p || !p.classe) return;
    const my = st = {
      root, timers: new Set(), unsubs: [], sheet: null, card: null, care: '', pets: new Map(), bubble: null, L: null, kind: '', key: '',
      rest: false, night: false, bed: false, up: false, busy: false, ready: false, ro: null, returnTo: null, said: null
    };
    const later = (fn, ms) => { const t = setTimeout(() => { my.timers.delete(t); if (st === my) fn(); }, ms); my.timers.add(t); return t; };
    const noMove = () => motion.reduced();

    /* ----- barre du haut : retour, titre, et « ⬆️ Améliorer » (le mode où toucher un bâtiment propose son amélioration) ----- */
    const back = h('button', { type: 'button', class: 'back', 'aria-label': 'Retour à l’accueil' }, '←');
    const title = h('h1', { class: 'topbar-title' }, 'Mon village');
    const upBtn = h('button', { type: 'button', class: 'vl-upmode', 'aria-pressed': 'false' }, '⬆️ Améliorer');
    const top = h('div', { class: 'topbar vl-top' }, back, title, upBtn);

    /* ----- ciel (selon l'heure), collines : DANS le monde qui défile (au-dessus de l'herbe, comme l'horizon du plateau) ----- */
    const sky = h('div', { class: 'vl-sky', 'aria-hidden': 'true' },
      h('div', { class: 'vl-celestial' },        /* collé à gauche : le soleil et les nuages restent dans la fenêtre quand le plateau défile en largeur */
        h('span', { class: 'vl-stars' }), h('span', { class: 'vl-sun' }), h('span', { class: 'vl-moon' }),
        h('span', { class: 'vl-cloud c1', html: CLOUD }), h('span', { class: 'vl-cloud c2', html: CLOUD })),
      h('div', { class: 'vl-hills', html: HILLS }));

    /* ----- plateau : le monde (ciel + herbe) défile, le plateau est posé dedans ----- */
    const board = h('div', { class: 'vl-board' });
    const land = h('div', { class: 'vl-land-in' });          /* le sol et les décors des milieux : à la place du plateau, il déborde sur les côtés */
    const bldBox = h('div', { class: 'vl-blds', role: 'group', 'aria-label': 'Les bâtiments du village' });
    const petBox = h('div', { class: 'vl-pets', role: 'group', 'aria-label': 'Les animaux du village' });
    board.append(bldBox, petBox);
    const world = h('div', { class: 'vl-world' }, sky, h('div', { class: 'vl-land', 'aria-hidden': 'true' }, land), board);
    const stage = h('div', { class: 'vl-stage', tabindex: '-1' }, world);
    const sayBox = h('p', { class: 'vl-say', role: 'status', hidden: true });
    const careBox = h('div', { class: 'vl-care', hidden: true });
    const screen = h('div', { class: 'screen vl' }, top, stage, sayBox, careBox);
    clear(root);
    root.appendChild(screen);

    const sheetOpen = () => !!(my.sheet && my.sheet.el && my.sheet.el.isConnected);
    const profile = () => store.getProfile();
    const nameOf = q => (q && q.companion && String(q.companion.name || '').trim()) || (q && MOUNTS[q.companion.type] ? MOUNTS[q.companion.type].label : 'ton compagnon');

    /* ================= ciel et heure ================= */
    function applySky() {
      const s = life.skyAt(new Date());
      const set = (k, v) => screen.style.setProperty(k, v);
      set('--vl-sky-top', s.sky.top); set('--vl-sky-bot', s.sky.bot);
      set('--vl-hill-far', s.land.hillFar); set('--vl-hill-near', s.land.hillNear);
      set('--vl-cloud', s.land.cloud); set('--vl-trunk', s.land.trunk); set('--vl-leaf', s.land.leaf);
      set('--vl-night', String(Math.round(s.night * 100) / 100));
      /* le voile du soir sur les milieux : orangé à l'aube et au crépuscule, bleu la nuit */
      set('--vl-veil', life.mixHex('#e8894a', '#1b2358', s.night)); set('--vl-veil-a', (Math.max(s.glow * 0.2, s.night * 0.56)).toFixed(2));
      screen.setAttribute('data-phase', s.phase);
      const hz = parseFloat(screen.style.getPropertyValue('--vl-hz')) || 120;
      /* soleil / lune : de gauche à droite, haut dans le ciel à midi, bas près des collines au lever et au coucher */
      const place = (el, o, on) => {
        el.hidden = !on;
        if (!on) return;
        const r = Math.max(0, Math.min(1, (o.y - 30) / 102));
        el.style.left = (o.x / 400 * 100).toFixed(1) + '%';
        el.style.top = Math.round(8 + r * Math.max(0, hz - 80)) + 'px';
      };
      place(sky.querySelector('.vl-sun'), s.sun, s.sun.on && s.night < 0.7);
      place(sky.querySelector('.vl-moon'), s.moon, s.moon.on && s.night >= 0.3);
    }

    /* ================= plateau : échelle, plan, bâtiments ================= */
    const idsNow = () => vp.stationOrder(vp.visibleBuildings({ homework: hasHomework(profile()), kids: store.listProfiles().length }));
    function fit() {
      if (my.care) return;
      const w = stage.clientWidth, hgt = stage.clientHeight;
      if (!w || !hgt) return;
      const kind = vp.kindFor(w, hgt);
      const ids = idsNow();
      const P = vp.planFor(kind, ids.length);
      /* portrait : à la largeur de l'écran, le plateau défile en hauteur ; paysage : à la hauteur, il défile en largeur */
      const sc = Math.min(SCALE_MAX, kind === 'portrait' ? w / P.VW : hgt / P.VH);
      board.style.width = Math.round(P.VW * sc) + 'px';
      board.style.height = Math.round(P.VH * sc) + 'px';
      for (const el of [board, land]) el.style.setProperty('--u', sc.toFixed(4));
      stage.classList.toggle('is-wide', kind === 'paysage');
      screen.style.setProperty('--vl-vw', w + 'px');
      my.u = sc;
      screen.style.setProperty('--vl-hz', Math.round(board.offsetTop + vp.HORIZON[kind] * sc) + 'px');
      Object.assign(land.style, { left: board.offsetLeft + 'px', top: board.offsetTop + 'px', width: board.offsetWidth + 'px', height: board.offsetHeight + 'px' });
      const key = kind + '|' + ids.join(',');
      const fresh = key !== my.key;
      if (fresh) { my.key = key; my.kind = kind; rebuild(kind, ids); }
      applySky();
      if (fresh) scrollToActive();
      wake();
    }
    const unit = (x, y) => ({ left: (x / my.L.VW * 100).toFixed(3) + '%', top: (y / my.L.VH * 100).toFixed(3) + '%' });
    /* le plateau défile : à l'ouverture (ou si le plan change), l'animal actif est dans la fenêtre */
    function scrollToActive() {
      const a = [...my.pets.values()].find(o => o.active);
      if (!a || !my.L) return;
      try {
        stage.scrollTo({
          left: my.kind === 'paysage' ? Math.max(0, a.x * my.u + board.offsetLeft - stage.clientWidth / 2) : 0,
          top: my.kind === 'portrait' ? Math.max(0, a.y * my.u + board.offsetTop - stage.clientHeight * 0.55) : 0, behavior: 'instant'
        });
      } catch (_) {}
    }

    /* ----- ce que montre l'écran, le long du chemin (unités du plan) ----- */
    const along = o => (my.kind === 'paysage' ? o.x : o.y);
    function view() {
      const wide = my.kind === 'paysage', a = (wide ? stage.scrollLeft - board.offsetLeft : stage.scrollTop - board.offsetTop) / my.u;
      return [a, a + (wide ? stage.clientWidth : stage.clientHeight) / my.u];
    }
    /* seuls les milieux et les bâtiments à l'écran bougent (batterie) */
    function wake() {
      if (!my.L) return;
      const [a, b] = view();
      for (const el of land.querySelectorAll('.vl-z')) { const z = my.L.zones.find(o => o.id === el.dataset.z); el.classList.toggle('is-on', z.b > a - 60 && z.a < b + 60); }
      for (const el of bldBox.children) { const v = along(my.L.stations.find(o => o.id === el.dataset.s)); el.classList.toggle('is-on', v > a - 120 && v < b + 170); }
    }
    /* « Je te suis partout ! » : l'enfant s'est arrêté ailleurs, l'actif le rejoint (il entre par le bord de l'écran) */
    function followView() {
      const a = [...my.pets.values()].find(o => o.active);
      if (!a || !my.L || a.frozen || my.busy || my.care || my.bed || sheetOpen()) return;
      const [lo, hi] = view(), inView = o => along(o) > lo + 40 && along(o) < hi;
      if (inView(whereIs(a)) && inView(a)) return;            /* il est là, et il y reste */
      const seen = my.L.spots.filter(o => along(o) > lo + 110 && along(o) < hi - 40), road = seen.filter(o => o.ground === 'path');
      const pick = spots => vp.pickSpot({ type: a.type, from: { x: 0, y: 0 }, spots, taken: [...my.pets.values()].filter(o => o !== a), rng, lo: 0, far: Infinity, active: true });
      const to = pick(road) || pick(seen);
      if (!to) return;                                        /* un nageur reste dans son eau */
      stop(a);
      const before = along(a) < lo, far = along(a) < lo - 60 || along(a) > hi + 120;
      const edge = before ? lo - 20 : hi + 100;
      if (inWater(a.type)) {
        if (far) put(a, my.kind === 'paysage' ? edge : to.x, my.kind === 'paysage' ? to.y : edge);
        void a.el.offsetWidth;                                /* posé au bord avant de repartir */
        moveTo(a, to, 2600);
      } else walkPath(a, vp.roadBetween(my.L, far ? (before ? { min: edge } : { max: edge }) : a, to));
    }
    /* il suit le chemin case après case, comme un pion sur un plateau de jeu */
    function walkPath(a, pts) {
      const end = pts[pts.length - 1];
      clearTimeout(a.t);
      halt(a);
      put(a, end.x, end.y, end.zone);
      if (noMove() || typeof a.el.animate !== 'function') { schedule(a, vp.idleMs(rng)); return; }
      let len = 0;
      const at = pts.map((p, i) => (len += i ? Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0));
      const ms = Math.max(900, Math.min(4200, len / 130 * 1000));
      a.run = a.el.animate(pts.map((p, i) => ({ transform: where(p.x, p.y), offset: len ? at[i] / len : 1 })), { duration: ms });
      a.el.classList.add('is-walking');
      a.walking = true;
      const run = a.run;
      let left = null;
      pts.forEach((p, i) => {                                 /* il regarde où il va */
        const l = i + 1 < pts.length ? pts[i + 1].x < p.x : left;
        if (l !== left) later(() => { if (a.run === run) a.pic.classList.toggle('is-left', l); }, at[i] / (len || 1) * ms);
        left = l;
      });
      a.t = later(() => { halt(a); schedule(a, vp.idleMs(rng)); }, ms);
    }
    let wakeQ = 0, followT = 0;
    stage.addEventListener('scroll', () => {
      if (!wakeQ) wakeQ = requestAnimationFrame(() => { wakeQ = 0; if (st === my) wake(); });
      clearTimeout(followT); followT = later(followView, 700);
    }, { passive: true });

    /* ----- ce que montre chaque étape : bâtiment fixe, bâtiment construit, terrain libre ou fermé ----- */
    function stationInfo(s) {
      const q = profile();
      if (isPlotId(s.id)) {
        const ps = vcore.plotStates(q).find(x => x.id === s.id);
        if (!ps.building) {
          const pi = vp.plotInfo(ps);
          return { kind: pi.locked ? 'locked' : 'open', b: pi.locked ? 'locked' : 'plot', art: pi.locked ? 'locked' : 'open', level: 1,
            em: pi.locked ? '🔒' : '🚧', label: pi.label, aria: pi.aria, closed: false };
        }
        return builtInfo(ps.building, 'built', q);
      }
      return builtInfo(s.id, 'fixed', q);
    }
    function builtInfo(b, kind, q) {
      const lv = levelOf(q, b);
      const info = vp.buildingInfo(b, { name: nameOf(q), rest: my.rest, level: lv });
      const up = vcore.upgradeOffer(q, b);
      let aria = info.aria;
      if (my.up) aria = frTypo((b === 'maison' ? 'La maison' : BUILDINGS[b].name) + ' : ' + (up.why === 'max' ? 'niveau maximum' : 'améliorer, ' + up.price + ' pommes'));
      return { kind, b, art: b, level: lv, em: BUILDINGS[b].em, label: info.label, aria, closed: info.closed && !my.up,
        up: up.why === 'max' ? '⭐' : '⬆️' + NBSP + up.price + NBSP + '🍎' };
    }
    const sigOf = i => [i.kind, i.b, i.level, i.label, i.aria, i.closed, i.up || ''].join('|');

    function buildingEl(s) {
      const i = stationInfo(s);
      const r = vp.rectOf(s);
      const b = h('button', { type: 'button', class: 'vl-b is-' + i.kind, 'data-b': i.b, 'data-s': s.id, 'aria-label': i.aria },
        h('span', { class: 'vl-b-art', html: buildingSVG(i.art, i.level), 'aria-hidden': 'true' }),
        h('span', { class: 'vl-sign', 'aria-hidden': 'true' }, h('span', { class: 'vl-sign-t' }, i.em + NBSP + i.label), h('span', { class: 'vl-sign-sub' }, i.closed ? vp.REST_SIGN : ''),
          i.level >= 2 ? h('span', { class: 'vl-lv' }, '⭐'.repeat(i.level)) : null),
        i.up ? h('span', { class: 'vl-uptag', 'aria-hidden': 'true' }, i.up) : null);
      Object.assign(b.style, unit(r.x0, r.y0), { width: (vp.BW / my.L.VW * 100).toFixed(3) + '%', height: (vp.BH / my.L.VH * 100).toFixed(3) + '%', zIndex: String(Math.round(s.y)) });
      b.classList.toggle('is-closed', i.closed);
      b.dataset.sig = sigOf(i);
      b.addEventListener('click', () => onStation(s.id, b));
      return b;
    }
    /* met à jour ce qui a changé (construction, niveau, repos, mode améliorer) : seuls les boutons concernés sont refaits */
    function refreshBuildings(popId) {
      if (!my.L) return;
      for (const s of my.L.stations) {
        const old = bldBox.querySelector('[data-s="' + s.id + '"]');
        if (old && old.dataset.sig === sigOf(stationInfo(s)) && s.id !== popId) continue;
        const had = old && old.contains(document.activeElement);
        const nb = buildingEl(s);
        if (old) { nb.classList.toggle('is-on', old.classList.contains('is-on')); old.replaceWith(nb); } else bldBox.appendChild(nb);
        if (had || s.id === popId) { try { nb.focus({ preventScroll: true }); } catch (_) {} }
        if (s.id === popId && !noMove()) { try { motion.pop(nb, { scale: 1.18, dur: 560 }); motion.sparkle(nb, { count: 12 }); } catch (_) {} }
      }
    }
    function rebuild(kind, ids) {
      const L = my.L = vp.layoutFor(kind, ids);
      land.innerHTML = landHTML(L);
      clear(bldBox);
      for (const s of L.stations) bldBox.appendChild(buildingEl(s));
      syncPets(true);
    }

    /* ================= les animaux ================= */
    const rng = Math.random;
    function drawPet(a) {
      const q = profile(); if (!q) return;
      const html = avatarSVG(a.type, wornOf(q.companion, a.type), 100, '', { stage: stageOf(q) });
      setAvatar(a.pic, html, { live: false });
      const svg = a.pic.querySelector('svg.c-rig');
      a.life = null;
      if (svg) {
        try {
          a.life = life.bringToLife(svg, { species: a.type, stage: stageOf(q), interactive: false, greet: false, light: !a.active && my.pets.size > 8, sleep: my.bed ? true : null });
        } catch (_) { a.life = null; }
      }
      a.drawnActive = a.active;
      a.drawnLook = wornOf(q.companion, a.type).join(',');
    }
    /* le nom que l'enfant lui a donné ('' : il porte encore celui de son espèce) */
    const ownName = (type, q = profile()) => { const n = petNameOf(q && q.companion, type); return n === MOUNTS[type].label ? '' : n; };
    const petLabel = (a, q) => (a.active ? '⭐' + NBSP : '') + petNameOf(q.companion, a.type);
    function petAria(a, q) {
      const m = MOUNTS[a.type], own = ownName(a.type, q);
      return a.active ? frTypo(nameOf(q) + ', ' + m.noun + ' qui te suit partout. Touche pour dire bonjour.')
        : frTypo((own ? own + ', ' + m.noun : m.label) + ' : touche pour dire bonjour, puis choisis ' + (m.g === 'f' ? 'si elle' : 's’il') + ' te suit.');
    }
    const where = (x, y) => `translate(calc(var(--u) * ${x.toFixed(1)}px), calc(var(--u) * ${y.toFixed(1)}px)) translate(-50%, -100%)`;
    const put = (a, x, y, zone) => {
      a.x = x; a.y = y;
      if (zone) a.zone = zone;                              /* le milieu où il se trouve (il peut être en visite) */
      /* l'animal actif passe devant les autres : son étiquette « ⭐ Noisette » n'est jamais cachée */
      Object.assign(a.el.style, { transform: where(x, y), zIndex: String(Math.round(y) + (a.active ? 5000 : 0)) });
    };
    function makePet(type, pos) {
      const pic = h('span', { class: 'vl-pet-pic', 'aria-hidden': 'true' });
      const inner = h('span', { class: 'vl-pet-in' }, pic);
      const nameEl = h('span', { class: 'vl-pet-name', 'aria-hidden': 'true' });
      const el = h('button', { type: 'button', class: 'vl-pet' + (inWater(type) ? ' is-swim' : ''), 'data-t': type }, inner, nameEl);
      const a = { type, el, pic, inner, nameEl, x: pos.x, y: pos.y, active: false, life: null, t: 0, walking: false, frozen: false, drawnActive: null };
      el.addEventListener('click', ev => tapPet(a, ev));
      my.pets.set(type, a);
      petBox.appendChild(el);
      return a;
    }
    /* (re)pose les animaux : avec place = true, chacun à un nouvel endroit (plan changé) ; sinon seuls les nouveaux arrivent */
    function syncPets(place) {
      const q = profile(); if (!q || !my.L) return;
      const types = vp.villageTypes(q, dayStr());
      for (const [t, a] of [...my.pets]) {
        if (!types.includes(t)) { clearTimeout(a.t); try { if (a.life) a.life.destroy(); } catch (_) {} a.el.remove(); my.pets.delete(t); }
      }
      const fresh = types.filter(t => !my.pets.has(t));
      const spawn = place ? types : fresh;
      if (place) for (const a of my.pets.values()) { clearTimeout(a.t); halt(a); }
      const taken = place ? [] : [...my.pets.values()];
      const spots = my.L.spots.filter(s => !taken.some(a => Math.hypot(a.x - s.x, a.y - s.y) < 40));
      /* l'actif suit l'enfant : il l'attend près de l'entrée ; les autres sont chez eux */
      const near = my.kind === 'paysage' ? s => s.x <= 460 : s => s.y <= 480;
      const pos = vp.placeAnimals(spawn, spots, rng, { near, active: q.companion.type });
      spawn.forEach((t, i) => {
        const a = my.pets.get(t) || makePet(t, pos[i]);
        a.el.style.transition = 'none';
        put(a, pos[i].x, pos[i].y, pos[i].zone);
        if (!place && my.ready) arrive(a);
      });
      for (const t of types) {
        const a = my.pets.get(t);
        const was = a.active;
        a.active = t === q.companion.type;
        a.el.classList.toggle('is-active', a.active);
        if (was !== a.active) put(a, a.x, a.y);
        if (was && !a.active && !place) later(() => goHome(a), 1600);
        a.nameEl.textContent = petLabel(a, q);
        a.el.setAttribute('aria-label', petAria(a, q));
        if (a.drawnActive !== a.active || !a.life || a.drawnLook !== wornOf(q.companion, t).join(',')) drawPet(a);
      }
      if (my.night) gatherNight(true);
      walkAll();
    }
    function arrive(a) {
      try { motion.sparkle(a.el, { count: 8 }); motion.pop(a.inner, { scale: 1.2, dur: 480 }); } catch (_) {}
    }

    /* ----- marche : une pause, puis un trajet tranquille vers un endroit libre ----- */
    /* arrivé : plus de transition (sinon l'animal glisserait quand l'écran change de taille) */
    const halt = a => { a.walking = false; if (a.run) { a.run.cancel(); a.run = null; } a.el.style.transition = 'none'; a.el.classList.remove('is-walking'); };
    function schedule(a, ms) { clearTimeout(a.t); a.t = later(() => step(a), ms); }
    function step(a) {
      if (my.care || a.frozen || !my.L || sheetOpen()) { schedule(a, 1500); return; }
      const asleep = my.bed || (a.life && a.life.state && a.life.state.sleeping);
      if (noMove() || asleep || document.visibilityState === 'hidden') { schedule(a, 5000); return; }
      const taken = [...my.pets.values()].filter(o => o !== a);
      const to = vp.pickSpot({ type: a.type, from: a, spots: my.L.spots, taken, rng, active: a.active });
      if (!to) { schedule(a, vp.idleMs(rng)); return; }
      const ms = vp.walkMs(a, to);
      a.pic.classList.toggle('is-left', to.x < a.x - 4);
      a.el.style.transition = 'transform ' + ms + 'ms linear';
      a.el.classList.add('is-walking');
      a.walking = true;
      put(a, to.x, to.y, to.zone);
      a.t = later(() => { halt(a); schedule(a, vp.idleMs(rng)); }, ms);
    }
    /* il rentre dans son milieu (après un soin, ou quand un autre animal prend sa place auprès de l'enfant) */
    function goHome(a) {
      if (!my.L || my.bed || a.active || a.zone === zoneOf(a.type) || my.pets.get(a.type) !== a) return;
      if (a.frozen) { later(() => goHome(a), 1600); return; }  /* une bulle ouverte, un soin : après */
      stop(a);
      const taken = [...my.pets.values()].filter(o => o !== a);
      const [to] = vp.placeAnimals([a.type], my.L.spots, rng, { taken, active: null });
      moveTo(a, to, 7000);
    }
    function walkAll() {
      let i = 0;
      for (const a of my.pets.values()) { if (!a.walking && !a.frozen) schedule(a, 900 + (i++) * 650 + Math.round(rng() * 900)); }
    }
    /* arrête net un animal à l'endroit où il est (bulle ouverte, soins) */
    /* où il est vraiment : en marche, a.x et a.y disent déjà où il va */
    function whereIs(a) {
      const b = board.getBoundingClientRect();
      if (!a.walking || !b.width) return a;
      const r = a.el.getBoundingClientRect(), p = { x: (r.left + r.width / 2 - b.left) / b.width * my.L.VW, y: (r.bottom - b.top) / b.height * my.L.VH };
      return { ...p, zone: (my.L.zones.find(z => along(p) < z.b) || my.L.zones[my.L.zones.length - 1]).id };
    }
    /* il s'arrête là où il est ; freeze : et il y reste (une bulle, un soin) */
    function stop(a) { const p = whereIs(a); clearTimeout(a.t); put(a, p.x, p.y, p.zone); halt(a); }
    const freeze = a => { stop(a); a.frozen = true; };

    /* ----- toucher un animal : il réagit, une bulle courte, « ⭐ Il me suit » ----- */
    function tapPet(a, ev) {
      if (my.care || sheetOpen()) return;
      const q = profile(); if (!q) return;
      const kbd = !!ev && ev.detail === 0;
      closeBubble();
      freeze(a);
      audio.cry(CRIES[a.type]);
      try { motion.pop(a.inner, { scale: 1.14, dur: 380 }); } catch (_) {}
      try { if (a.life) a.life.react('tap'); } catch (_) {}
      const b = vp.bubbleFor({ type: a.type, active: a.active, count: my.pets.size, asleep: my.bed, name: ownName(a.type, q) });
      showBubble(a, b, kbd);
      if (b.hint === 'boutique') {
        const shop = bldBox.querySelector('[data-b="boutique"]');
        if (shop) { shop.classList.add('is-hint'); later(() => shop.classList.remove('is-hint'), 4200); }
      }
      try { if (readAloud(q)) voiceSpeak(b.text); } catch (_) {}
    }
    function showBubble(a, b, focusBtn) {
      const txt = h('p', { class: 'vl-bubble-t' }, b.text);
      const el = h('div', { class: 'vl-bubble', role: 'status' }, txt);
      let btn = null;
      if (b.follow) {
        btn = h('button', { type: 'button', class: 'vl-follow' }, vp.followLabel(a.type));
        btn.addEventListener('click', () => follow(a, el, txt, btn));
        el.appendChild(btn);
      }
      const small = (label, aria, open) => {
        const s = h('button', { type: 'button', class: 'vl-dress-btn', 'aria-label': aria }, label);
        s.addEventListener('click', () => { audio.tap(); closeBubble(); my.returnTo = a.el; try { a.el.focus({ preventScroll: true }); } catch (_) {} my.sheet = open(ctx, a.type, ownName(a.type)) || null; });
        return s;
      };
      const who = ownName(a.type) || MOUNTS[a.type].noun;
      el.appendChild(h('div', { class: 'vl-bubble-row' }, small('🎀 Habiller', 'Habiller ' + who, openDressSheet), small('✏️ Son nom', 'Changer son nom : ' + who, openNameSheet)));
      board.appendChild(el);
      my.bubble = { a, el };
      placeBubble(a, el);
      if (btn && focusBtn) { try { btn.focus(); } catch (_) {} }
      my.bubbleTimer = later(() => closeBubble(), 9000);
    }
    function placeBubble(a, el) {
      const u = my.u || 1, L = my.L;
      const w = (vp.ANIMAL_W[a.active ? 'active' : 'other']);
      const halfW = Math.min(136, board.clientWidth * 0.38) / u;      /* la moitié de sa largeur (max-width de .vl-bubble) */
      const x = Math.max(halfW + 4, Math.min(L.VW - halfW - 4, a.x));
      const above = a.y - w * 0.84 - 10 > 78;
      el.classList.toggle('is-below', !above);
      Object.assign(el.style, unit(x, above ? a.y - w * 0.84 - 8 : a.y + 26));
      el.style.setProperty('--tail', ((a.x - x) * u).toFixed(0) + 'px');
    }
    function follow(a, el, txt, btn) {
      const q = profile(); if (!q || !q.companion.owned.includes(a.type)) return;
      store.mutateProfile(pp => { if (pp.companion.owned.includes(a.type)) switchActive(pp.companion, a.type); });
      audio.success(2);
      try { motion.sparkle(a.el, { count: 9 }); } catch (_) {}
      txt.textContent = frTypo('Youpi ! Je te suis partout ⭐');
      btn.remove();
      try { const t = frTypo('Youpi ! Je te suis partout'); if (readAloud(profile())) voiceSpeak(t); } catch (_) {}
      clearTimeout(my.bubbleTimer);
      my.bubbleTimer = later(() => closeBubble(), 2200);
    }
    function closeBubble() {
      clearTimeout(my.bubbleTimer);
      const b = my.bubble;
      if (!b) return;
      my.bubble = null;
      const hadFocus = b.el.contains(document.activeElement);
      b.el.remove();
      if (hadFocus) { try { b.a.el.focus(); } catch (_) {} }
      b.a.frozen = false;
      if (my.bed) { try { b.a.life.sleep(true); } catch (_) {} }      /* réveillé par l'enfant, il se rendort */
      schedule(b.a, 1800);
      later(() => goHome(b.a), 1700);                         /* touché en chemin, il reprend sa route */
    }
    const onBoardDown = ev => { if (my.bubble && !my.bubble.el.contains(ev.target) && !my.bubble.a.el.contains(ev.target)) closeBubble(); };
    const onKey = ev => { if (ev.key === 'Escape' && my.bubble) { ev.preventDefault(); closeBubble(); } };
    board.addEventListener('pointerdown', onBoardDown);
    document.addEventListener('keydown', onKey);
    my.unsubs.push(() => document.removeEventListener('keydown', onKey));

    /* ================= bâtiments ================= */
    /* ce que dit le compagnon (en bas de l'écran : visible où que le plateau ait défilé), écrit et dit */
    function sayOut(text, ms = 4600) {
      const t = frTypo(text);
      const a = [...my.pets.values()].find(o => o.active);
      sayBox.textContent = (a ? MOUNTS[a.type].em + NBSP : '') + t;
      sayBox.hidden = false;
      sayBox.classList.remove('is-in'); void sayBox.offsetWidth; sayBox.classList.add('is-in');
      clearTimeout(my.sayT);
      my.sayT = later(() => { sayBox.hidden = true; }, ms);
      try { if (readAloud(profile())) voiceSpeak(t); } catch (_) {}
    }
    const speakOnly = t => { try { if (readAloud(profile())) voiceSpeak(t); } catch (_) {} };

    function onStation(sid, el) {
      if (my.care || sheetOpen() || my.busy) return;
      closeBubble();
      const q = profile(); if (!q) return;
      const info = stationInfo({ id: sid });
      my.returnTo = el;
      if (info.kind === 'locked') { audio.tap(); sayOut(vp.LOCKED_TEXT); return; }
      if (info.kind === 'open') { audio.tap(); my.sheet = openBuildSheet(ctx, sid) || null; return; }
      const id = info.b;
      if (my.up) { audio.tap(); my.sheet = openUpgradeSheet(ctx, id) || null; return; }
      if (info.kind === 'built') { audio.tap(); my.sheet = openBuildingSheet(ctx, id, { onUpgrade: id2 => { my.sheet = openUpgradeSheet(ctx, id2) || null; } }) || null; return; }
      if (id === 'jeux' && my.rest) { restNotice(q, { el, kind: 'why' }); return; }      /* fermé : « À demain ! » */
      audio.tap();
      if (id === 'jeux') {
        /* v2.9 : les mini-jeux des animaux sont dans la feuille (balade.js openFreeGames) */
        my.sheet = openFreeGames({ title: frTypo('Choisis ton jeu'), from: '#/village', tab: 'jeux' }) || null;
      }
      else if (id === 'ecole') {
        const only = ['dictee', 'course'].filter(g => homeworkOpen(q, g));
        my.sheet = openFreeGames({ title: frTypo('Mes devoirs 📝'), from: '#/village', only }) || null;
      } else if (id === 'maison') openCare('');
      else if (id === 'boutique') openCare('shop');
      else if (id === 'balade') router.go('balade');
      else if (id === 'place') router.go('famille');
    }

    /* ----- les actions des feuilles (la logique est dans js/core : ici, le profil, la fête et les animaux) ----- */
    const ctx = {
      profile, petName: () => nameOf(profile()), say: t => sayOut(t, 5200), speak: speakOnly, motionOff: noMove,
      build(plotId, id) {
        let ok = false;
        store.mutateProfile(pp => { ok = vcore.build(pp, plotId, id).ok; });
        if (!ok) return false;
        try { audio.fanfare(); } catch (_) {}
        if (!noMove()) { try { motion.confetti({ count: 30 }); } catch (_) {} }
        later(() => { refreshBuildings(plotId); sayOut('Bravo ! ' + BUILDINGS[id].built + ' 🎉'); }, 380);
        return true;
      },
      upgrade(id) {
        let o = null;
        store.mutateProfile(pp => { o = vcore.upgrade(pp, id); });
        if (!o || !o.ok) return false;
        try { audio.success(3); } catch (_) {}
        const sid = stationOf(id);
        later(() => { refreshBuildings(sid); sayOut('Niveau ' + o.next + ' ! Quelle belle amélioration ✨'); }, 300);
        return true;
      },
      avatar: type => { const q = profile(); return avatarSVG(type, wornOf(q.companion, type), 170, '', { stage: stageOf(q) }); },
      wear(type, id) {
        let r = null;
        store.mutateProfile(pp => { r = wearOn(pp.companion, type, id); });
        return r;
      },
      rename(type, value) {
        let n = null;
        store.mutateProfile(pp => { n = renamePet(pp.companion, type, value); });
        if (!n) return;
        const a = my.pets.get(type);
        try { audio.success(2); audio.cry(CRIES[type]); } catch (_) {}
        if (a) { try { motion.sparkle(a.el, { count: 9 }); if (a.life) a.life.react('tap'); } catch (_) {} }
        sayOut(a && a.active ? 'Je m’appelle ' + n + ' !' : 'Bonjour ' + n + ' !');
      },
      openShop() { openCare('shop'); },
      care(kind) {
        let ok = false;
        store.mutateProfile(pp => { ok = doCare(pp, kind, dayStr()).ok; });
        if (!ok) return false;
        try { audio.beep(880, 0.08, 0.08); } catch (_) {}
        const B = BUILDINGS[KIND_BUILDING[kind]];
        performAt(plotOfBuilding(profile(), KIND_BUILDING[kind]), kind, { text: B.done });
        return true;
      },
      feed(foodId) {
        let ok = false;
        store.mutateProfile(pp => { ok = feed(pp, foodId).ok; });
        if (!ok) return false;
        try { audio.beep(660, 0.08, 0.1); } catch (_) {}
        const f = FOOD_BY_ID[foodId];
        performAt(plotOfBuilding(profile(), 'cantine'), 'feed', { text: foodLine(f), food: f.e });
        return true;
      }
    };
    /* l'étape (terrain ou bâtiment fixe) où se trouve ce bâtiment */
    const stationOf = id => (BUILDINGS[id] && BUILDINGS[id].fixed ? id : plotOfBuilding(profile(), id));

    /* ----- les animaux viennent devant le bâtiment, une courte animation, puis ils repartent ----- */
    function moveTo(a, to, max = 1700) {
      clearTimeout(a.t);
      a.pic.classList.toggle('is-left', to.x < a.x - 4);
      if (noMove() || (to.x === a.x && to.y === a.y)) { a.el.style.transition = 'none'; put(a, to.x, to.y, to.zone); a.walking = false; return; }
      const ms = Math.min(max, vp.walkMs(a, to, 90));
      a.el.style.transition = 'transform ' + ms + 'ms ease-in-out';
      a.el.classList.add('is-walking');
      a.walking = true;
      put(a, to.x, to.y, to.zone);
      a.t = later(() => { halt(a); if (!a.frozen) schedule(a, vp.idleMs(rng)); }, ms);
    }
    const EMO = { brush: ['🫧', '✨', '🫧'], sleep: ['💤', '💤', '🌙'], play: ['🎈', '🎉', '✨'], walk: ['🌳', '🦋', '🌸'], feed: ['🍴', '✨'] };
    /* l'actif d'abord, puis les animaux des environs, du plus près au plus loin (les autres restent chez eux) */
    const around = s => { const d = a => (a.active ? -1 : Math.hypot(a.x - s.x, a.y - s.y)); return [...my.pets.values()].filter(a => d(a) < 520).sort((x, y) => d(x) - d(y)); };
    function performAt(sid, kind, { text = '', food = null } = {}) {
      const s = my.L && my.L.stations.find(x => x.id === sid);
      if (!s) { if (text) sayOut(text); return; }
      my.busy = true;
      closeBubble();
      const pets = around(s);
      const pos = vp.gatherSpots(pets, { x: s.x, y: s.y + 114 }, my.L.spots);
      const moved = [];
      /* la nuit, au repos : réveillés pour le soin, ils retournent ensuite dormir où ils étaient */
      const doze = (a, v) => { try { if (a.life) a.life.sleep(v); } catch (_) {} };
      pets.forEach((a, i) => {
        if (!pos[i]) return;
        freeze(a);
        a.back = { x: a.x, y: a.y, zone: a.zone };
        if (my.bed && kind !== 'sleep') doze(a, false);
        moveTo(a, pos[i]);
        moved.push(a);
      });
      const wait = noMove() ? 0 : 1500;
      later(() => {
        const el = bldBox.querySelector('[data-s="' + sid + '"]');
        if (el && !noMove()) {
          const r = el.getBoundingClientRect();
          try { motion.burst(r.left + r.width / 2, r.top + r.height * 0.45, { emojis: food ? [food, ...EMO.feed] : EMO[kind], count: 14, spread: 110 }); } catch (_) {}
        }
        for (const a of moved) {
          try {
            if (kind === 'sleep') { if (a.life) a.life.sleep(true); }
            else if (a.life) a.life.react(kind === 'brush' ? 'brush' : kind === 'feed' && a.active ? 'eat' : 'tap', kind === 'feed' ? { food, flightMs: 0 } : undefined);
          } catch (_) {}
          if (!noMove()) { try { motion.pop(a.inner, { scale: 1.12, dur: 420 }); } catch (_) {} }
        }
        if (text) sayOut(text);
      }, wait);
      later(() => {
        my.busy = false;
        moved.forEach((a, i) => {
          a.frozen = false;
          if (my.bed) { moveTo(a, a.back); later(() => { if (my.bed) doze(a, true); }, 1800); return; }
          if (kind === 'sleep') doze(a, null);
          schedule(a, 1200 + i * 500);
          goHome(a);
        });
        refreshBuildings();
      }, wait + (kind === 'sleep' ? 3200 : 2600));
    }

    /* ----- la nuit (22 h – 7 h) : avec une cabane-dodo, tout le monde y dort ----- */
    function gatherNight(instant) {
      const sid = plotOfBuilding(profile(), 'cabane');
      const s = my.L && my.L.stations.find(x => x.id === sid);
      if (!s || my.busy) return;                             /* un soin est en cours : après, chacun retourne à sa place */
      const pets = around(s);                                /* les autres dorment chez eux */
      const pos = vp.gatherSpots(pets, { x: s.x, y: s.y + 114 }, my.L.spots);
      pets.forEach((a, i) => {
        if (!pos[i]) return;
        stop(a);
        if (instant || noMove()) { a.el.style.transition = 'none'; a.walking = false; put(a, pos[i].x, pos[i].y, pos[i].zone); }
        else moveTo(a, pos[i]);
      });
    }
    /* au repos et la nuit, tout le monde dort, chacun chez soi */
    function bedtime() {
      const bed = my.rest || life.isNight(new Date());
      if (bed === my.bed) return;
      my.bed = bed;
      for (const a of my.pets.values()) { try { if (a.life) a.life.sleep(bed ? true : null); } catch (_) {} }
    }
    function applyNight() {
      const night = life.isNight(new Date()) && !!plotOfBuilding(profile(), 'cabane');
      if (night === my.night) return;
      my.night = night;
      if (night) { gatherNight(!my.ready); if (!my.ready) scrollToActive(); }
      else for (const a of my.pets.values()) { schedule(a, 1200); goHome(a); }
    }

    /* ----- la maison et la boutique : la scène de soins de l'accueil (companion.js), dans cet écran ----- */
    function openCare(panel) {
      my.care = panel || 'maison';
      for (const a of my.pets.values()) { clearTimeout(a.t); }
      screen.classList.add('is-care');
      stage.hidden = true;
      careBox.hidden = false;
      const q = profile();
      title.textContent = panel === 'shop' ? 'La boutique' : frTypo('La maison de ' + nameOf(q));
      back.setAttribute('aria-label', 'Retour au village');
      const n = h('b', { class: 'hm-coin-n', 'aria-hidden': 'true' }, '0');
      const sr = h('span', { class: 'sr-only' });
      const hud = h('div', { class: 'cc-hud hm-purse', role: 'group', 'aria-label': 'Ton trésor' },
        h('span', { class: 'hm-coin is-apples' }, h('span', { class: 'hm-coin-ico', 'aria-hidden': 'true' }, '🍎'), n, sr));
      const setApples = () => {
        const v = (profile() && profile().wallet.apples) || 0;
        n.textContent = String(v); sr.textContent = v + ' pomme' + (v > 1 ? 's' : '');
        try { careBox.style.setProperty('--hud-w', hud.offsetWidth + 'px'); } catch (_) {}
      };
      my.card = renderCompanionCard(careBox, { hero: true, hud,
        onPlay: el => {
          if (my.rest) { restNotice(profile(), { el, kind: 'why' }); return; }
          audio.tap(); openFreeGames({ from: '#/village', tab: 'jeux' });
        } });
      setApples();
      my.careUnsub = store.subscribe(() => { if (my.care) setApples(); });
      if (panel) my.card.openPanel(panel);
      try { window.scrollTo(0, 0); } catch (_) {}
    }
    function closeCare() {
      if (!my.care) return;
      my.care = '';
      try { if (my.careUnsub) my.careUnsub(); } catch (_) {}
      try { if (my.card) my.card.destroy(); } catch (_) {}
      my.card = null;
      clear(careBox);
      careBox.hidden = true;
      stage.hidden = false;
      screen.classList.remove('is-care');
      title.textContent = 'Mon village';
      back.setAttribute('aria-label', 'Retour à l’accueil');
      my.key = '';                                        /* le plan est recalculé (taille et bâtiments) */
      fit();
      syncPets(false);
      applyRest();
      try { window.scrollTo(0, 0); } catch (_) {}
      if (my.returnTo && my.returnTo.isConnected) { try { my.returnTo.focus(); } catch (_) {} }
      else { const nb = bldBox.querySelector('.vl-b'); if (nb) { try { nb.focus(); } catch (_) {} } }
    }
    back.addEventListener('click', () => { audio.tap(); if (my.care) closeCare(); else leave(); });
    upBtn.addEventListener('click', () => {
      audio.tap();
      closeBubble();
      my.up = !my.up;
      upBtn.setAttribute('aria-pressed', String(my.up));
      upBtn.textContent = my.up ? '✓ Fini' : '⬆️ Améliorer';
      screen.classList.toggle('is-up', my.up);
      refreshBuildings();
      if (my.up) sayOut('Touche un bâtiment pour l’améliorer');
      else sayBox.hidden = true;
    });

    /* ================= temps de jeu du jour : les animaux dorment ================= */
    function applyRest() {
      const q = profile(); if (!q) return;
      const rest = !!playNow(q, dayStr()).over;
      const was = my.rest;
      my.rest = rest;
      screen.classList.toggle('is-rest', rest);
      if (rest) screen.setAttribute('data-rest', restKind()); else screen.removeAttribute('data-rest');
      bedtime();
      if (rest !== was || !my.ready) {
        if (!rest) walkAll();
        else for (const a of my.pets.values()) stop(a);     /* il s'arrête où il est et dort */
      }
      refreshBuildings();
      applyNight();
    }

    /* ================= mises à jour ================= */
    let queued = false;
    my.unsubs.push(store.subscribe(() => {
      if (queued || my !== st) return;
      queued = true;
      Promise.resolve().then(() => {
        queued = false;
        if (my !== st) return;
        const q = profile();
        if (!q) { router.go('profiles', { replace: true }); return; }
        if (!q.classe) { router.go('welcome', { replace: true }); return; }
        if (!my.care) { syncPets(false); applyRest(); fit(); }
      });
    }));
    const minute = setInterval(() => { if (my === st && !my.care) { applySky(); applyRest(); } }, 60000);
    my.unsubs.push(() => clearInterval(minute));
    try {
      my.ro = new ResizeObserver(() => { if (my === st) fit(); });
      my.ro.observe(stage);
    } catch (_) {
      window.addEventListener('resize', fit);
      my.unsubs.push(() => window.removeEventListener('resize', fit));
    }

    /* premier rendu (les animaux naissent déjà endormis, au repos ou la nuit) */
    my.rest = !!playNow(p, dayStr()).over;
    bedtime();
    fit();
    applyRest();
    my.ready = true;
    if (!noMove()) motion.stagger([...bldBox.children], el => motion.enter(el, { from: 'scale', dur: 380 }), 70);
  },

  unmount() { teardown(); }
};
export default VILLAGE;

function teardown() {
  const my = st;
  st = null;
  if (!my) return;
  for (const t of my.timers) clearTimeout(t);
  for (const u of my.unsubs) { try { u(); } catch (_) {} }
  try { if (my.ro) my.ro.disconnect(); } catch (_) {}
  try { if (my.sheet) my.sheet.close('api'); } catch (_) {}
  try { if (my.careUnsub) my.careUnsub(); } catch (_) {}
  try { if (my.card) my.card.destroy(); } catch (_) {}
  for (const a of my.pets.values()) { try { if (a.life) a.life.destroy(); } catch (_) {} }
  try { voiceHush(); } catch (_) {}
}
