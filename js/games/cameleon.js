/* ============ LE CAMÉLÉON DES ACCORDS — fr.accord_gn (CE1 → CM2) (v2.16, CDC v2 §6) ============
   Quand les mots s'accordent, le caméléon change de couleur : turquoise au masculin, violet au féminin, à pois au pluriel.
   La couleur ne vient qu'APRÈS la réponse (avant, elle la donnerait), et le genre et le nombre sont toujours écrits avec.
   Contenu : js/content/fr/accord-gn.js ; déroulé : js/games/exercice.js. */

import { h, clear } from '../core/util.js';
import { defineGame } from './exercice.js';

const TROU = '\u2005?\u2005';
/* « des chev… » : le début du mot, collé au trou quand on n'en cherche que la fin */
const debut = it => /\S*$/.exec((it.data.sentence || { before: '' }).before)[0];
const GENRE = { m: 'masculin', f: 'féminin' }, NOMBRE = { s: 'singulier', p: 'pluriel' };
/* deux couches : la branche et l'animal ; la peau suit --peau (css/games/cameleon.css) */
const CORPS = 'M18,47C18,28 32,18 48,20C54,8 66,8 72,18C82,20 90,28 88,36C82,42 74,42 66,41C60,49 40,51 18,47Z', QUEUE = 'M22,45C8,44 4,30 13,26C20,23 26,30 21,34C18,36 15,34 16,31', PATTES = 'M34,46L31,57M56,45L60,56';
const CAMELEON = `<svg viewBox="-4 4 146 64" fill="none" stroke="#4a2c1a" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" focusable="false">
<path d="M-6,60C30,55 70,62 146,54" stroke-width="10"/><path d="M-6,60C30,55 70,62 146,54" stroke="#a9744a" stroke-width="6.8"/><path d="M8,58.600C30,56.500 50,58.500 70,58.500" stroke="#c98d4b" stroke-width="1.6"/>
<path d="M112,54C108,42 117,35 124,37C126,46 121,52 112,54Z" fill="#7ed36f"/><path d="M113,53C115,47 118,43 122,40" stroke-width="1.2"/><path d="M6,63C8,74 0,80 -5,79C-7,71 -3,65 6,63Z" fill="#5fbf62"/>
<g class="cm-bete"><path d="${QUEUE}" stroke-width="7.400"/><path class="cm-trait" d="${QUEUE}" stroke-width="4"/><path d="${PATTES}" stroke-width="7.600"/><path class="cm-trait" d="${PATTES}" stroke-width="4.400"/>
<path class="cm-peau" d="${CORPS}"/><path d="M26,32C30,26 37,23 44,23C37,26 32,29 28,35Z" fill="#fff" stroke="none" opacity=".5"/><path d="M22,48C34,51 54,50 65,41C72,42 82,42 88,36C88,42 76,45 68,43C60,51 36,53 22,48Z" fill="#4a2c1a" stroke="none" opacity=".12"/>
<g class="cm-pois" fill="#fff" stroke="none"><circle cx="30" cy="40" r="3.200"/><circle cx="38" cy="30" r="2.800"/><circle cx="43" cy="42" r="3"/><circle cx="51" cy="30" r="3.200"/><circle cx="56" cy="40" r="2.600"/><circle cx="60" cy="17" r="2.400"/><circle cx="25" cy="33" r="2"/></g>
<g class="cm-langue"><path d="M86,35.500H122" stroke-width="5"/><path d="M86,35.500H122" stroke="#ff7fa3" stroke-width="2.600"/><circle cx="122" cy="35.500" r="3.600" fill="#ff7fa3"/></g>
<path class="cm-peau" d="M70,40C80,42 86,39 88,36C89,31 86,25 81,21.500C74,26 68,32 70,40Z" stroke="none"/><path d="M88,36C89,31 86,25 81,21.500"/><path d="M72,37.500C78,38 84,37 88,33.500" stroke-width="1.8"/>
<circle cx="70" cy="25" r="8" fill="#fff"/><circle class="cm-oeil" cx="72.500" cy="25.400" r="3.800" fill="#4a2c1a" stroke="none"/><circle class="cm-oeil" cx="73.900" cy="23.800" r="1.300" fill="#fff" stroke="none"/></g>
<g class="cm-mouche"><path d="M122,18C117,11 124,8 126,15C130,8 136,13 130,18Z" fill="#dff4ff" stroke-width="1.300"/><ellipse cx="126.500" cy="20.500" rx="5" ry="3.800" fill="#5b6b86" stroke-width="1.400"/><circle cx="123.600" cy="20" r="1" fill="#fff" stroke="none"/></g></svg>`;
const feuille = (a, l, c) => `<path transform="rotate(${a})" d="M0,0C${l * 0.3},${-l * 0.34} ${l * 0.8},${-l * 0.26} ${l},0C${l * 0.8},${l * 0.26} ${l * 0.3},${l * 0.34} 0,0Z" fill="${c}"/><path transform="rotate(${a})" d="M${l * 0.08},0H${l * 0.86}" stroke="#fff" stroke-width="2" opacity=".35"/>`;
const TOUFFE = `<svg viewBox="0 0 120 110" fill="none" focusable="false">${feuille(8, 112, '#8fd58a')}${feuille(74, 96, '#7cc97a')}${feuille(40, 104, '#9fdf95')}</svg>`;

const scene = api => {
  const { ctx, F, reduced } = api;
  const mot = h('div', { class: 'cm-feuille' });
  const nom = h('b', { class: 'cm-nom' });
  const bete = h('div', { class: 'cm-branche', 'aria-hidden': 'true', html: CAMELEON });
  const el = h('div', { class: 'ex-scene cm' }, h('div', { class: 'cm-touffes', 'aria-hidden': 'true', html: TOUFFE + TOUFFE }), h('div', { class: 'cm-haut' }, mot),
    h('div', { class: 'cm-bas' }, h('div', { class: 'cm-pet', 'aria-hidden': 'true', html: ctx.petSVG(112, '') }), bete, nom));
  /* le groupe ou la phrase à trou sur la feuille ; r : la réponse, une fois trouvée */
  function ecris(it, r) {
    const { sentence: s, gn } = it.data;
    clear(mot);
    if (gn) mot.append(gn);
    else {
      const d = debut(it), trou = h('b', { class: ['cm-trou', r && 'is-right'] }, r || TROU);
      mot.append(F(s ? s.before.slice(0, s.before.length - d.length) : ''), d ? h('span', { class: 'cm-colle' }, d, trou) : trou, F(s ? s.after : ''));
    }
  }
  /* accorder tout le groupe : toucher un mot fait tourner ses formes (petit, petite, petits, petites) : toujours de vrais mots */
  let tours = [];
  const formes = c => c.item.data.roues.map((l, i) => l[tours[i]]);
  function groupe(c, fini) {
    const { det, suite } = c.item.data, bons = c.item.answer.split(' '), l = fini ? bons : formes(c);
    clear(mot).append(det + ' ', ...l.flatMap((t, i) => [fini ? h('b', { class: 'cm-trou is-right' }, t)
      : h('button', { type: 'button', class: 'cm-roue', on: { click: e => tourne(c, i, e.currentTarget) } }, h('span', null, t), h('i', { 'aria-hidden': 'true' }, '↻')), ' ']), suite);
  }
  function tourne(c, i, b) {
    if (!api.actif()) return;
    tours[i] = (tours[i] + 1) % c.item.data.roues[i].length;
    b.firstChild.textContent = formes(c)[i];
    ctx.audio.tap();
    if (!reduced()) ctx.motion.enter(b.firstChild, { from: 'top', dur: 160 });
  }
  return {
    el, target: bete,
    valeur: c => (c.item.kind !== 'accorde' ? undefined : tours.some(Boolean) ? formes(c).join(' ') : ''),
    /* les mots justes ne tournent plus */
    miss(c) { const bons = c.item.answer.split(' '), l = formes(c); mot.querySelectorAll('.cm-roue').forEach((b, i) => { b.disabled = l[i] === bons[i]; }); },
    show(c) { if (c.item.kind === 'accorde') { tours = c.item.data.roues.map(() => 0); groupe(c); } else ecris(c.item); el.dataset.genre = el.dataset.nombre = ''; nom.hidden = true; },
    cols: c => (c.item.kind === 'gn' ? 1 : 0),
    label: (x, c) => (debut(c.item) ? '-' + x.label : ''),
    done(c) {
      const { genre, nombre } = c.item.data;
      if (c.item.kind === 'accorde') groupe(c, true); else ecris(c.item, F(c.item.answer));
      el.dataset.genre = genre; el.dataset.nombre = nombre;
      nom.textContent = GENRE[genre] + ' ' + NOMBRE[nombre];
      nom.hidden = false;
    }
  };
};

export default defineGame({ id: 'cameleon', title: 'Le Caméléon des accords', icon: '🦎', axes: ['fr.accord_gn'], css: 'css/games/cameleon.css' }, scene);
