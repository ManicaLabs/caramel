/* ============ LE JARDIN DES MOTS — fr.vocab (CP → CM2) (v2.16, CDC v2 §6) ============
   Une pancarte porte le mot, la phrase ou les mots à ranger ; à chaque exercice sa place dans les plates-bandes. C'est juste :
   l'arrosoir passe et une fleur s'ouvre ; après une réponse expliquée, un bouton attend son tour : à la fin de la partie, le
   jardin est plein. Contenu : js/content/fr/vocab.js ; déroulé : js/games/exercice.js. */

import { h, clear } from '../core/util.js';
import { defineGame, sansElan } from './exercice.js';
import { mots } from './scene.js';

const COULEURS = ['#ff8fb5', '#ffd166', '#b18cf5', '#ff9d6b', '#7cc7f2'];
const TIGE = '<path d="M22,62V34" stroke="#3f9b4f" stroke-width="4.200"/><path d="M22,54C13,54 9,48 8,43C16,42 22,46 22,54Z" fill="#7ed36f"/><path d="M22,50C31,50 35,44 36,39C28,38 22,42 22,50Z" fill="#7ed36f"/>';
const svg = corps => `<svg viewBox="0 0 44 64" fill="none" stroke="#4a2c1a" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" focusable="false">${corps}</svg>`;
/* trois fleurs : marguerite, tulipe, clochette */
const TETES = [
  c => [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<ellipse cx="22" cy="10" rx="5" ry="7.500" fill="${c}" transform="rotate(${a} 22 20)"/>`).join('') + '<circle cx="22" cy="20" r="6.500" fill="#c0763c"/>',
  c => `<path d="M10,10C10,26 14,33 22,33C30,33 34,26 34,10L28,16L22,7L16,16Z" fill="${c}"/><path d="M14,18C15,24 17,28 19,29" stroke="#fff" opacity=".7"/>`,
  c => `<path d="M22,8C32,8 33,20 36,30C32,27 30,32 26.500,29C24,33 20,33 17.500,29C14,32 12,27 8,30C11,20 12,8 22,8Z" fill="${c}"/><circle cx="22" cy="32" r="2.600" fill="#ffd166"/><path d="M15,20C16,15 18,12 21,12" stroke="#fff" opacity=".7"/>`
];
const fleur = i => svg(TIGE + TETES[i % 3](COULEURS[i % 5]));
const BOUTON = svg(TIGE + '<path d="M22,16C29,21 29,31 22,35C15,31 15,21 22,16Z" fill="#a7dd8f"/><path d="M22,16V24" stroke="#ff8fb5" stroke-width="3"/>');
const POUSSE = svg('<path d="M22,62V52" stroke="#3f9b4f" stroke-width="4"/><path d="M22,54C15,54 12,50 11,46C18,45 22,48 22,54Z" fill="#a7dd8f"/><path d="M22,54C29,54 32,50 33,46C26,45 22,48 22,54Z" fill="#7ed36f"/>');
const ARROSOIR = `<svg viewBox="0 0 64 44" fill="none" stroke="#4a2c1a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" focusable="false"><path d="M44,16C58,10 60,28 48,32" stroke-width="5.600"/><path d="M44,16C58,10 60,28 48,32" stroke="#8fd3f4" stroke-width="2"/><path d="M22,28L8,14L5,17" fill="none" stroke-width="6"/><path d="M22,28L8,14" stroke="#8fd3f4" stroke-width="2.600"/><path d="M22,12H46L49,40H20Z" fill="#8fd3f4"/><path d="M2,20L12,10" stroke-width="3.600"/><g class="jd-gouttes" stroke="none" fill="#3b9de0"><circle cx="1" cy="27" r="2.200"/><circle cx="7" cy="31" r="2.200"/><circle cx="-1" cy="37" r="2.200"/><circle cx="6" cy="42" r="2.200"/></g></svg>`;
const LIENS = { contraire: ['⇄', 'le contraire de'], synonyme: ['=', 'le même sens que'], famille: ['🌳', 'de la famille de'] };

const scene = api => {
  const { ctx, F, reduced, say } = api, places = Math.max(4, Math.min(12, ctx.count | 0 || 8));
  let k = -1;
  const pancarte = h('div', { class: 'jd-pancarte' });
  const plants = Array.from({ length: places }, () => h('span', { class: 'jd-plant', html: POUSSE }));
  const el = h('div', { class: 'ex-scene jd' }, h('div', { class: 'jd-ciel' }, pancarte),
    h('div', { class: 'jd-terre', 'aria-hidden': 'true' }, h('div', { class: 'jd-pet', html: ctx.petSVG(100, '') }), h('div', { class: ['jd-rangs', places > 6 && 'is-deux'] }, plants)));
  const mot = (t, bon) => h('b', { class: ['jd-mot', bon && 'is-right'] }, F(t));

  /* relier trois paires : toucher un mot puis l'autre, ou tirer un fil du doigt ; chaque paire juste reste reliée */
  let q = null, liens = [], choisi = null, fil = null;
  const lieu = b => [+b.dataset.cote, +b.dataset.rang], carte = (cote, i) => pancarte.querySelector(`[data-cote="${cote}"][data-rang="${i}"]`);
  const trait = d => `<path d="${d}" vector-effect="non-scaling-stroke"/>`;
  function paires(c) {
    const cote = k => (t, i) => h('button', { type: 'button', class: 'jd-mot jd-carte', 'data-cote': k, 'data-rang': i, style: { gridColumn: k ? 3 : 1, gridRow: i + 1 } }, F(t));
    q = c; liens = []; choisi = fil = null;
    clear(pancarte).className = 'jd-pancarte is-paires';
    pancarte.append(...c.item.data.gauche.map(cote(0)), h('span', { class: 'jd-fils', 'aria-hidden': 'true', html: '<svg viewBox="0 0 100 300" preserveAspectRatio="none" focusable="false"></svg>' }), ...c.item.data.droite.map(cote(1)));
    relie();
  }
  function relie(doigt) {
    for (const b of pancarte.querySelectorAll('.jd-carte')) {
      const [cote, i] = lieu(b), pris = liens.some(l => l[cote] === i), tient = doigt ? fil : choisi;
      b.classList.toggle('is-right', pris);
      b.disabled = pris;
      b.setAttribute('aria-pressed', String(!!tient && tient[0] === cote && tient[1] === i));
    }
    const svg = pancarte.querySelector('.jd-fils svg'), r = doigt && svg.getBoundingClientRect(), y = i => i * 100 + 50;
    svg.innerHTML = liens.map(([g, d]) => trait(`M0,${y(g)}C50,${y(g)} 50,${y(d)} 100,${y(d)}`)).join('')
      + (doigt ? trait(`M${fil[0] ? 100 : 0},${y(fil[1])}L${(doigt.clientX - r.left) / r.width * 100},${(doigt.clientY - r.top) / r.height * 300}`) : '');
  }
  function touche(cote, i) {
    if (!api.actif()) return;
    ctx.audio.tap();
    const premier = !choisi || choisi[0] === cote, [g, d] = premier ? [] : cote ? [choisi[1], i] : [i, choisi[1]];
    const juste = !premier && q.item.answer.split(',')[g] === String(d);
    choisi = premier ? [cote, i] : null;
    if (juste) liens.push([g, d]);
    relie();
    if (premier) { if (!q.muet) say([{ t: F(q.item.data[cote ? 'droite' : 'gauche'][i]) + '.', c: true }]); return; }
    if (!juste) for (const b of [carte(0, g), carte(1, d)]) ctx.motion.shake(b, { dist: 5, dur: 340 });
    if (!juste || liens.length === 3) api.repond(juste ? q.item.answer : `${g}-${d}`);
  }
  const lache = () => { if (fil) { fil = null; relie(); } };
  const GESTES = {
    click(e) { const b = e.target.closest('.jd-carte'); if (b) touche(...lieu(b)); },
    pointerdown(e) { const b = e.target.closest('.jd-carte:not(:disabled)'); fil = b && api.actif() ? lieu(b) : null; },
    pointermove(e) { if (fil && e.buttons & 1) relie(e); }, touchmove(e) { if (fil) sansElan(e); },
    pointerup(e) {
      const sous = fil && document.elementFromPoint(e.clientX, e.clientY), b = sous && sous.closest('.jd-carte:not(:disabled)'), de = fil;
      lache();
      if (b && +b.dataset.cote !== de[0]) { choisi = de; touche(...lieu(b)); }
    },
    pointercancel: lache, pointerleave: lache
  };
  for (const [nom, fn] of Object.entries(GESTES)) pancarte.addEventListener(nom, fn);

  /* ce que montre la pancarte ; r : la réponse, une fois trouvée */
  function ecris(it, r) {
    const d = it.data, trois = () => it.choices.filter(x => x.value !== it.answer).slice(0, 3).map(x => mot(x.label));
    clear(pancarte).className = 'jd-pancarte';
    if (d.words) pancarte.append(h('span', { class: 'jd-liste' }, d.words.map(w => mot(w))), r ? mot(r, true) : '');
    else if (it.kind === 'intrus') pancarte.append(h('span', { class: 'jd-liste' }, r ? trois() : [1, 2, 3].map(() => mot('?'))));
    else if (LIENS[it.kind]) {
      const [signe, dit] = LIENS[it.kind];
      if (d.tokens) pancarte.append(h('span', { class: 'jd-phrase' }, ...mots(d.tokens)));
      if (!d.tokens || r) pancarte.append(h('span', { class: 'jd-liste' }, mot(d.word), r ? [h('span', { class: 'jd-lien', role: 'img', 'aria-label': dit }, signe), mot(r, true)] : ''));
    } else if (d.tokens) pancarte.append(h('span', { class: 'jd-phrase' }, ...mots(d.tokens)), r ? mot(r, true) : '');
    else if (d.sense) pancarte.append(mot(d.word), h('span', { class: 'jd-phrase' }, F('« ' + d.sense + ' »')));
    else if (d.expr) pancarte.append(h('span', { class: 'jd-phrase' }, F('« ' + d.expr + ' »')));
    else if (d.def) pancarte.append(h('span', { class: 'jd-phrase is-def' }, F(d.def)), r ? mot(r, true) : '');
    else if (d.alphabet) pancarte.append(h('span', { class: 'jd-alpha', role: 'img', 'aria-label': 'L’alphabet' }, [...'abcdefghijklmnopqrstuvwxyz'].map(l => h('i', null, l))), r ? mot(r, true) : '');
    else pancarte.append(mot(r || '?', !!r));
  }
  return {
    el, get target() { return plants[k % places]; },
    show(c) {
      if (k < 0 || plants[k % places].classList.contains('is-pousse')) k++;      /* exercice remplacé (« Pas encore appris ») : même place */
      plants.forEach((p, i) => p.classList.toggle('is-ici', i === k % places));
      if (c.item.kind === 'paires') paires(c); else ecris(c.item);
      if (!reduced()) ctx.motion.enter(pancarte, { from: 'top', dur: 300 });
    },
    done(c) {
      const p = plants[k % places], ouverte = c.state === 'done';
      if (c.item.kind === 'paires') { liens = c.item.answer.split(',').map((d, g) => [g, +d]); relie(); } else ecris(c.item, c.item.kind === 'sens' || c.item.kind === 'figure' ? null : c.item.answer);
      if (c.suite) return;                                  /* un exemple : la plante attend la vraie question */
      p.innerHTML = ouverte ? fleur(k) : BOUTON;
      p.classList.add('is-pousse');
      if (ouverte && !reduced()) {
        const a = h('span', { class: 'jd-arrosoir', html: ARROSOIR });
        p.appendChild(a);
        api.later(() => a.remove(), 900);
      }
    }
  };
};

export default defineGame({ id: 'jardin', title: 'Le Jardin des mots', icon: '🌻', axes: ['fr.vocab'], css: 'css/games/jardin.css' }, scene);
