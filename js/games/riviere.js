/* ============ LA RIVIÈRE DES PHRASES — fr.constituants (CE1 → CM2) (v2.16, CDC v2 §6) ============
   Chaque groupe de mots est une pierre posée dans la rivière, dans l'ordre de lecture. L'enfant touche la pierre demandée (le
   verbe, le sujet, un complément…) ou dit à quoi sert la pierre jaune ; c'est juste : le compagnon saute dessus, puis sur
   l'autre rive. Contenu : js/content/fr/constituants.js ; déroulé : js/games/exercice.js. */

import { h, clear, capFirst } from '../core/util.js';
import { defineGame } from './exercice.js';
import { aCocher, rangs, saute } from './scene.js';

/* ce que dit l'étiquette de la bonne pierre, une fois trouvée */
const ETIQUETTE = { noyau: 'nom noyau', verbe: 'verbe', sujet: 'sujet', cod: 'COD', coi: 'COI', objet: 'complément d’objet', circonstanciel: 'complément circonstanciel', attribut: 'attribut du sujet',
  debut: 'peut passer au début', fin: 'peut passer à la fin' };
export const etiquette = ({ kind, answer, data }) => (kind === 'fonction' ? answer : kind === 'pronom' ? 'pronom' : ETIQUETTE[data.cherche] || 'complément');

const arbre = (x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4,0V-18H4V0Z" fill="#a9713f"/><path d="M0,-58C16,-58 24,-46 20,-34C26,-22 14,-12 0,-14C-14,-12 -26,-22 -20,-34C-24,-46 -16,-58 0,-58Z" fill="${col}"/><path d="M-11,-44C-9,-50 -4,-52 1,-52" stroke="#fff" stroke-width="3" opacity=".5"/></g>`;
const RIVE = `<svg viewBox="0 0 390 74" preserveAspectRatio="xMidYMax slice" fill="none" stroke="#4a2c1a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" focusable="false">
<path d="M-20,80V46C40,34 80,44 130,40C190,34 240,46 300,38C340,33 380,42 420,38V80Z" fill="#86d67f"/>
${arbre(34, 48, 0.72, '#5fbf62')}${arbre(76, 46, 0.52, '#7ed36f')}${arbre(352, 46, 0.7, '#7ed36f')}
<path d="M206,46V12" stroke-width="3"/><path d="M206,13H232L226,20L232,27H206Z" fill="#ff6b6b"/>
<path d="M132,52v-7M138,53l2,-7M286,50v-7M292,51l2,-7" stroke="#3f9b4f" stroke-width="2.4"/></svg>`;
const NENUPHAR = `<svg viewBox="0 0 60 40" fill="none" stroke="#4a2c1a" stroke-width="2.4" stroke-linejoin="round" focusable="false"><path d="M30,24L54,16C60,28 48,38 30,38C12,38 0,30 4,20C8,11 26,10 34,12Z" fill="#6ccb6a"/><path d="M20,22C14,12 20,8 24,10C24,2 32,2 32,10C38,6 42,14 34,22C30,25 24,25 20,22Z" fill="#ffd3e4"/><circle cx="27.5" cy="17" r="3" fill="#ffc93c" stroke="none"/></svg>`;

const scene = api => {
  const { ctx, F, reduced, onSlot, later } = api, coche = aCocher(api);
  const eau = h('div', { class: 'rv-eau', role: 'group', 'aria-label': 'La phrase, groupe par groupe' });
  const loin = h('div', { class: 'rv-loin', 'aria-hidden': 'true', html: RIVE });
  const pres = h('div', { class: 'rv-pres', 'aria-hidden': 'true' });
  const pet = h('div', { class: 'rv-pet', 'aria-hidden': 'true', html: ctx.petSVG(92, '') });
  const el = h('div', { class: 'ex-scene rv' }, loin,
    h('div', { class: 'rv-lit' }, h('div', { class: 'rv-fleurs', 'aria-hidden': 'true', html: NENUPHAR + NENUPHAR }), eau), pres);
  const pierres = () => [...eau.children];
  /* « … » au début ou à la fin d'une pierre : la place du mot, ou du point, à trouver */
  const trou = dit => h('span', { class: 'rv-trou', role: 'img', 'aria-label': dit });
  const texte = g => { const t = F(g.t) + (g.p || ''); return t.startsWith('… ') ? h('span', null, trou('mot à trouver'), ' ' + t.slice(2)) : t.endsWith(' …') ? h('span', null, t.slice(0, -1), trou('signe à trouver')) : t; };
  /* l'étiquette d'une petite pierre au bord de l'eau reste entière */
  const etiquete = (p, t) => {
    const s = p.appendChild(h('small', null, t)), a = s.getBoundingClientRect(), b = eau.getBoundingClientRect();
    s.style.marginLeft = Math.max(b.left + 4 - a.left, Math.min(0, b.right - 4 - a.right)) + 'px';
  };
  /* remettre dans l'ordre : une pierre vide par groupe, numérotée, puis le groupe posé */
  function pose({ item: { data }, placed }, k) {
    clear(eau).append(...placed.map((j, i) => (j === null ? h('span', { class: 'rv-pierre is-vide', 'data-case': '' }, String(i + 1))
      : h('button', { type: 'button', class: 'rv-pierre', 'data-case': data.tuiles[j], 'aria-label': 'Reprendre : ' + data.tuiles[j], on: { click: () => onSlot(i) } }, data.tuiles[j]))));
    if (k !== undefined && !reduced()) ctx.motion.enter(eau.children[k], { from: 'top', dur: 220 });
  }

  return {
    el, target: pet,
    show(c) {
      pres.appendChild(pet);
      clear(eau);
      coche.vide();
      if (c.placed) pose(c);
      else c.item.data.tokens.forEach((g, i) => {
        const t = texte(g);
        if (c.item.ui === 'geste') { eau.appendChild(coche.bouton(i, 'rv-pierre', t)); return; }
        eau.appendChild(c.item.ui === 'phrase' ? h('button', { type: 'button', class: 'rv-pierre', dataset: { rang: i }, on: { click: () => onSlot(i) } }, t)
          : h('span', { class: ['rv-pierre', g.on && 'is-on'] }, t));
      });
      if (!reduced()) {
        ctx.motion.stagger(pierres(), b => ctx.motion.enter(b, { from: 'top', dur: 300 }), 50);
        ctx.motion.enter(pet, { from: 'left', dur: 300 });
      }
    },
    cols: c => (/^(fonction|nature)$/.test(c.item.kind) && c.choices.length > 3 ? 2 : c.item.kind === 'circ' || c.choices.some(x => x.value === 'mais') ? 3 : 0),
    fill: pose,
    valeur: c => (c.item.ui === 'geste' ? coche.valeur() : undefined),
    miss(c, i) { if (c.item.ui === 'geste') { coche.trie(eau, rangs(c.item.answer)); return; } const b = pierres()[i]; if (b) { b.classList.add('is-miss'); b.disabled = true; } },
    done(c) {
      if (c.placed) {                                        /* il traverse la phrase, pierre après pierre, jusqu'à l'autre rive */
        clear(eau).append(...c.item.answer.map(t => h('span', { class: 'rv-pierre is-right' }, t)));
        const l = reduced() ? [] : pierres();
        [...l, loin].forEach((p, i) => later(() => { if (!l.length || l[0].isConnected) saute(pet, p, reduced, 320, p === loin ? 8 : 24); }, i * 360));      /* rien si la question suivante est déjà là */
        return;
      }
      /* la réponse change la phrase : le pronom passe devant le verbe, les deux idées sont reliées… (v2.26) */
      if (c.item.data.apres) clear(eau).append(...c.item.data.apres.map(g => h('span', { class: ['rv-pierre', c.item.kind === 'lien' && 'is-phrase'] }, F(g.t) + (g.p || ''))));
      if (c.item.data.dit) {                                 /* l'étiquette de chaque pierre est dans la question */
        const l = Object.keys(c.item.data.dit);
        for (const p of pierres()) p.disabled = true;
        for (const i of l) { const p = pierres()[i]; p.classList.remove('is-miss', 'is-on'); p.classList.add('is-right'); etiquete(p, c.item.data.dit[i]); }
        saute(pet, pierres()[l.at(-1)], reduced);
        return;
      }
      const it = c.item, i = it.ui === 'phrase' ? it.answer : it.data.tokens.findIndex(g => g.on), b = pierres()[i];
      for (const p of pierres()) p.disabled = true;
      b.classList.remove('is-miss', 'is-on');
      b.classList.add('is-right');
      if (it.kind === 'pronom') b.textContent = (i ? it.answer : capFirst(it.answer)) + (it.data.tokens[i].p || '');
      etiquete(b, etiquette(it));
      saute(pet, b, reduced);
    },
    leave() { if (loin.contains(pet)) return 0; ctx.audio.whoosh(); saute(pet, loin, reduced, 420, 8); return 440; }
  };
};

export default defineGame({ id: 'riviere', title: 'La Rivière des phrases', icon: '🏞️', axes: ['fr.constituants'], css: 'css/games/riviere.css' }, scene);
