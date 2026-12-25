/* ============ LES FORMES DU NOMBRE — ma.repres (CP → CM2) (v2.16, CDC v2 §6) ============
   Le stand de tartes : on y compare des nombres, on lit une fraction sur une tarte ou une barre, on trouve la même part
   écrite autrement. Entre deux nombres, un crocodile ouvre la gueule vers le plus grand (après la réponse seulement).
   Contenu : js/content/maths/repres.js ; déroulé : js/games/exercice.js. */

import { h, clear, fmtNum } from '../core/util.js';
import { defineGame, sansElan } from './exercice.js';
import { auvent, fraction, riche } from './scene.js';

const TRAIT = '#4a2c1a', FRUIT = '#ff6b6b', CREME = '#fff6df';
const svg = (box, corps) => `<svg viewBox="${box}" fill="none" stroke="${TRAIT}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" focusable="false">${corps}</svg>`;
/* num parts coloriées sur den : une tarte ronde, ou une barre (haute de H) ; libre : { on(part), attr(part) } pour les parts à colorier */
export function dessin({ forme, num, den }, H = 52, libre = { on: i => i < num, attr: () => '' }) {
  const parts = Array.from({ length: den }, (_, i) => i), peinte = i => `fill="${libre.on(i) ? FRUIT : CREME}" ${libre.attr(i)}/>`;
  if (forme === 'barre') {
    const w = 200 / den;
    return svg(`-3 -3 206 ${H + 6}`, parts.map(i => `<path d="M${(i * w).toFixed(2)},0h${w.toFixed(2)}v${H}h${(-w).toFixed(2)}z" ${peinte(i)}`).join('')
      + (num ? `<path d="M4,6H${(num * w - 4).toFixed(2)}" stroke="#fff" stroke-width="3" opacity=".6"/>` : '') + `<rect width="200" height="${H}" rx="3"/>`);
  }
  const p = i => { const a = (i / den) * 2 * Math.PI - Math.PI / 2; return (50 + 38 * Math.cos(a)).toFixed(2) + ',' + (50 + 38 * Math.sin(a)).toFixed(2); };
  return svg('0 0 100 100', `<circle cx="50" cy="50" r="47" fill="#e9b36a"/><circle cx="50" cy="50" r="42.500" stroke="#c98d4b" stroke-width="3" stroke-dasharray="6 5"/>`
    + parts.map(i => `<path d="M50,50L${p(i)}A38,38 0 ${den < 2 ? 1 : 0} 1 ${p(i + 1)}Z" ${peinte(i)}`).join(''));
}
/* le plus grand, le plus petit : les réponses rangées par valeur (une fraction porte num et den) */
export const rangees = (choix, sens) => { const v = x => (x.den ? x.num / x.den : x.value); return [...choix].sort((a, b) => (sens === 'max' ? v(b) - v(a) : v(a) - v(b))); };
const nb1 = n => `${n} ${n > 1 ? 'coloriées' : 'coloriée'}`;
const nomDe = ({ forme, num, den }) => `Une ${forme} en ${den} parts, ${nb1(num)}`;
/* le crocodile du signe « > » : la gueule s'ouvre à gauche */
const DENTS = [[17, 13], [25, 17.4], [33, 21.8]].map(([x, y]) => `<path d="M${x},${y}l1.500,6.500l5,-3z"/><path d="M${x},${56 - y}l1.500,-6.500l5,3z"/>`).join('');
const CROCO = svg('0 -4 70 64', `<path d="M66,28C66,21 60,17 54,15C54,8 46,5 42,10L11,1C4,-1 1,6 7,9L42,28L7,47C1,50 4,57 11,55L54,41C61,39 66,35 66,28Z" fill="#6ccb6a"/><g fill="#fff" stroke-width="1.500">${DENTS}</g><circle cx="48" cy="13" r="5" fill="#fff"/><circle cx="46.600" cy="13" r="2.300" fill="${TRAIT}" stroke="none"/><path d="M11,4.500h.1" stroke-width="3"/>`);
/* le présentoir du comptoir */
const PRESENTOIR = svg('0 0 104 66', `<path d="M52,44V60M34,62H70" stroke-width="4"/><path d="M6,40H98C96,47 88,48 80,48H24C16,48 8,47 6,40Z" fill="#fffdf6"/><path d="M14,40L18,27H46L50,40Z" fill="#e9b36a"/><path d="M16,28C18,18 46,18 48,28Z" fill="${FRUIT}"/><path d="M54,40L58,29H86L90,40Z" fill="#e9b36a"/><path d="M56,30C58,20 86,20 88,30Z" fill="#ffd166"/><path d="M24,24c4,-2 8,-2 11,-1.500M64,26c4,-2 8,-2 11,-1.500" stroke="#fff" opacity=".8"/>`);

const scene = api => {
  const { ctx, F } = api;
  const mur = h('div', { class: 'fo-mur' });
  const el = h('div', { class: 'ex-scene fo' }, auvent('#ff8a5c'), mur,
    h('div', { class: 'fo-table ex-decor', 'aria-hidden': 'true' }, h('div', { class: 'fo-pet', html: ctx.petSVG(124, '') }), h('div', { class: 'fo-presentoir', html: PRESENTOIR })));
  const image = (d, H) => h('div', { class: 'fo-image is-' + d.forme, role: 'img', 'aria-label': nomDe(d), html: dessin(d, H) });
  const trou = r => h('b', { class: ['fo-trou', r && 'is-right'] }, ...(r ? riche(r) : ['?']));
  const nb = s => h('span', { class: 'fo-nb' }, ...riche(F(s)));
  const ardoise = (...n) => h('div', { class: ['ex-ardoise fo-ardoise', n.reduce((l, x) => l + (x.textContent || '').length, 0) > 16 && 'is-longue'] }, n);
  /* la fraction cherchée : en entier, ou son nombre du haut au-dessus de den2 */
  const cherche = (d, r) => (d.forme === 'trou' ? h('span', { class: 'fo-frac' }, h('span', { class: 'sr-only' }, 'sur ' + d.den2), trou(r), h('span', null, String(d.den2))) : trou(r));
  /* deux barres l'une sous l'autre : la même longueur coloriée, coupée autrement (num2 = 0 : à l'enfant de compter) */
  const barres = (num, den, num2, den2) => (num > den || num2 > den2 || Math.max(den, den2) > 24 ? null
    : h('div', { class: 'fo-barres' }, image({ forme: 'barre', num, den }, 18), image({ forme: 'barre', num: num2, den: den2 }, 18)));

  /* le calcul en une barre : ce qu'on ajoute est jaune, ce qu'on enlève est en pointillé */
  function preuve({ a, b, texte }) {
    const den = b && Math.max(a.den, b.den), [x, y] = b ? [a, b].map(f => f.num * den / f.den) : [], moins = texte.includes('−'), num = moins ? x - y : x + y;
    if (!b || den > 24 || Math.max(x, num) > den) return null;
    return h('div', { class: 'fo-barres' }, h('div', { class: 'fo-image is-barre', role: 'img', 'aria-label': nomDe({ forme: 'barre', num, den }),
      html: dessin({ forme: 'barre', num, den }, 24, { on: i => i < num, attr: i => (i < Math.min(x, num) || i >= Math.max(x, num) ? '' : `class="fo-${moins ? 'ote' : 'ajout'}"`) }) }));
  }

  /* ranger : une case par nombre, de la place du plus long ; une tuile posée se reprend */
  let mis = [];
  function rayon({ answer, data: { tuiles, forme } }, r) {
    const large = `min-width:${Math.max(...tuiles.map(t => t.replace(/[^\d,]/g, '').length)) + 1.4}ch`, cases = answer.map((bon, i) => {
      const t = r ? bon : tuiles[mis[i]] ?? '';
      return t && !r ? h('button', { type: 'button', class: 'fo-trou fo-case is-mis', style: large, 'data-case': t, 'aria-label': 'Reprendre ' + t, on: { click: () => api.onSlot(i) } }, ...riche(t))
        : h('b', { class: ['fo-trou fo-case', r && 'is-right'], style: large, 'data-case': t }, ...riche(t || '?'));
    });
    return h('div', { class: 'ex-ardoise fo-ardoise is-longue fo-rayon' }, cases.flatMap((c, i) => [h('span', { class: 'fo-nb' }, i ? (forme === 'max' ? '> ' : '< ') : '', c), ' ']));
  }

  /* colorier : toucher une part, ou glisser le doigt sur plusieurs ; trace : le geste en cours */
  let plein = new Set(), trace = null;
  const rang = p => +p.dataset.i;
  function peins(p, oui) {
    if (!api.actif() || plein.has(rang(p)) === oui) return;
    plein[oui ? 'add' : 'delete'](rang(p));
    p.setAttribute('fill', oui ? FRUIT : CREME);
    p.setAttribute('aria-checked', oui);
    ctx.audio.tap();
  }
  const sous = e => { const n = document.elementFromPoint(e.clientX, e.clientY), p = n && n.closest('.fo-part'); return p && mur.contains(p) ? p : null; };
  const GESTES = {
    pointerdown(e) { trace = { part: sous(e), oui: null }; }, touchmove: sansElan,
    pointermove(e) {
      const p = trace && e.buttons & 1 && sous(e);
      if (!p || (trace.oui === null && p === trace.part)) return;
      if (trace.oui === null) { trace.oui = !plein.has(rang(trace.part || p)); if (trace.part) peins(trace.part, trace.oui); }
      peins(p, trace.oui);
    },
    click(e) {
      const p = e.target.closest('.fo-part'), glisse = trace && trace.oui !== null;
      trace = null;
      if (p && !glisse) peins(p, !plein.has(rang(p)));
    },
    keydown(e) { const p = e.target.closest('.fo-part'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); peins(p, !plein.has(rang(p))); } }
  };
  function feuille({ forme, parts, formes }, fini) {
    const un = k => { const n = i => k * parts + i; return { on: i => plein.has(n(i)),
      attr: i => (fini ? '' : `class="fo-part" data-i="${n(i)}" role="checkbox" tabindex="0" aria-checked="${plein.has(n(i))}" aria-label="Part ${n(i) + 1}"`) }; };
    return h('div', { class: ['fo-feuille', formes > 1 && 'is-deux'], role: fini ? 'img' : 'group', on: fini ? {} : GESTES,
      'aria-label': `${formes > 1 ? `Deux ${forme}s` : `Une ${forme}`} en ${parts} parts, ${fini ? nb1(plein.size) : 'à colorier'}` },
    Array.from({ length: formes }, (_, k) => h('div', { class: 'fo-image is-' + forme, html: dessin({ forme, den: parts }, formes > 1 ? 46 : 78, un(k)) })));
  }

  function pose(it, r) {
    const d = it.data;
    switch (it.kind) {
      case 'ranger': return [rayon(it, r)];
      case 'colorie': return [feuille(d, r), r && ardoise(nb(d.fin))];
      case 'fraction': return [image(d), r && ardoise(nb(r))];
      case 'dessin': return [ardoise(h('span', { class: 'fo-nb is-seul' }, fraction(d.num, d.den)))];
      case 'calcul': return [ardoise(nb(d.texte), ' = ', cherche(d, r)), r && preuve(d)];
      case 'egales': {
        const [n2, d2] = d.forme === 'trou' ? [r, d.den2] : r ? r.split('/') : [];
        return [ardoise(nb(d.num + '/' + d.den), ' = ', cherche(d, r)),
          r && barres(d.num, d.den, +n2, +d2)];
      }
      case 'ecritures': return [ardoise(nb(d.texte), ' = ', trou(r))];
      case 'encadre': { const [a, b] = r ? r.split(' et ') : []; return [ardoise(trou(a), ' < ', nb(d.texte), ' < ', trou(b))]; }
      case 'arrondi': return [ardoise(nb(d.texte), ' ≈ ', trou(r))];
      default: {
        if (d.forme === 'signe') return [ardoise(nb(d.gauche), ' ', r && r !== '=' ? h('span', { class: ['fo-croco', r === '<' && 'is-droite'], role: 'img', 'aria-label': r, html: CROCO }) : trou(r), ' ', nb(d.droite))];
        /* le plus grand, le plus petit : les nombres rangés, une fois la réponse trouvée */
        const signe = d.forme === 'max' ? '> ' : '< ';
        return [ardoise(...rangees(it.choices, d.forme).flatMap(({ label }, i) => [h('span', { class: 'fo-nb' }, i ? signe : '', ...(r && i ? riche(label) : [trou(r && label)])), ' ']))];
      }
    }
  }
  const dresse = (it, r) => clear(mur).append(...pose(it, r).filter(Boolean));
  return {
    el, target: mur, rich: riche,
    show(c) { plein = new Set(); trace = null; mis = c.placed || []; dresse(c.item); },
    tuile: t => (t.includes('/') ? h('span', null, ...riche(t)) : null),
    fill(c, i) { mis = c.placed; dresse(c.item); if (i !== undefined && !api.reduced()) ctx.motion.pop(mur.querySelectorAll('.fo-case')[i], { scale: 1.12, dur: 200 }); },
    valeur: () => plein.size || '',
    box(node) { mur.querySelector('.fo-trou').replaceWith(node); },
    hint(c) {
      const { kind, data: d } = c.item, b = mur.querySelector('.fo-barres') ? null : kind === 'egales' && d.forme === 'trou' ? barres(d.num, d.den, 0, d.den2) : kind === 'calcul' && d.b ? barres(d.a.num, d.a.den, d.b.num, d.b.den) : null;
      if (b) mur.append(b);
    },
    label(x, c) {
      if (c.item.kind === 'dessin') { const d = c.item.data.dessins[c.item.choices.indexOf(x)]; return h('span', { class: 'fo-choix is-' + d.forme }, h('span', { 'aria-hidden': 'true', html: dessin(d) }), h('span', { class: 'sr-only' }, nomDe(d))); }
      if (/^[<>=]$/.test(x.label)) return h('span', { class: 'fo-signe' }, x.label);
      return String(x.label).includes('/') ? h('span', null, ...riche(F(x.label))) : null;
    },
    cols: c => (c.item.kind === 'dessin' ? 2 : 0),
    done(c) {
      const it = c.item, bon = (it.choices || []).find(x => x.value === it.answer), r = bon ? String(bon.label) : it.kind === 'ranger' ? 'ok' : fmtNum(it.answer);
      if (it.kind === 'colorie' && plein.size !== it.answer) plein = new Set(Array.from({ length: it.answer }, (_, i) => i));      /* montrée : les premières parts */
      dresse(it, F(r));
      if (!api.reduced()) for (const n of mur.querySelectorAll('.fo-trou.is-right, .fo-croco, .fo-feuille .fo-image')) ctx.motion.pop(n, { scale: n.matches('.fo-image') ? 1.06 : 1.2, dur: 360 });
    }
  };
};

export default defineGame({ id: 'formes', title: 'Les Formes du nombre', icon: '🥧', axes: ['ma.repres'], css: 'css/games/formes.css' }, scene);
