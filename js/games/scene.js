/* ============ BRIQUES DES SCÈNES D'EXERCICES (v2.16) ============
   Ce que plusieurs jeux posent de la même façon : une phrase en jetons, une fraction empilée, un auvent rayé, le saut du
   compagnon. Le déroulé est dans exercice.js, chaque décor dans son jeu. */

import { h } from '../core/util.js';

/* jetons { t, p?, on? } → nœuds en ligne, avec les mêmes espaces que joindre() (js/content/fr/phrases.js) : rien après une
   apostrophe ou un trait d'union ; make(jeton, rang) → le nœud d'un mot (défaut : <b class="ex-on"> pour le mot en valeur) */
export function mots(tokens, make = j => (j.on ? h('b', { class: 'ex-on' }, j.t) : j.t)) {
  return tokens.flatMap((j, i) => [make(j, i), (j.p || '') + (i === tokens.length - 1 || /[’-]$/.test(j.t) ? '' : ' ')]);
}

/* fraction empilée ; le texte « 3/4 » reste pour les lecteurs d'écran */
export const fraction = (n, d) => h('span', { class: 'ex-frac' }, h('span', { class: 'sr-only' }, n + '/' + d),
  h('span', { 'aria-hidden': 'true' }, String(n)), h('span', { 'aria-hidden': 'true' }, String(d)));
/* « 3 + 4/10 » → 3 + la fraction empilée ; « 3 704/1 000 » : l'espace fine fait partie du nombre */
export const riche = s => String(s).split(/(\d[\d\u202F]*\/\d[\d\u202F]*)/).map((x, i) => (i % 2 ? fraction(...x.split('/')) : x));

/* plusieurs mots ou groupes à toucher (« Touche tous les noms. ») : toucher choisit, retoucher enlève ; réponse = rangs « 1,4 » */
export const rangs = s => String(s).split(',').map(Number);
export function aCocher(api) {
  let pris = new Set();
  const marque = (b, oui) => b.setAttribute('aria-pressed', oui);
  return {
    vide() { pris = new Set(); },
    bouton: (i, cls, t) => h('button', { type: 'button', class: cls, 'data-rang': i, 'aria-pressed': 'false', on: { click: e => {
      if (!api.actif()) return;
      pris[pris.has(i) ? 'delete' : 'add'](i);
      marque(e.currentTarget, pris.has(i));
      api.ctx.audio.tap();
    } } }, t),
    valeur: () => [...pris].sort((a, b) => a - b).join(),
    /* après une erreur : ce qui est juste reste choisi, le reste s'efface */
    trie(el, bons) {
      for (const i of [...pris]) if (!bons.includes(i)) { const b = el.querySelector(`[data-rang="${i}"]`); pris.delete(i); marque(b, false); b.classList.add('is-miss'); b.disabled = true; }
    }
  };
}

/* auvent rayé d'un étal, centré, assez large pour une tablette ; les bords dépassent du cadre */
export function auvent(couleur) {
  const L = 38, N = 33, W = L * N, bande = (i, y) => `M${i * L},${y}h${L}`;
  const festons = Array.from({ length: N }, (_, i) => `<path d="${bande(i, 30)}v6a${L / 2},${L / 2.4} 0 0 1 ${-L},0z" fill="${i % 2 ? '#fff' : couleur}"/>`).join('');
  return h('div', { class: 'ex-auvent ex-decor', 'aria-hidden': 'true', html: `<svg width="${W}" height="58" viewBox="0 0 ${W} 58" fill="none" stroke="#4a2c1a" stroke-width="2.6" stroke-linejoin="round">`
    + `<path d="M0,-4H${W}V32H0z" fill="#fff"/>` + Array.from({ length: N }, (_, i) => (i % 2 ? '' : `<path d="${bande(i, -4)}v36h${-L}z" fill="${couleur}" stroke="none"/>`)).join('')
    + `<path d="M0,32H${W}"/>${festons}</svg>` });
}

/* le compagnon saute en arc jusque chez `hote` et s'y pose pour de bon : la mise en page peut bouger ensuite (bulle, rotation) */
export function saute(el, hote, reduced, ms = 460, haut = 42) {
  const a = el.getBoundingClientRect();
  hote.appendChild(el);
  if (reduced()) return;
  const b = el.getBoundingClientRect(), x = a.left - b.left, y = a.top - b.top, T = (u, v) => `translate(${u}px, ${v}px)`;
  el.animate([{ transform: T(x, y), easing: 'cubic-bezier(.2, .7, .4, 1)' }, { transform: T(x / 2, Math.min(y, 0) - haut), offset: 0.5, easing: 'cubic-bezier(.6, 0, .8, .4)' }, { transform: 'none' }], { duration: ms });
}
