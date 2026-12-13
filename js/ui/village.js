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
   Écritures : store.mutateProfile (companion.type) seulement ; le reste passe par les modules existants. */

import { h, clear, dayStr, frTypo, loadCSS } from '../core/util.js';
import * as store from '../core/store.js';
import * as router from '../router.js';
import * as motion from '../core/motion.js';
import * as audio from '../core/audio.js';
import { MOUNTS, inWater } from '../content/companion-data.js';
import { mountReady, renderCompanionCard, avatarSVG, stageOf, setAvatar } from './companion.js';
import * as life from './companion-life.js';
import { openFreeGames } from './balade.js';
import { playNow, restKind, restNotice, hasHomework, homeworkOpen } from './play-limit.js';
import { readAloud, speak as voiceSpeak, hush as voiceHush } from './voice.js';
import * as vp from './village-plan.js';

const NS_INK = '#4a2c1a';
const HZ = { portrait: 76, paysage: 84 };                    /* l'horizon du décor, en unités du plan, sous le haut du plateau */
let st = null;

/* ---------- dessins des bâtiments (108 × 100, mur du bas = y 96 ; couleurs par variables CSS : css/ui/village.css) ---------- */
const ART = {
  jeux: '<path class="b-wall" d="M18,54H90V94Q54,99 18,94Z"/>'
    + '<path class="b-roof" d="M6,58L54,16L102,58Q93,66 84,58Q75,66 66,58Q57,66 48,58Q39,66 30,58Q21,66 12,58Q8,61 6,58Z"/>'
    + '<path class="b-stripe" d="M54,16L34,60L46,60ZM54,16L74,60L62,60Z"/>'
    + '<path class="b-trim" d="M54,16V3L68,8L54,13" stroke-linecap="round"/>',
  maison: '<rect class="b-wall" x="16" y="46" width="76" height="48" rx="5"/>'
    + '<rect class="b-trim" x="74" y="14" width="12" height="26" rx="2"/>'
    + '<path class="b-roof" d="M5,52L54,12L103,52Z" stroke-linejoin="round"/>'
    + '<rect class="b-win" x="26" y="58" width="16" height="16" rx="3"/><rect class="b-win" x="66" y="58" width="16" height="16" rx="3"/>',
  boutique: '<rect class="b-wall" x="14" y="38" width="80" height="56" rx="4"/>'
    + '<path class="b-roof" d="M8,38H100V52Q91,61 82,52Q73,61 64,52Q55,61 46,52Q37,61 28,52Q19,61 10,52Z" stroke-linejoin="round"/>'
    + '<path class="b-stripe" d="M20,38H34V54L27,58L20,54ZM48,38H62V54L55,58L48,54ZM76,38H90V54L83,58L76,54Z"/>'
    + '<rect class="b-win" x="22" y="64" width="26" height="20" rx="3"/><rect class="b-win" x="60" y="64" width="26" height="20" rx="3"/>',
  balade: '<rect class="b-wall" x="26" y="56" width="62" height="38" rx="4"/>'
    + '<path class="b-roof" d="M16,60L57,26L98,60Z" stroke-linejoin="round"/>'
    + '<rect class="b-trim" x="6" y="34" width="7" height="60" rx="2"/>'
    + '<path class="b-stripe" d="M13,38H34L41,45L34,52H13Z"/><rect class="b-win" x="42" y="68" width="18" height="16" rx="3"/>',
  ecole: '<rect class="b-wall" x="8" y="50" width="92" height="44" rx="4"/>'
    + '<rect class="b-trim" x="38" y="22" width="32" height="32" rx="3"/>'
    + '<path class="b-roof" d="M33,26L54,6L75,26Z" stroke-linejoin="round"/>'
    + '<rect class="b-win" x="16" y="62" width="14" height="14" rx="3"/><rect class="b-win" x="78" y="62" width="14" height="14" rx="3"/>'
    + '<circle class="b-win" cx="54" cy="38" r="7"/>',
  place: '<ellipse class="b-wall" cx="54" cy="88" rx="50" ry="9"/>'
    + '<rect class="b-trim" x="16" y="52" width="9" height="36" rx="3"/><rect class="b-trim" x="83" y="52" width="9" height="36" rx="3"/>'
    + '<rect class="b-trim" x="38" y="56" width="9" height="32" rx="3"/><rect class="b-trim" x="61" y="56" width="9" height="32" rx="3"/>'
    + '<path class="b-roof" d="M8,56A46,40 0 0 1 100,56Z" stroke-linejoin="round"/>'
};
const EMOJI = { jeux: '🎪', maison: '🏡', boutique: '🛍️', balade: '🗺️', ecole: '📚', place: '🏆' };
const buildingSVG = id => '<svg class="vl-art" viewBox="0 0 108 100" focusable="false" aria-hidden="true">'
  + '<ellipse class="b-shadow" cx="54" cy="96" rx="52" ry="6"/><g class="b-g" stroke="' + NS_INK + '" stroke-width="2.4" stroke-linejoin="round">' + ART[id] + '</g></svg>';

/* ---------- décor du plateau (SVG, plan en unités) ---------- */
const tree = d => `<g transform="translate(${d.x} ${d.y}) scale(${d.s})"><ellipse class="v-shade" cx="0" cy="2" rx="22" ry="7"/><rect class="v-trunk" x="-4.5" y="-22" width="9" height="24" rx="3" stroke="${NS_INK}" stroke-width="2"/>`
  + `<circle class="v-leaf" cx="0" cy="-36" r="21" stroke="${NS_INK}" stroke-width="2"/><circle class="v-leaf2" cx="-7" cy="-42" r="7"/><circle class="v-fruit" cx="9" cy="-30" r="3"/><circle class="v-fruit" cx="-11" cy="-27" r="3"/></g>`;
const bush = d => `<g transform="translate(${d.x} ${d.y}) scale(${d.s})"><ellipse class="v-shade" cx="0" cy="3" rx="18" ry="5"/><circle class="v-leaf" cx="-9" cy="-4" r="10" stroke="${NS_INK}" stroke-width="1.8"/><circle class="v-leaf" cx="9" cy="-3" r="11" stroke="${NS_INK}" stroke-width="1.8"/><circle class="v-leaf2" cx="0" cy="-10" r="10" stroke="${NS_INK}" stroke-width="1.8"/></g>`;
const flower = d => `<g transform="translate(${d.x} ${d.y})"><path d="M0,0V8" stroke="#4fae5f" stroke-width="2" stroke-linecap="round"/>`
  + [0, 72, 144, 216, 288].map(a => `<circle cx="${(Math.cos(a * Math.PI / 180) * 4).toFixed(1)}" cy="${(Math.sin(a * Math.PI / 180) * 4).toFixed(1)}" r="2.8" class="v-petal"/>`).join('') + '<circle r="2.2" class="v-eye"/></g>';
const DECOR = { tree, bush, flower };

function mapSVG(L) {
  const p = L.pond;
  let s = `<svg class="vl-map" viewBox="0 0 ${L.VW} ${L.VH}" preserveAspectRatio="none" focusable="false" aria-hidden="true">`;
  s += `<g class="v-pond"><ellipse class="v-pond-edge" cx="${p.cx}" cy="${p.cy + 3}" rx="${p.rx + 7}" ry="${p.ry + 6}"/><ellipse class="v-water" cx="${p.cx}" cy="${p.cy}" rx="${p.rx}" ry="${p.ry}" stroke="${NS_INK}" stroke-width="2.2"/>`
    + `<path class="v-water-hi" d="M${p.cx - p.rx * 0.55},${p.cy - p.ry * 0.35}q14,-6 28,0M${p.cx + p.rx * 0.2},${p.cy + p.ry * 0.3}q14,-6 28,0M${p.cx - p.rx * 0.1},${p.cy - p.ry * 0.1}q10,-4 20,0" fill="none" stroke-width="2.4" stroke-linecap="round"/></g>`;
  s += `<path class="v-way-edge" d="${L.path}"/><path class="v-way" d="${L.path}"/>`;
  for (const t of L.tiles) s += `<g transform="translate(${t.x} ${t.y}) scale(1 .7) rotate(${t.rot})"><rect class="v-tile c${t.c}" x="-11" y="-11" width="22" height="22" rx="6"/></g>`;
  for (const d of L.door) s += `<g class="v-stop s-${d.id}" transform="translate(${d.x} ${d.y})"><ellipse class="v-stop-edge" rx="25" ry="14"/><ellipse class="v-stop-top" rx="20" ry="10.5"/><ellipse class="v-stop-hi" cx="-6" cy="-3" rx="8" ry="2.6"/></g>`;
  for (const d of L.decor) s += DECOR[d.t](d);
  return s + '</svg>';
}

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
      rest: false, ready: false, ro: null, returnTo: null
    };
    const later = (fn, ms) => { const t = setTimeout(() => { my.timers.delete(t); if (st === my) fn(); }, ms); my.timers.add(t); return t; };
    const noMove = () => motion.reduced();

    /* ----- barre du haut ----- */
    const back = h('button', { type: 'button', class: 'back', 'aria-label': 'Retour à l’accueil' }, '←');
    const title = h('h1', { class: 'topbar-title' }, 'Mon village');
    const top = h('div', { class: 'topbar vl-top' }, back, title, h('span', { class: 'vl-top-gap', 'aria-hidden': 'true' }));

    /* ----- ciel (selon l'heure), collines ----- */
    const sky = h('div', { class: 'vl-sky', 'aria-hidden': 'true' },
      h('span', { class: 'vl-stars' }), h('span', { class: 'vl-sun' }), h('span', { class: 'vl-moon' }),
      h('span', { class: 'vl-cloud c1', html: CLOUD }), h('span', { class: 'vl-cloud c2', html: CLOUD }),
      h('div', { class: 'vl-hills', html: HILLS }));

    /* ----- plateau ----- */
    const board = h('div', { class: 'vl-board' });
    const mapBox = h('div', { class: 'vl-map-box' });
    const bldBox = h('div', { class: 'vl-blds', role: 'group', 'aria-label': 'Les bâtiments du village' });
    const petBox = h('div', { class: 'vl-pets', role: 'group', 'aria-label': 'Les animaux du village' });
    board.append(mapBox, bldBox, petBox);
    const stage = h('div', { class: 'vl-stage' }, board);
    const careBox = h('div', { class: 'vl-care', hidden: true });
    const screen = h('div', { class: 'screen vl' }, sky, top, stage, careBox);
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
      set('--vl-grass-top', s.land.grassTop); set('--vl-grass-bot', s.land.grassBot);
      set('--vl-hill-far', s.land.hillFar); set('--vl-hill-near', s.land.hillNear);
      set('--vl-water', s.land.water); set('--vl-water-hi', s.land.waterHi); set('--vl-cloud', s.land.cloud);
      set('--vl-wood', s.land.wood); set('--vl-trunk', s.land.trunk); set('--vl-leaf', s.land.leaf); set('--vl-leaf2', s.land.leaf2);
      set('--vl-night', String(Math.round(s.night * 100) / 100));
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
    const idsNow = () => vp.visibleBuildings({ homework: hasHomework(profile()), kids: store.listProfiles().length });
    function fit() {
      if (my.care) return;
      const w = stage.clientWidth, hgt = stage.clientHeight;
      if (!w || !hgt) return;
      const kind = vp.kindFor(w, hgt);
      const P = vp.PLANS[kind];
      const sc = Math.min(w / P.VW, hgt / P.VH);
      board.style.width = Math.round(P.VW * sc) + 'px';
      board.style.height = Math.round(P.VH * sc) + 'px';
      board.style.setProperty('--u', sc.toFixed(4));
      my.u = sc;
      const sr = screen.getBoundingClientRect(), br = board.getBoundingClientRect();
      screen.style.setProperty('--vl-hz', Math.round(br.top - sr.top + HZ[kind] * sc) + 'px');
      const ids = idsNow();
      const key = kind + '|' + ids.join(',');
      if (key !== my.key) { my.key = key; my.kind = kind; rebuild(kind, ids); }
      applySky();
    }
    const unit = (x, y) => ({ left: (x / my.L.VW * 100).toFixed(3) + '%', top: (y / my.L.VH * 100).toFixed(3) + '%' });

    function buildingEl(s) {
      const q = profile();
      const info = vp.buildingInfo(s.id, { name: nameOf(q), rest: my.rest });
      const r = vp.rectOf(s);
      const b = h('button', { type: 'button', class: 'vl-b', 'data-b': s.id, 'aria-label': info.aria },
        h('span', { class: 'vl-b-art', html: buildingSVG(s.id), 'aria-hidden': 'true' }),
        h('span', { class: 'vl-badge', 'aria-hidden': 'true' }, EMOJI[s.id]),
        h('span', { class: 'vl-sign', 'aria-hidden': 'true' }, h('span', { class: 'vl-sign-t' }, info.label), h('span', { class: 'vl-sign-sub' }, info.closed ? vp.REST_SIGN : '')));
      Object.assign(b.style, unit(r.x0, r.y0), { width: (vp.BW / my.L.VW * 100).toFixed(3) + '%', height: (vp.BH / my.L.VH * 100).toFixed(3) + '%', zIndex: String(Math.round(s.y)) });
      b.classList.toggle('is-closed', info.closed);
      b.addEventListener('click', () => onBuilding(s.id, b));
      return b;
    }
    function refreshBuildings() {
      const q = profile();
      for (const b of bldBox.children) {
        const id = b.getAttribute('data-b');
        const info = vp.buildingInfo(id, { name: nameOf(q), rest: my.rest });
        b.setAttribute('aria-label', info.aria);
        b.classList.toggle('is-closed', info.closed);
        b.querySelector('.vl-sign-t').textContent = info.label;
        b.querySelector('.vl-sign-sub').textContent = info.closed ? vp.REST_SIGN : '';
      }
    }
    function rebuild(kind, ids) {
      const L = my.L = vp.layoutFor(kind, ids);
      mapBox.innerHTML = mapSVG(L);
      clear(bldBox);
      for (const s of L.stations) bldBox.appendChild(buildingEl(s));
      syncPets(true);
    }

    /* ================= les animaux ================= */
    const rng = Math.random;
    function drawPet(a) {
      const q = profile(); if (!q) return;
      const html = avatarSVG(a.type, a.active ? (q.companion.equip && q.companion.equip.worn) : [], 100, '', { stage: stageOf(q) });
      setAvatar(a.pic, html, { live: false });
      const svg = a.pic.querySelector('svg.c-rig');
      a.life = null;
      if (svg) {
        try {
          a.life = life.bringToLife(svg, { species: a.type, stage: stageOf(q), interactive: false, greet: false, light: !a.active && my.pets.size > 8, sleep: my.rest ? true : null });
        } catch (_) { a.life = null; }
      }
      a.drawnActive = a.active;
    }
    function petLabel(a, q) {
      const m = MOUNTS[a.type];
      return a.active ? '⭐' + NBSP + nameOf(q) : m.label;
    }
    function petAria(a, q) {
      const m = MOUNTS[a.type];
      return a.active ? frTypo(nameOf(q) + ', ' + m.noun + ' qui te suit partout. Touche pour dire bonjour.')
        : frTypo(m.label + ' : touche pour dire bonjour, puis choisis ' + (m.g === 'f' ? 'si elle' : 's’il') + ' te suit.');
    }
    const put = (a, x, y) => {
      a.x = x; a.y = y;
      Object.assign(a.el.style, unit(x, y), { zIndex: String(Math.round(y)) });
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
      const types = vp.ownedTypes(q);
      for (const [t, a] of [...my.pets]) {
        if (!types.includes(t)) { clearTimeout(a.t); try { if (a.life) a.life.destroy(); } catch (_) {} a.el.remove(); my.pets.delete(t); }
      }
      const fresh = types.filter(t => !my.pets.has(t));
      const spawn = place ? types : fresh;
      if (place) for (const a of my.pets.values()) { clearTimeout(a.t); a.walking = false; }
      const taken = place ? [] : [...my.pets.values()];
      const spots = my.L.spots.filter(s => !taken.some(a => Math.hypot(a.x - s.x, a.y - s.y) < 40));
      const pos = vp.placeAnimals(spawn, spots, rng);
      spawn.forEach((t, i) => {
        const a = my.pets.get(t) || makePet(t, pos[i]);
        a.el.style.transition = 'none';
        put(a, pos[i].x, pos[i].y);
        if (!place && my.ready) arrive(a);
      });
      for (const t of types) {
        const a = my.pets.get(t);
        a.active = t === q.companion.type;
        a.el.classList.toggle('is-active', a.active);
        a.nameEl.textContent = petLabel(a, q);
        a.el.setAttribute('aria-label', petAria(a, q));
        if (a.drawnActive !== a.active || !a.life) drawPet(a);
      }
      walkAll();
    }
    function arrive(a) {
      try { motion.sparkle(a.el, { count: 8 }); motion.pop(a.inner, { scale: 1.2, dur: 480 }); } catch (_) {}
    }

    /* ----- marche : une pause, puis un trajet tranquille vers un endroit libre ----- */
    function schedule(a, ms) { clearTimeout(a.t); a.t = later(() => step(a), ms); }
    function step(a) {
      if (my.care || a.frozen || !my.L) { schedule(a, 1500); return; }
      const asleep = my.rest || (a.life && a.life.state && a.life.state.sleeping);
      if (noMove() || asleep || document.visibilityState === 'hidden') { schedule(a, 5000); return; }
      const taken = [...my.pets.values()].filter(o => o !== a);
      const to = vp.pickSpot({ type: a.type, from: a, spots: my.L.spots, taken, rng });
      if (!to) { schedule(a, vp.idleMs(rng)); return; }
      const ms = vp.walkMs(a, to);
      a.pic.classList.toggle('is-left', to.x < a.x - 4);
      a.el.style.transition = 'left ' + ms + 'ms linear, top ' + ms + 'ms linear';
      a.el.classList.add('is-walking');
      a.walking = true;
      put(a, to.x, to.y);
      a.t = later(() => { a.walking = false; a.el.classList.remove('is-walking'); schedule(a, vp.idleMs(rng)); }, ms);
    }
    function walkAll() {
      let i = 0;
      for (const a of my.pets.values()) { if (!a.walking && !a.frozen) schedule(a, 900 + (i++) * 650 + Math.round(rng() * 900)); }
    }
    /* arrête net un animal à l'endroit où il est (bulle ouverte, soins) */
    function freeze(a) {
      clearTimeout(a.t);
      if (a.walking) {
        const r = a.el.getBoundingClientRect(), b = board.getBoundingClientRect();
        if (b.width) put(a, (r.left + r.width / 2 - b.left) / b.width * my.L.VW, (r.bottom - b.top) / b.height * my.L.VH);
        a.el.style.transition = 'none';
        a.walking = false;
        a.el.classList.remove('is-walking');
      }
      a.frozen = true;
    }

    /* ----- toucher un animal : il réagit, une bulle courte, « ⭐ Il me suit » ----- */
    function tapPet(a, ev) {
      if (my.care || sheetOpen()) return;
      const q = profile(); if (!q) return;
      const kbd = !!ev && ev.detail === 0;
      closeBubble();
      freeze(a);
      audio.neigh();
      try { motion.pop(a.inner, { scale: 1.14, dur: 380 }); } catch (_) {}
      try { if (a.life) a.life.react('tap'); } catch (_) {}
      const b = vp.bubbleFor({ type: a.type, active: a.active, count: my.pets.size, asleep: my.rest });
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
      board.appendChild(el);
      my.bubble = { a, el };
      placeBubble(a, el);
      if (btn && focusBtn) { try { btn.focus(); } catch (_) {} }
      my.bubbleTimer = later(() => closeBubble(), 9000);
    }
    function placeBubble(a, el) {
      const u = my.u || 1, L = my.L;
      const w = (vp.ANIMAL_W[a.active ? 'active' : 'other']);
      const halfW = Math.min(120, board.clientWidth * 0.34) / u;
      const x = Math.max(halfW + 4, Math.min(L.VW - halfW - 4, a.x));
      const above = a.y - w * 0.84 - 10 > 78;
      el.classList.toggle('is-below', !above);
      Object.assign(el.style, unit(x, above ? a.y - w * 0.84 - 8 : a.y + 26));
      el.style.setProperty('--tail', ((a.x - x) * u).toFixed(0) + 'px');
    }
    function follow(a, el, txt, btn) {
      const q = profile(); if (!q || !q.companion.owned.includes(a.type)) return;
      store.mutateProfile(pp => { if (pp.companion.owned.includes(a.type)) pp.companion.type = a.type; });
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
      schedule(b.a, 1800);
    }
    const onBoardDown = ev => { if (my.bubble && !my.bubble.el.contains(ev.target) && !my.bubble.a.el.contains(ev.target)) closeBubble(); };
    const onKey = ev => { if (ev.key === 'Escape' && my.bubble) { ev.preventDefault(); closeBubble(); } };
    board.addEventListener('pointerdown', onBoardDown);
    document.addEventListener('keydown', onKey);
    my.unsubs.push(() => document.removeEventListener('keydown', onKey));

    /* ================= bâtiments ================= */
    function onBuilding(id, el) {
      if (my.care || sheetOpen()) return;
      closeBubble();
      const q = profile(); if (!q) return;
      if (id === 'jeux' && my.rest) { restNotice(q, { el, kind: 'why' }); return; }      /* fermé : « À demain ! » */
      audio.tap();
      my.returnTo = el;
      if (id === 'jeux') my.sheet = openFreeGames({ title: frTypo('Choisis ton jeu'), from: '#/village' }) || null;
      else if (id === 'ecole') {
        const only = ['dictee', 'course'].filter(g => homeworkOpen(q, g));
        my.sheet = openFreeGames({ title: frTypo('Mes devoirs 📝'), from: '#/village', only }) || null;
      } else if (id === 'maison') openCare('');
      else if (id === 'boutique') openCare('shop');
      else if (id === 'balade') router.go('balade');
      else if (id === 'place') router.go('famille');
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
      my.card = renderCompanionCard(careBox, { hero: true, hud });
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

    /* ================= temps de jeu du jour : les animaux dorment ================= */
    function applyRest() {
      const q = profile(); if (!q) return;
      const rest = !!playNow(q, dayStr()).over;
      const was = my.rest;
      my.rest = rest;
      screen.classList.toggle('is-rest', rest);
      if (rest) screen.setAttribute('data-rest', restKind()); else screen.removeAttribute('data-rest');
      if (rest !== was || !my.ready) {
        for (const a of my.pets.values()) {
          try { if (a.life) a.life.sleep(rest ? true : null); } catch (_) {}
          if (rest) {                                       /* il s'arrête où il est et dort */
            if (a.walking && !my.care) { freeze(a); a.frozen = false; }
            clearTimeout(a.t);
          }
        }
        if (!rest) walkAll();
      }
      refreshBuildings();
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

    /* premier rendu */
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
