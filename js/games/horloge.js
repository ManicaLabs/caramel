/* ============ L'HORLOGE DU VILLAGE — ma.temps (CP → CM2) (v2.19, CDC v2 §4.1) ============
   Le compagnon garde l'horloge du clocher : on lit l'heure, on tourne les aiguilles, on mesure le temps qui passe, on feuillette
   le calendrier. C'est juste : la cloche sonne et le ciel prend la couleur de l'heure (après la réponse seulement).
   Contenu : js/content/maths/temps.js ; déroulé : js/games/exercice.js. */

import { h, clear } from '../core/util.js';
import { defineGame, sansElan } from './exercice.js';
import { JOURS_DU_MOIS, LISTES, affiche, chiffres, court, minS, ouGrande, ouPetite, positions } from '../content/maths/temps.js';

const TRAIT = '#4a2c1a', ROUGE = '#e2492f', BLEU = '#2f7de8', VERT = '#1b8a4a';
const svg = (box, corps, plus = '') => `<svg viewBox="${box}" fill="none" stroke="${TRAIT}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" focusable="false" ${plus}>${corps}</svg>`;
const mod = (x, n) => ((x % n) + n) % n;
/* l'écart le plus court entre deux positions d'un tour de n : de -n/2 à n/2 */
const auPlusCourt = (x, n) => { const r = mod(x, n); return r > n / 2 ? r - n : r; };
/* l'heure quand le doigt est à `angle` degrés du 12 ; total : des minutes, sans enlever les tours (passer le 12 change d'heure).
   La petite aiguille va d'heure en heure et garde les minutes ; la grande suit le doigt, aimantée par les graduations utiles. */
export function suivre(total, aiguille, angle, pas) {
  if (aiguille === 'heures') return total + 60 * Math.round(auPlusCourt(angle * 2 - total, 720) / 60);
  const x = total + auPlusCourt(angle / 6 - total, 60), g = Math.round(x / pas) * pas;
  return pas === 1 || Math.abs(x - g) <= pas * 0.3 ? g : x;
}
/* le moment de la journée (t sur 24 heures) ; sur un cadran seul, 1 h à 6 h 59 = l'après-midi */
export const moment = t => (t < 300 || t >= 1260 ? 'nuit' : t < 690 ? 'matin' : t < 840 ? 'midi' : t < 1080 ? 'apresmidi' : 'soir');
const deJour = t => (t < 420 ? t + 720 : t);

/* ---------- le cadran : les nombres sont dehors, aucune aiguille ne passe dessus ---------- */
const rond = (r, i, n) => { const a = (i / n) * 2 * Math.PI; return (100 + r * Math.sin(a)).toFixed(1) + ',' + (100 - r * Math.cos(a)).toFixed(1); };
const nombres = (r, corps, k) => `<g font-size="${corps}">` + Array.from({ length: 12 }, (_, i) => { const [x, y] = rond(r, i + 1, 12).split(','); return `<text x="${x}" y="${y}" dy=".355em">${(i + 1) * k}</text>`; }).join('') + '</g>';
const fond = petit => `<g aria-hidden="true"><circle cx="100" cy="100" r="98" fill="#ffc93c"/><circle cx="100" cy="100" r="${petit ? 91 : 83}" fill="#fffdf6"/>`
  + Array.from({ length: 60 }, (_, i) => (i % 5 ? (petit ? '' : `<path d="M${rond(55.5, i, 60)}L${rond(59, i, 60)}" stroke-width="1.300"/>`) : `<path d="M${rond(petit ? 56 : 53, i, 60)}L${rond(petit ? 62 : 59, i, 60)}" stroke-width="3.200"/>`)).join('')
  + `<g fill="${TRAIT}" stroke="none" text-anchor="middle" font-weight="800">${petit ? nombres(76.5, 23, 1) : nombres(71.5, 16.4, 1) + `<g class="ho-minutes">${nombres(90.6, 10.3, 5)}</g>`}</g></g>`;
const PETITE = `<path d="M94.500,110V80H89.500L100,62L110.500,80H105.500V110Z" fill="${ROUGE}"/>`;
const GRANDE = `<path d="M96,113L97.400,52L100,46L102.600,52L104,113Z" fill="${BLEU}"/>`;
const FINE = `<path d="M100,117V41" stroke="${VERT}"/><circle cx="100" cy="117" r="4" fill="${VERT}" stroke="none"/>`;
const aiguille = (nom, corps, angle, plus = '') => `<g class="ho-aiguille is-${nom}" style="transform:rotate(${angle}deg)" ${plus}>${corps}</g>`;
/* poignées : celles que le doigt attrape */
const prise = (y, coul) => `<circle class="ho-halo" cx="100" cy="${y}" r="14"/><circle class="ho-prise" cx="100" cy="${y}" r="7" fill="#fff" stroke="${coul}" stroke-width="3.600"/>`;
function cadran(t, { petit, s, regle, pas, ombre } = {}) {
  const role = (nom, min, max) => (regle ? `role="slider" tabindex="0" data-main="${nom}" aria-label="${nom === 'heures' ? 'Petite aiguille, les heures' : 'Grande aiguille, les minutes'}" aria-valuemin="${min}" aria-valuemax="${max}"` : '');
  return svg('0 0 200 200', fond(petit)
    + (ombre ? `<g class="ho-ombre" aria-hidden="true"><g transform="rotate(${t % 60 * 6} 100 100)">${GRANDE}</g><g transform="rotate(${t % 720 / 2} 100 100)">${PETITE}</g></g>` : '')      /* d'où l'on est parti */
    + aiguille('grande', GRANDE + (regle && pas < 60 ? prise(62, BLEU) : ''), t % 60 * 6, regle && pas < 60 ? role('minutes', 0, 59) : regle ? 'aria-hidden="true"' : '')
    + aiguille('petite', PETITE + (regle ? prise(82, ROUGE) : ''), t % 720 / 2, role('heures', 1, 12))
    + (s == null ? '' : aiguille('fine', FINE, s * 6)) + `<circle cx="100" cy="100" r="6" fill="#ffc93c"/>`);
}

/* ---------- le village ---------- */
const PENTE = svg('0 0 100 30', '<path d="M0,29L14,2H86L100,29Z" fill="#e2603f" vector-effect="non-scaling-stroke"/><path d="M8,15H92" stroke="#b9452a" vector-effect="non-scaling-stroke"/>', 'preserveAspectRatio="none"');
const CLOCHER = svg('0 0 92 74', `<path d="M16,72V20H76V72Z" fill="#f7e8c9"/><path d="M25,72V42C25,22 67,22 67,42V72Z" fill="#6b4630"/><path d="M4,22L46,2L88,22Z" fill="#e2603f"/>
<g class="ho-cloche"><circle cx="46" cy="60" r="3.600" fill="${TRAIT}"/><path d="M31,57C34,53 34,46 35,42C37,33 55,33 57,42C58,46 58,53 61,57Z" fill="#ffc93c"/><path d="M38,45C38,42 40,40 42,39" stroke="#fff"/></g>`);
const BRIQUES = svg('0 0 100 100', '<path d="M4,5h9M13,5v4M87,8h9M4,93h8M12,93v-4M86,95h9M88,95v-4M4,52" stroke="#d9bd8a" stroke-width="1.300"/>');
const maison = (x, y, w, mur, toit) => `<path d="M${x},112V${y}H${x + w}V112Z" fill="${mur}"/><path d="M${x - 6},${y + 1}L${x + w / 2},${y - 22}L${x + w + 6},${y + 1}Z" fill="${toit}"/><path d="M${x + w / 2 - 7},${y + 10}h14v13h-14Z" fill="#a9d4ee"/><path class="ho-lueur" d="M${x + w / 2 - 7},${y + 10}h14v13h-14Z" fill="#ffe27a"/>`;
const VILLAGE = svg('0 0 360 112', `<path d="M-4,74C50,44 112,46 168,66C226,38 304,40 364,70V114H-4Z" fill="#a5d98a" stroke="none"/>
<g class="ho-loin"><path d="M236,112V34H270V112Z" fill="#f7e8c9"/><path d="M230,35L253,6L276,35Z" fill="#e2603f"/><circle cx="253" cy="52" r="11" fill="#fffdf6"/><path d="M253,52V45M253,52H258"/></g>
${maison(292, 62, 44, '#ffe3b0', '#c98d4b')}${maison(96, 60, 40, '#ffd9cf', '#8d6bc4')}<path d="M-4,98C70,88 150,92 200,96C270,90 320,94 364,98V114H-4Z" fill="#7cc46a" stroke="none"/>`, 'preserveAspectRatio="xMidYMax slice"');
const etoile = (x, y) => `<path d="M${x},${y - 5}l1.600,3.400l3.700,.400l-2.700,2.500l.700,3.700l-3.300,-1.800l-3.300,1.800l.700,-3.700l-2.700,-2.500l3.700,-.400Z" fill="#fff3b0" stroke="none"/>`;
const soleil = (y, coul) => `<circle cx="40" cy="${y}" r="20" fill="${coul}"/>`;
const ASTRES = { matin: soleil(66, '#ffd166'), midi: soleil(34, '#ffc93c'), apresmidi: soleil(44, '#ffc93c'), soir: soleil(92, '#ff8a5c'),
  nuit: `<path d="M48,18A20,20 0 1 0 60,50A17,17 0 0 1 48,18Z" fill="#fff3b0"/>${etoile(96, 30)}${etoile(20, 84)}${etoile(190, 22)}${etoile(262, 40)}${etoile(314, 20)}${etoile(330, 78)}` };
const ARBRES = ['<path d="M60,14C84,8 104,28 96,48C108,66 90,86 68,80C46,90 18,78 24,54C12,34 36,8 60,14Z" fill="#b5e08a"/>' + [[40, 34], [66, 28], [84, 46], [50, 58], [74, 66], [32, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.500" fill="#ffb3cf" stroke-width="1.600"/>`).join(''),
  '<path d="M60,14C84,8 104,28 96,48C108,66 90,86 68,80C46,90 18,78 24,54C12,34 36,8 60,14Z" fill="#4fae4a"/>' + [[42, 36], [72, 30], [82, 58], [52, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.500" fill="#ff6b6b" stroke-width="1.600"/>`).join(''),
  '<path d="M60,14C84,8 104,28 96,48C108,66 90,86 68,80C46,90 18,78 24,54C12,34 36,8 60,14Z" fill="#f29b38"/>' + [[16, 96], [38, 112], [92, 104], [106, 88]].map(([x, y]) => `<path d="M${x},${y}q6,-8 12,0q-6,8 -12,0Z" fill="#e2603f" stroke-width="1.600"/>`).join(''),
  '<path d="M60,84V30M60,62L36,40M60,54L84,34M60,44L46,22M48,51L30,52M72,44L90,50" stroke-width="5"/><path d="M28,39q8,-7 14,2M78,32q8,-7 13,2M40,21q6,-6 12,1" stroke="#fff" stroke-width="5"/>' + [[18, 22], [100, 20], [106, 70], [12, 74], [70, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff" stroke-width="1.200"/>`).join('')];
const MYSTERE = `<path d="M60,14C84,8 104,28 96,48C108,66 90,86 68,80C46,90 18,78 24,54C12,34 36,8 60,14Z" fill="#fff6df" stroke-dasharray="6 6"/><text x="60" y="62" font-size="38" font-weight="800" text-anchor="middle" fill="${TRAIT}" stroke="none">?</text>`;
const arbre = s => svg('0 0 120 126', `<path d="M54,122V78H66V122Z" fill="#a9713f"/>${s == null ? MYSTERE : ARBRES[s]}<path d="M22,122H98"/>`);
const FLECHE = svg('0 0 60 20', '<path d="M4,10H52M44,3L54,10L44,17" stroke-width="4"/>');
const mini = nom => h('i', { class: 'ho-signe is-' + nom, 'aria-hidden': 'true' });
/* « l'après-midi », « demi-heure » : jamais coupés en fin de ligne */
const entier = t => t.split(/(\S+-\S+)/).map((x, i) => (i % 2 ? h('span', { class: 'ex-entier' }, x) : x));
const NOMS = { heures: 'Une heure', minutes: n => (n > 1 ? n + ' minutes' : 'Une minute') };

const scene = api => {
  const { ctx } = api;
  const place = h('div', { class: 'ho-place' });
  const el = h('div', { class: 'ex-scene ho' },
    h('div', { class: 'ho-ciel', 'aria-hidden': 'true' }, Object.keys(ASTRES).map(m => h('div', { class: 'is-' + m, html: svg('0 0 360 120', ASTRES[m], 'preserveAspectRatio="xMidYMin slice"') }))),
    h('div', { class: 'ho-village', 'aria-hidden': 'true', html: VILLAGE }), place, h('div', { class: 'ho-pet', 'aria-hidden': 'true', html: ctx.petSVG(110, '') }));
  const trou = r => h('b', { class: ['ho-trou', r && 'is-right', / /.test(r) && 'is-mots'] }, r || '?');
  const ardoise = (...n) => h('div', { class: ['ex-ardoise ho-ardoise', n.reduce((l, x) => l + String(x.textContent ?? x ?? '').length, 0) > 26 && 'is-longue'] }, n);
  const panneau = (texte, ecran) => h('p', { class: ecran ? 'ho-ecran' : ['ho-panneau', texte.length > 24 && 'is-long'] }, texte);

  /* ---------- la tour et son grand cadran ---------- */
  const tour = (t, o = {}) => [h('div', { class: 'ho-tour' }, h('div', { class: 'ho-toit', 'aria-hidden': 'true', html: PENTE + CLOCHER }), h('div', { class: 'ho-briques', 'aria-hidden': 'true', html: BRIQUES }),
    h('div', { class: ['ho-cadran', o.vide && 'is-vide'], role: o.regle ? 'group' : 'img', 'aria-label': o.regle ? 'L’horloge' : o.vide ? 'Une horloge sans aiguilles' : positions(t) + (o.s == null ? '' : `, aiguille des secondes ${ouGrande(o.s)}`), html: cadran(t, o) })),
  o.legende && h('p', { class: 'ho-legende' }, o.legende.map(x => h('span', { class: 'is-' + x }, mini(x), x)))];

  /* ---------- régler : total = l'heure montrée, en minutes, sans enlever les tours ---------- */
  let total = 0, pas = 60, bouge = false, tenue = null, angles = [0, 0], tic = 0, cran = 0, repete = 0;
  const montree = () => mod(Math.round(total), 720);
  function montre() {
    const t = montree(), poses = [['petite', total / 2, Math.floor(t / 60) || 12, ouPetite(t)], ['grande', total * 6, t % 60, ouGrande(t % 60)]];
    poses.forEach(([nom, a, n, texte], i) => {
      const g = place.querySelector('.ho-cadran .is-' + nom);
      angles[i] += auPlusCourt(a - angles[i], 360);
      g.style.transform = `rotate(${angles[i]}deg)`;
      if (g.dataset.main) { g.setAttribute('aria-valuenow', n); g.setAttribute('aria-valuetext', texte); }
    });
  }
  function tourne(v) {
    if (!api.actif() || v === total) return;
    total = v; bouge = true;
    montre();
    for (const n of document.querySelectorAll('.ho .is-bon, .ho-pose .is-bon')) n.classList.remove('is-bon');
    const c = Math.round(total / pas), t = performance.now();
    if (c !== cran && t - tic > 60) { ctx.audio.tap(); tic = t; }
    cran = c;
  }
  /* le doigt : sa distance au centre (100 = le bord) et son angle depuis le 12 */
  function doigt(e) {
    const b = place.querySelector('.ho-cadran svg').getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2;
    return { r: Math.hypot(x, y) / b.width * 200, a: mod(Math.atan2(x, -y) * 180 / Math.PI, 360) };
  }
  /* loin du centre, la grande ; près du centre, celle que l'on touche */
  function choisie({ r, a }) {
    if (pas === 60) return 'heures';
    if (r > 48) return 'minutes';
    const loin = i => { const d = Math.abs(auPlusCourt(a - angles[i], 360)); return d > 90 ? r + 90 : r * Math.sin(d * Math.PI / 180); };
    return loin(0) <= loin(1) + 3 ? 'heures' : 'minutes';
  }
  const lache = () => { if (!tenue) return; tenue = null; place.classList.remove('is-tenue'); const g = Math.round(total / pas) * pas; if (g !== total) { total = g; montre(); } };
  const GESTES = {
    pointerdown(e) {
      const p = doigt(e);
      if (!api.actif() || e.button || p.r > 104) return;
      tenue = { nom: choisie(p), x: e.clientX, y: e.clientY, parti: false };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    pointermove(e) {
      if (!tenue || !api.actif()) return;
      if (!tenue.parti && Math.hypot(e.clientX - tenue.x, e.clientY - tenue.y) < 4) return;      /* un simple toucher ne déplace rien */
      const p = doigt(e);
      if (!tenue.parti) { tenue.parti = true; place.classList.add('is-tenue'); }
      if (p.r > 9) tourne(suivre(total, tenue.nom, p.a, pas));
    },
    pointerup: lache, pointercancel: lache, touchmove: sansElan,
    keydown(e) {
      const g = e.target.closest('[data-main]'), sens = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key];
      if (!g || !sens) return;
      e.preventDefault();
      tourne(total + sens * (g.dataset.main === 'heures' ? 60 / (Math.abs(sens) > 1 ? 5 : 1) : pas));
    }
  };
  /* − et + sous la scène : tenir le bouton répète */
  const stop = () => { clearInterval(repete); repete = 0; };
  function bouton(signe, n) {
    let k = 0;
    const va = () => tourne(Math.round(total) + n), nom = Math.abs(n) === 60 ? NOMS.heures : NOMS.minutes(Math.abs(n));
    return h('button', { type: 'button', class: 'ho-plus', 'aria-label': `${nom} de ${n > 0 ? 'plus' : 'moins'}`, on: {
      pointerdown() { stop(); k = 0; repete = setInterval(() => { if (++k > 4) va(); }, 110); }, pointerup: stop, pointerleave: stop, pointercancel: stop,
      click() { stop(); if (k <= 4) va(); k = 0; if (api.actif()) ctx.announce(positions(montree())); }
    } }, signe);
  }
  const groupe = (nom, n) => h('div', { class: 'ho-groupe is-' + nom, role: 'group', 'aria-label': nom === 'heures' ? 'Petite aiguille' : 'Grande aiguille' }, bouton('−', -n), h('span', { class: 'ho-nom' }, mini(nom), nom), bouton('+', n));

  /* ---------- les durées : deux petites horloges, et une bande de temps avec des bonds ---------- */
  function frise(d, etat) {
    const { bonds, lieux } = d, fini = etat === 'fini', dit = d.sec ? minS : chiffres, duree = d.sec ? minS : court;
    const sauts = bonds.slice(1).map((x, i) => x - bonds[i]), max = Math.max(...sauts), poids = sauts.map(x => Math.max(0.8, x / max)), tout = poids.reduce((a, b) => a + b), n = sauts.length;
    let x = 38;
    const xs = [x, ...poids.map(p => (x += p / tout * 244))], bout = i => !i || i === n;
    const cache = i => !fini && ((i === n && d.forme !== 'duree' && d.forme !== 'debut') || (!i && d.forme === 'debut') || (!bout(i) && (d.forme === 'etapes' || (d.forme !== 'duree' && n > 2))));
    const texte = (tx, y, corps, t, plus = '') => `<text x="${tx.toFixed(1)}" y="${y}" font-size="${corps}" ${plus}>${t}</text>`;
    return h('div', { class: ['ho-papier', lieux && 'is-seul'], role: 'img', 'aria-label': 'Bande de temps : ' + bonds.map((b, i) => (cache(i) ? (bout(i) ? 'à trouver' : '') : dit(b))).filter(Boolean).join(', '), html: svg(`0 0 320 ${lieux ? 104 : 88}`,
      sauts.map((s, i) => { const a = xs[i], b = xs[i + 1], w = (b - a) * 0.22; return `<path d="M${a.toFixed(1)},50C${(a + w).toFixed(1)},18 ${(b - w).toFixed(1)},18 ${b.toFixed(1)},50" stroke="${BLEU}" stroke-width="3.200"/>`; }).join('')
      + `<path d="M20,52H306M299,46L307,52L299,58" stroke-width="3"/>` + xs.map(a => `<path d="M${a.toFixed(1)},45V59" stroke-width="3"/>`).join('')
      + `<g fill="${TRAIT}" stroke="none" font-weight="800" text-anchor="middle">`
      + sauts.map((s, i) => (fini || d.forme === 'etapes' ? texte((xs[i] + xs[i + 1]) / 2, 19, n > 5 ? 11.5 : 14, duree(s), `fill="#1c56b0"`) : '')).join('')
      + xs.map((a, i) => (cache(i) ? (bout(i) ? texte(a, 81, 19, '?') : '') : bout(i) ? texte(a, 81, 15, dit(bonds[i])) : texte(a, lieux ? 81 : 71, n > 5 ? 11.5 : lieux ? 15 : 13, dit(bonds[i])))).join('')
      + (lieux ? lieux.map((l, i) => texte(xs[i + 1] - (i ? 12 : 16), 98, 12.5, l)).join('') + texte(xs[0], 98, 12.5, 'départ') : '') + '</g>') });
  }
  function duree(it, r) {
    const d = it.data, dit = d.sec ? minS : chiffres;
    if (d.forme === 'somme') return [ardoise(h('span', null, 'Premier tour : ', h('b', null, minS(d.etapes[0]))), h('span', null, 'Deuxième tour : ', h('b', null, minS(d.etapes[1]))), h('span', null, 'En tout : ', trou(r)))];
    if (d.forme === 'etapes') return [frise(d, r && 'fini')];
    const bout = (t, inconnu) => h('div', { class: 'ho-bout' }, !d.sec && h('div', { class: ['ho-mini', inconnu && !r && 'is-vide'], 'aria-hidden': 'true', html: cadran(t, { petit: true }) }), inconnu ? trou(r) : h('b', { class: 'ho-heure' }, dit(t)));
    return [h('div', { class: ['ho-duree', d.sec && 'is-sec'] }, bout(d.de, d.forme === 'debut'),
      h('div', { class: 'ho-combien' }, h('span', { class: 'ho-dure' }, d.forme === 'duree' ? trou(r) : court(d.dure), d.unite && h('small', null, d.unite)), h('span', { class: 'ho-fleche', 'aria-hidden': 'true', html: FLECHE })),
      bout(d.a, d.forme === 'fin')), r && frise(d, 'fini')];
  }

  /* ---------- les unités, le calendrier ---------- */
  function unites({ gauche, droite, phrase, ordre }, r) {
    if (phrase) return [ardoise(phrase + ' ', trou(r), '.')];
    if (ordre) return [r ? h('ol', { class: 'ho-ordre' }, ordre.map((x, i) => h('li', { class: !i && 'is-right' }, x))) : ardoise('Le plus long : ', trou())];
    return [ardoise(gauche + ' = ', trou(r), droite && ' ' + droite)];
  }
  let mis = [];      /* les tuiles posées */
  const cases = ({ answer, data }, r) => h('div', { class: 'ho-cases' }, answer.map((bon, i) => {
    const t = r ? bon : data.tuiles[mis[i]] ?? '', cls = ['ho-case', t && 'is-mis', r && 'is-right'];
    return t && !r ? h('button', { type: 'button', class: cls, 'data-case': t, 'aria-label': 'Reprendre ' + t, on: { click: () => api.onSlot(i) } }, t) : h('span', { class: cls, 'data-case': t }, t || String(i + 1));
  }));
  const feuillet = (titre, nom) => h('div', { class: 'ho-feuillet' }, h('small', null, titre || '\u00A0'), nom);
  const bande = ({ liste, de }) => h('ol', { class: 'ho-bande' }, LISTES[liste].map((x, i) => h('li', { class: i === de && 'is-ici' }, x)));
  function page({ mois, premier, de, a, fete, cache }, r, aide) {
    const n = JOURS_DU_MOIS[mois], col = (premier + a - 1) % 7, nom = LISTES.mois[mois];
    const jour = i => h('span', { class: [i === de && 'is-de', i === a && (fete || aide || r) && 'is-a', r && i < a && (fete ? i > de : cache ? i > de && (i - de) % 7 === 0 : (premier + i - 1) % 7 === col) && 'is-saut'] }, String(i));
    return h('div', { class: 'ho-page', style: '--rangs:' + Math.ceil((premier + n) / 7), role: 'img',
      'aria-label': `Page du calendrier, ${nom}. ` + (fete ? `Aujourd’hui, le ${de}. La fête, le ${a}.` : cache ? '' : `Le premier jour du mois est un ${LISTES.jours[premier]}.`) },
    h('b', { class: 'ho-mois' }, nom, fete && h('small', null, h('i', { class: 'is-de' }), 'aujourd’hui ', h('i', { class: 'is-a' }), 'la fête')),
    h('div', { class: 'ho-grille' }, LISTES.jours.map((j, i) => h('b', { class: r && !fete && i === col && 'is-ici' }, cache && !r ? '' : j.slice(0, 3))),
      Array.from({ length: premier }, () => h('span')), Array.from({ length: n }, (_, i) => jour(i + 1))));
  }
  function calendrier(it, r) {
    const d = it.data;
    switch (d.forme) {
      case 'suite': {
        const [, sens, n] = /:(apres|avant|dans|ilya)(?:-(\w+))?$/.exec(it.key), avant = sens === 'avant' || sens === 'ilya';
        const ici = feuillet(n && 'aujourd’hui', LISTES[d.liste][d.de]), autre = feuillet(n === 'j' ? (avant ? 'hier' : 'demain') : n && `${avant ? 'il y a' : 'dans'} ${n} jours`, trou(r));
        return [h('div', { class: 'ho-suite' }, avant ? autre : ici, h('span', { class: 'ho-fleche', 'aria-hidden': 'true', html: FLECHE }), avant ? ici : autre)];
      }
      case 'saison': return [h('div', { class: 'ho-arbre', 'aria-hidden': 'true', html: arbre(r ? d.a : null) }), r && panneau(r)];
      case 'ranger': return [cases(it, r)];
      case 'mois': return [ardoise(LISTES.mois[d.mois] + ' : ', trou(r), ' jours')];
      case 'siecle': return [h('div', { class: 'ho-plaque' }, String(d.an), r && h('small', null, siecle(r)))];
      default: return [d.cache && !r ? ardoise(`le ${d.de} : ${LISTES.jours[(d.premier + d.de - 1) % 7]}`, h('br'), `le ${d.a} : `, trou()) : page(d, r)];
    }
  }
  const siecle = s => { const [n, reste] = s.split('e '); return h('span', null, n, h('sup', null, 'e'), '\u00A0' + reste); };
  /* une bosse : 31 jours ; un creux : moins */
  const poing = () => h('div', { class: 'ho-bosses', role: 'img', 'aria-label': 'Les mois sur le poing fermé, une bosse pour les mois de 31 jours' }, LISTES.mois.map((m, i) => h('i', { class: JOURS_DU_MOIS[i] === 31 && 'is-haut' }, m[0].toUpperCase())));

  const aTour = ({ kind }) => kind === 'lire' || kind === 'regler' || kind === 'jour';
  function dresse(it, r) {
    const d = it.data;
    let n;
    if (it.kind === 'regler') n = [...tour(d.depart, { regle: true, pas: d.pas, ombre: d.texte }), d.texte && h('p', { class: 'ho-depart' }, 'départ', h('b', null, d.texte))];
    else if (aTour(it)) {
      const direct = d.forme === 'cadran' || d.forme === 'affichage' || d.forme === 'moment' || d.cadran, texte = d.forme === 'horloges' || d.forme === 'aussi' ? d.texte : '';
      n = [...tour(d.t, { s: d.s, vide: !direct, legende: d.legende && (it.notion === 'ma.temps:heure' ? ['heures'] : d.s == null ? ['heures', 'minutes'] : ['heures', 'minutes', 'secondes']) }), texte && panneau(texte, d.ecran || (d.forme === 'aussi' && !d.cadran))];
    } else n = it.kind === 'duree' ? duree(it, r) : it.kind === 'unites' ? unites(d, r) : calendrier(it, r);
    place.className = 'ho-place' + (aTour(it) ? ' a-tour' : '');
    el.classList.toggle('a-tour', aTour(it));
    clear(place).append(...n.filter(Boolean));
  }
  const heureDuCiel = ({ kind, data: d }) => (kind === 'regler' ? d.t24 || deJour(d.but) : kind === 'lire' ? deJour(d.t) : kind === 'jour' ? d.t : kind === 'duree' && !d.sec && d.a ? d.a : null);
  return {
    el, target: place, rich: entier,
    show(c) {
      const it = c.item, d = it.data;
      stop(); tenue = null; mis = c.placed || [];
      delete el.dataset.ciel;
      el.classList.remove('is-sonne');
      dresse(it);
      if (it.kind !== 'regler') return;
      total = d.depart; pas = d.pas; bouge = false; angles = [total / 2, total % 60 * 6]; cran = Math.round(total / pas);
      const g = place.querySelector('.ho-cadran');
      for (const [k, f] of Object.entries(GESTES)) g.addEventListener(k, f);
      montre();
    },
    pose: c => (c.item.kind === 'regler' ? h('div', { class: 'ho-pose' }, groupe('heures', 60), pas < 60 && groupe('minutes', pas)) : null),
    valeur: c => (c.item.kind === 'regler' ? (bouge ? montree() : '') : undefined),
    fill(c, i) { mis = c.placed; dresse(c.item); if (i !== undefined && !api.reduced()) ctx.motion.pop(place.querySelectorAll('.ho-case')[i], { scale: 1.12, dur: 200 }); },
    box(node) { place.querySelector('.ho-trou').replaceWith(node); },
    /* l'aiguille déjà bien placée devient verte */
    miss(c) {
      const { but } = c.item.data, t = montree(), bonnes = [Math.floor(t / 60) === Math.floor(but / 60) && 'heures', pas < 60 && t % 60 === but % 60 && 'minutes'].filter(Boolean);
      for (const x of bonnes) for (const n of document.querySelectorAll(`.ho [data-main="${x}"], .ho-pose .is-${x}`)) n.classList.add('is-bon');
    },
    hint(c) {
      const it = c.item, d = it.data;
      if (place.querySelector('.ho-papier, .ho-bande, .ho-bosses')) return;
      if (d.pas < 60 || (d.forme !== 'horloges' && d.t % 60)) place.classList.add('is-aide');      /* les minutes autour du cadran : pas pour une heure juste */
      if (it.kind === 'duree' && d.bonds && d.forme !== 'etapes') place.append(frise(d, 'aide'));
      else if (d.forme === 'suite') place.append(bande(d));
      else if (d.forme === 'mois') place.append(poing());
      else if (d.forme === 'page' && !d.fete) { clear(place).append(page(d, null, true)); }
    },
    label(x, c) {
      if (c.item.data.forme === 'horloges') return h('span', { class: 'ho-choix' }, h('span', { 'aria-hidden': 'true', html: cadran(x.t, { petit: true }) }), h('span', { class: 'sr-only' }, x.label));
      return c.item.data.forme === 'siecle' ? siecle(x.label) : /-/.test(x.label) ? h('span', null, entier(x.label)) : null;
    },
    /* quatre petits cadrans : deux par deux, ou en ligne sur un téléphone couché */
    cols: c => (c.item.data.forme !== 'horloges' ? (c.choices.length === 4 ? 2 : 0) : c.choices.length === 3 ? 3 : matchMedia('(orientation: landscape) and (max-height: 560px)').matches ? 4 : 2),
    done(c) {
      const it = c.item, d = it.data, bon = (it.choices || []).find(x => x.value === it.answer), t = heureDuCiel(it);
      stop(); tenue = null; place.classList.remove('is-tenue');
      if (it.kind === 'regler') { total += auPlusCourt(d.but - total, 720); montre(); }
      else if (aTour(it)) { const g = place.querySelector('.ho-cadran'); g.classList.remove('is-vide'); g.setAttribute('aria-label', positions(d.t)); }
      else dresse(it, bon ? String(bon.label) : it.ui === 'tuiles' ? true : String(it.answer));
      if (t != null) el.dataset.ciel = moment(t);
      if (c.state === 'done') { el.classList.add('is-sonne'); api.later(() => ctx.audio.melody([0, 0], 0.45), 260); }      /* trouvé : la cloche sonne */
      if (!api.reduced()) for (const n of place.querySelectorAll('.ho-trou.is-right, .ho-arbre, .ho-plaque small')) ctx.motion.pop(n, { scale: 1.15, dur: 340 });
    },
    destroy: stop
  };
};

export default defineGame({ id: 'horloge', title: 'L’Horloge du village', icon: '⏰', axes: ['ma.temps'], css: 'css/games/horloge.css' }, scene);
