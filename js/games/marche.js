/* ============ LE MARCHÉ AUX MOTS — fr.classes (CE1 → CM2) (v2.16, CDC v2 §6) ============
   Au marché, chaque nature de mot a son panier. L'enfant choisit le panier du mot en valeur, touche dans la phrase le mot
   qui va dans le panier montré, ou trouve l'intrus ; c'est juste : le mot saute dans son panier. La couleur d'un panier ne
   dit jamais tout : le nom de la nature est toujours écrit. Contenu : js/content/fr/classes.js ; déroulé : exercice.js. */

import { h, clear } from '../core/util.js';
import { defineGame } from './exercice.js';
import { mots, auvent, aCocher, rangs } from './scene.js';

const COULEUR = { nom: '#8fd3f4', verbe: '#ff8a80', déterminant: '#ffd166', adjectif: '#a7dd8f', pronom: '#cdb4f6', adverbe: '#ffb56b',
  préposition: '#8fe0d0', 'conjonction de coordination': '#f7a8c4', 'conjonction de subordination': '#c9cfe0',
  'article défini': '#ffd166', 'article indéfini': '#a7dd8f', 'déterminant possessif': '#cdb4f6', 'déterminant démonstratif': '#8fd3f4',
  'nom propre': '#ffd166', 'nom commun': '#8fd3f4', 'pas un nom': '#c9cfe0' };
const panier = c => `<svg viewBox="0 0 84 62" fill="none" stroke="#4a2c1a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" focusable="false" aria-hidden="true"><path d="M17,28C17,-5 67,-5 67,28" stroke-width="7"/><path d="M17,28C17,-5 67,-5 67,28" stroke="#d9a05b" stroke-width="2.6"/><path d="M8,28H76L69,56C68,59 67,60 65,60H19C17,60 16,59 15,56Z" fill="#e6b26c"/><path d="M13,41H71M15,51H69M25,33L28,59M38,33L39,59M50,33L49,59M61,33L58,59" stroke="#bd8142" stroke-width="2.2"/><rect x="4" y="22" width="76" height="12" rx="6" fill="${c}"/></svg>`;
/* les cageots du comptoir : pommes et carottes */
const CAGEOT = `<svg viewBox="0 0 92 58" fill="none" stroke="#4a2c1a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" focusable="false"><g fill="#ff6b6b"><circle cx="17" cy="20" r="10"/><circle cx="35" cy="17" r="10"/></g><path d="M17,10v-5M35,7v-5" stroke-width="2.6"/><path d="M12,16c1,-2 2,-3 4,-3M30,13c1,-2 2,-3 4,-3" stroke="#fff" opacity=".7"/><g fill="#ff9d45"><path d="M50,28L55,8C57,3 64,4 63,10L60,28Z"/><path d="M64,28L71,9C73,4 80,6 79,12L74,28Z"/></g><path d="M59,5C57,0 54,-1 52,-1M60,4C61,0 63,-2 66,-2M76,6C75,1 77,-1 80,-2" stroke="#3f9b4f" stroke-width="3"/><path d="M4,24H88V56H4Z" fill="#e0aa64"/><path d="M4,40H88M14,24V56M78,24V56" stroke="#b97b3c"/><path d="M4,24H88V56H4Z"/></svg>`;
/* la place du village, en teintes pâles derrière l'étal */
const maison = (x, y, w, mur, toit) => `<path d="M${x},140V${y}H${x + w}V140Z" fill="${mur}"/><path d="M${x - 6},${y}L${x + w / 2},${y - w * 0.52}L${x + w + 6},${y}Z" fill="${toit}"/><path d="M${x + w * 0.2},${y + 14}h${w * 0.2}v16h${-w * 0.2}zM${x + w * 0.6},${y + 14}h${w * 0.2}v16h${-w * 0.2}z" fill="#fff" opacity=".6"/>`;
const PLACE = `<svg viewBox="0 0 390 140" preserveAspectRatio="xMidYMax slice" focusable="false">${maison(8, 76, 70, '#f6e3c3', '#eec09b')}${maison(96, 92, 62, '#f3d9c4', '#e8ae95')}${maison(182, 40, 34, '#f1dfc8', '#c9cfe0')}${maison(226, 84, 74, '#f6e3c3', '#eec09b')}${maison(318, 70, 66, '#f3d9c4', '#e8ae95')}</svg>`;

const auPanier = kind => /^(panier|sorte|propre)$/.test(kind);                /* les réponses sont des paniers */
const pluriel = nature => (/^conj/.test(nature) ? 'conjonctions' : nature + 's');

const scene = api => {
  const { ctx, F, reduced, onSlot, later } = api, coche = aCocher(api);
  const phrase = h('div', { class: 'mc-phrase' });
  const cible = h('div', { class: 'mc-panier' });
  const el = h('div', { class: 'ex-scene mc' }, auvent('#ffb703'), h('div', { class: 'mc-mur' }, h('div', { class: 'mc-place', 'aria-hidden': 'true', html: PLACE }), phrase),
    h('div', { class: 'mc-table' }, h('div', { class: 'mc-pet', 'aria-hidden': 'true', html: ctx.petSVG(132, '') }), cible,
      h('div', { class: 'mc-cageot', 'aria-hidden': 'true', html: CAGEOT })));

  const etiquette = (nature, texte = nature) => {
    clear(cible).append(h('span', { 'aria-hidden': 'true', html: panier(COULEUR[nature] || '#fff3d6') }), h('b', null, texte));
    cible.hidden = false;
  };
  /* le mot saute dans son panier (une copie : le mot reste lisible dans la phrase) */
  function range(mot, dans) {
    if (reduced() || !mot || !dans) return;
    const a = mot.getBoundingClientRect(), b = dans.getBoundingClientRect(), vol = h('span', { class: 'mc-mot mc-vol', 'aria-hidden': 'true' }, mot.textContent.replace(/[.,!?\s]+$/u, ''));
    Object.assign(vol.style, { left: a.left + 'px', top: a.top + 'px' });
    document.body.appendChild(vol);
    const x = b.left + b.width / 2 - a.left - vol.offsetWidth / 2, y = b.top + b.height / 3 - a.top;
    const T = (u, v, s) => `translate(${u}px, ${v}px) scale(${s})`;
    vol.animate([{ transform: T(0, 0, 1), easing: 'cubic-bezier(.2, .7, .4, 1)' }, { transform: T(x / 2, Math.min(0, y) - 46, 1.12), offset: 0.45, easing: 'cubic-bezier(.6, 0, .8, .4)' }, { transform: T(x, y, 0.45) }], { duration: 640, fill: 'forwards' })
      .finished.catch(() => {}).then(() => { vol.remove(); ctx.motion.pop(dans, { scale: 1.12, dur: 300 }); });
  }
  const mot = i => phrase.querySelector(`[data-rang="${i}"]`);
  const etiquettes = liste => clear(phrase).append(...liste.map(t => h('span', { class: 'mc-mot' }, t)));

  return {
    el, target: cible,
    show(c) {
      const { kind, ui, data } = c.item;
      clear(phrase);
      phrase.className = 'mc-phrase' + (auPanier(kind) ? ' ex-ardoise' : ' is-mots');
      if (ui === 'geste') { coche.vide(); phrase.append(...data.tokens.map((j, i) => coche.bouton(i, 'mc-mot', j.t + (j.p || '')))); }
      else if (ui === 'phrase') data.tokens.forEach((j, i) => phrase.append(h('button', { type: 'button', class: 'mc-mot', dataset: { rang: i }, on: { click: () => onSlot(i) } }, j.t + (j.p || ''))));
      else if (data.tokens) phrase.append(...mots(data.tokens, (j, i) => (j.on ? h('b', { class: 'mc-mot is-on', dataset: { rang: i } }, j.t) : F(j.t))));
      else etiquettes(['?', '?', '?']);
      if (ui === 'geste') etiquette(data.nature, pluriel(data.nature)); else if (ui === 'phrase') etiquette(data.nature); else if (kind === 'intrus') etiquette('', '?'); else cible.hidden = true;
      if (ui !== 'choix' && !reduced()) ctx.motion.stagger(phrase.children, b => ctx.motion.enter(b, { from: 'top', dur: 260 }), 35);
    },
    label: (x, c) => (auPanier(c.item.kind) ? h('span', { class: 'mc-choix' }, h('span', { 'aria-hidden': 'true', html: panier(COULEUR[x.value]) }), h('span', null, x.label)) : null),
    cols: c => (!auPanier(c.item.kind) ? 0 : c.choices.length === 4 ? 2 : c.choices.length),      /* trois paniers côte à côte : l'aide ne cache plus la phrase */
    valeur: c => (c.item.ui === 'geste' ? coche.valeur() : undefined),
    miss(c, i) { if (c.item.ui === 'geste') { coche.trie(phrase, rangs(c.item.answer)); return; } const b = mot(i); if (b) { b.classList.add('is-miss'); b.disabled = true; } },
    done(c) {
      const { kind, ui, answer, data } = c.item;
      if (ui !== 'choix') {                                  /* un mot, ou plusieurs l'un après l'autre */
        for (const b of phrase.children) b.disabled = true;
        rangs(answer).map(mot).forEach((m, k) => { m.classList.remove('is-miss'); m.classList.add('is-right'); later(() => range(m, cible), k * 170); });
      } else if (kind === 'intrus') {                        /* les trois qui vont ensemble, et le nom de leur panier */
        etiquettes(c.item.choices.filter(x => x.value !== answer).map(x => x.label));
        etiquette(data.nature, pluriel(data.nature));
        for (const m of phrase.children) range(m, cible);
      } else range(phrase.querySelector('.is-on'), c.grid.button(answer));
    }
  };
};

export default defineGame({ id: 'marche', title: 'Le Marché aux mots', icon: '🧺', axes: ['fr.classes'], css: 'css/games/marche.css' }, scene);
