/* ============ LES LETTRES ENVOLÉES — fr.ortho (CP → CM2) (v2.20, CDC v2 §6) ============
   Au jardin, un mot sèche sur la corde à linge, une lettre par linge. L'enfant le regarde aussi longtemps qu'il veut ; puis le vent
   emporte les lettres et les mélange, et il les remet dans l'ordre (la « copie différée » de l'école : elle marche sans aucune voix).
   Après une erreur, il retourne au modèle : le mot revient, les lettres à mieux regarder en jaune, et le vent n'emporte que celles-là.
   Aussi : un mot seulement entendu, un mot à trou, un petit mot à choisir sur un grand drap. Un mot faux n'est jamais écrit : dans
   un mot à trou, la case reste vide et le mauvais choix ne se voit que sur son bouton.
   Contenu : js/content/fr/ortho.js ; déroulé : js/games/exercice.js. */

import { h, clear } from '../core/util.js';
import { defineGame } from './exercice.js';

const TRAIT = 'fill="none" stroke="#4a2c1a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" focusable="false" aria-hidden="true"';
/* un linge s'étire à la taille voulue : une lettre, ou toute une phrase (le drap) */
const LINGE = `<svg viewBox="0 0 60 76" preserveAspectRatio="none" ${TRAIT}><path class="ev-toile" d="M4,4C18,9 42,9 56,4L58,68C50,75 40,67 30,71C20,75 10,67 2,72Z"/><path class="ev-pli" d="M15,10C14,28 17,46 14,66M45,10C46,30 43,46 47,66"/></svg>`;
/* la corde pend de 10 px au milieu ; chaque linge descend d'autant (pose) */
const FIL = `<svg viewBox="0 0 100 16" preserveAspectRatio="none" ${TRAIT}><path d="M0,2Q50,22 100,2" stroke-width="5.6"/><path d="M0,2Q50,22 100,2" stroke="#fff3d6" stroke-width="2.2"/></svg>`;
const NUAGE = `<svg viewBox="0 0 92 56" ${TRAIT}><path d="M20,49C4,49 2,31 15,28C13,12 34,6 42,16C52,3 74,10 71,26C88,27 88,49 71,49Z" fill="#fff"/><path d="M24,49C14,49 8,43 8,37C16,45 60,46 82,37C82,44 78,49 71,49Z" fill="#cfe6f7" stroke="none"/><path d="M30,28q4.500,-5 9,0M52,28q4.500,-5 9,0"/><g fill="#ffb8c9" stroke="none"><circle cx="28" cy="36" r="5"/><circle cx="63" cy="36" r="5"/></g><ellipse class="ev-bouche" cx="45.500" cy="37" rx="4.500" ry="3.800" fill="#ff8a80"/></svg>`;
const VENT = `<svg class="ev-vent" viewBox="0 0 220 90" ${TRAIT}><g stroke="#fff" stroke-width="5"><path d="M4,26H150C176,26 178,4 160,4C148,4 146,18 156,19"/><path d="M26,48H204"/><path d="M10,68H128C150,68 152,88 136,88C126,88 125,77 133,76"/></g></svg>`;
const PANIER = `<svg viewBox="0 0 92 62" ${TRAIT}><path d="M12,30C10,16 24,10 33,18C38,6 56,6 60,17C70,9 84,16 80,30Z" fill="#fffdf6"/><path d="M33,18C35,22 35,26 34,30M60,17C58,21 58,26 59,30" stroke-width="1.8" opacity=".5"/><path d="M8,29H84L77,56C76,59 75,60 72,60H20C17,60 16,59 15,56Z" fill="#e6b26c"/><path d="M12,41H80M15,51H77M28,33L31,59M46,33V59M64,33L61,59" stroke="#bd8142" stroke-width="2.2"/><rect x="4" y="25" width="84" height="10" rx="5" fill="#d9a05b"/></svg>`;
/* l'indice parle de la lettre d'à côté : la montrer (rang par rapport au trou) */
const VOISINS = { mbp: [1], c: [1], g: [1], s: [-1, 1] };

const scene = api => {
  const { ctx, reduced, later, onSlot, replay } = api, M = ctx.motion;
  const linges = h('div', { class: 'ev-linges', role: 'group' });
  const nuage = h('div', { class: 'ev-nuage', 'aria-hidden': 'true', html: NUAGE + VENT });
  const pet = h('div', { class: 'ev-pet', 'aria-hidden': 'true', html: ctx.petSVG(118, '') });
  const panier = h('button', { type: 'button', class: 'ev-panier', 'aria-label': 'Reprendre la dernière lettre', html: PANIER, on: { click: e => rends(pile.at(-1), e) } }, h('span', { 'aria-hidden': 'true' }, '↶'));
  const bulle = h('button', { type: 'button', class: 'ev-bulle', on: { click: replay } });
  const el = h('div', { class: 'ex-scene ev' }, nuage, h('div', { class: 'ev-fil', 'aria-hidden': 'true', html: FIL }), linges, h('div', { class: 'ev-bas' }, pet, panier, bulle));

  /* pile : les cases que l'enfant vient de remplir, dans l'ordre ; il peut les reprendre (celles que l'erreur a laissées en place, non) */
  let cours = null, pile = [], essais = 0;
  function rends(i, e) {
    const c = cours, j = c.placed[i], avant = pile, clavier = e.currentTarget.matches(':focus-visible');
    pile = pile.filter(x => x !== i);
    onSlot(i);                                    /* → fill(c) */
    if (c.placed[i] !== null) pile = avant;       /* trop tard : la réponse est partie */
    else if (clavier) c.tiles[j].focus();
  }

  /* étend des linges { t: une ou plusieurs lettres, '' = case vide, cls, clic } ; place : leur nombre, en largeurs de linge */
  function pose(liste, place, nom) {
    const pas = Math.min(0.19, 0.92 / place);
    clear(linges);
    linges.style.setProperty('--n', place);
    linges.setAttribute('aria-label', nom);
    liste.forEach(({ t, cls, clic }, i) => {
      const x = (i - (liste.length - 1) / 2) * pas, noeud = h(clic ? 'button' : 'span', {
        ...(clic ? { type: 'button', 'aria-label': 'Reprendre ' + t, on: { click: clic } } : t ? {} : { role: 'img', 'aria-label': 'Case vide' }),
        class: ['ev-linge', !t && 'is-vide', cls], style: `--y:${(10 - 40 * x * x).toFixed(1)}px`, 'data-case': t, html: LINGE
      }, h('i', { class: 'ev-pince' }), h('b', null, t || (cls ? '?' : '')));
      linges.append(noeud);
    });
  }
  /* un mot à remettre en ordre : ce que l'enfant a déjà posé, ou le mot entier avec ses rangs en jaune (là où l'on hésite) */
  function mot(c, jaunes) {
    const { answer, data } = c.item;
    pose(answer.map((a, i) => ({ t: jaunes ? a : data.tuiles[c.placed[i]] || '', cls: jaunes && jaunes.includes(i) && 'is-fort', clic: pile.includes(i) && (e => rends(i, e)) })), answer.length, jaunes ? 'Le mot : ' + data.mot : 'Le mot sur la corde');
    panier.disabled = !pile.length;
  }
  /* un mot à trou : la case cherchée a toujours la même largeur, elle ne dit pas combien de lettres manquent */
  function troue(c, r = '') {
    const { mot: m, trou: [a, b] } = c.item.data, lettre = t => ({ t });
    pose([...[...m.slice(0, a)].map(lettre), { t: r, cls: 'is-cherche' }, ...[...m.slice(b)].map(lettre)], m.length - (b - a) + Math.max(1.7, b - a), 'Le mot sur la corde');
    linges.style.setProperty('--trou', r ? Math.max(1.7, b - a) : 1.7);
  }
  /* la phrase et sa case ; « l’ », un point ou un « ! » ne se séparent jamais d'elle en fin de ligne */
  function phrase({ before, after }, r) {
    const a = /[^ ]*$/.exec(before)[0], b = /^[^ ]*/.exec(after)[0];
    return h('span', { class: 'ev-phrase' }, before.slice(0, before.length - a.length), h('span', { class: 'ev-colle' }, a, h('b', { class: ['ev-trou', r && 'is-plein'] }, r || '…'), b), after.slice(b.length));
  }
  /* un petit mot à choisir : la phrase est écrite sur un grand drap */
  function drap(c, r) {
    linges.setAttribute('aria-label', 'La phrase');
    clear(linges).append(h('button', { type: 'button', class: 'ev-drap', disabled: c.muet || !!r, on: { click: replay }, html: LINGE }, [1, 2, 3, 4].map(() => h('i', { class: 'ev-pince' })), phrase(c.item.data.phrase, r)));
  }
  /* ce que dit le compagnon : le dessin du mot, ou la phrase où il manque ; le toucher fait tout redire */
  function parle(c, r) {
    const { kind, data: { img, phrase: p } } = c.item, dicte = kind === 'dicte';
    bulle.hidden = kind === 'homophone';
    bulle.disabled = c.muet || !!r;                /* la réponse est là : plus rien à redire */
    clear(bulle).append(...[!c.muet && !r && h('span', { class: 'ev-oreille', 'aria-hidden': 'true' }, '🔊'), !dicte && img && h('span', { class: 'ev-image' }, img),
      p.before + p.after && !(img && kind === 'envol') && phrase(p, r)].filter(Boolean));
  }
  const ecris = (c, r) => (c.item.kind === 'homophone' ? drap(c, r) : c.item.kind === 'trou' ? troue(c, r) : mot(c, r && c.item.data.fort));
  const tombe = () => { if (!reduced()) M.stagger(linges.children, b => M.enter(b, { from: 'top', dur: 260 }), 40); };

  /* le mot entier, aussi longtemps que l'enfant veut ; les tuiles attendent, invisibles, à leur place : rien ne bouge quand elles arrivent */
  function regarde(oui) {
    el.classList.toggle('is-intro', oui);
    el.closest('.ex').classList.toggle('is-regard', oui);
  }
  function regard(c) {
    mot(c, c.tries ? c.placed.flatMap((j, i) => (j === null ? [i] : [])) : c.item.data.fort);
    tombe();
    regarde(true);
    const bouton = h('button', { type: 'button', class: 'btn big ex-passer ev-vu', on: { click: () => { if (cours === c && c.state === 'ask') souffle(c, bouton); } } }, 'J’ai bien regardé 💨');
    later(() => {                                 /* après les tuiles (exercice.js, input) */
      if (cours !== c) return;
      el.closest('.ex').querySelector('.ex-pad').append(bouton);
      if (c.tries) bouton.focus({ preventScroll: true });
    }, 0);
  }

  /* le vent souffle : chaque lettre vole de son linge jusqu'à sa tuile ; celles en trop viennent du nuage */
  function souffle(c, bouton) {
    const clavier = bouton.matches(':focus-visible'), depart = [...linges.children].map(x => x.getBoundingClientRect()), ciel = nuage.getBoundingClientRect(), pris = new Set();
    c.placed.forEach((j, i) => { if (j !== null) pris.add(i); });      /* les lettres déjà bien placées tiennent bon */
    bouton.remove();
    regarde(false);
    mot(c);
    c.t0 = performance.now();                     /* le temps de réponse part d'ici ; un double appui ne touche pas la tuile qui arrive (exercice.js) */
    ctx.audio.whoosh();
    ctx.announce('Le vent a mélangé les lettres.');
    if (clavier) c.tiles.find(t => !t.disabled).focus();
    if (reduced()) return;
    nuage.classList.add('is-souffle');
    later(() => nuage.classList.remove('is-souffle'), 1100);
    c.tiles.forEach((tuile, i) => {
      if (tuile.disabled) return;
      const k = c.item.answer.findIndex((a, j) => a === c.item.data.tuiles[i] && !pris.has(j)), a = depart[k] || ciel, z = tuile.getBoundingClientRect();
      pris.add(k);
      const x = a.left + a.width / 2 - z.left - z.width / 2, y = a.top + a.height / 2 - z.top - z.height / 2, tour = (i % 2 ? 1 : -1) * (14 + 5 * (i % 3));
      const T = (u, v, r) => ({ transform: `translate(${u}px, ${v}px) rotate(${r}deg)` });
      tuile.animate([{ ...T(x, y, 0), easing: 'cubic-bezier(.3, 0, .6, 1)' }, { ...T(x * 0.45, y - 26, tour), offset: 0.45, easing: 'cubic-bezier(.4, 0, .3, 1)' }, T(0, 0, 0)], { duration: 820 + 40 * i, fill: 'backwards' });
    });
  }

  return {
    el, target: linges,
    show(c) {
      cours = c; pile = []; essais = 0;
      c.modele = c.item.ui === 'tuiles' && !c.suite && (c.item.kind === 'envol' || c.muet);      /* un mot qu'on a le droit de regarder */
      el.dataset.kind = c.item.kind;
      panier.disabled = true;
      parle(c);
      if (c.modele) { regard(c); return; }
      regarde(false);
      ecris(c);
      tombe();
    },
    fill(c, k) {
      if (k >= 0) pile.push(k);
      else if (c.tries !== essais) {              /* une erreur : les lettres bien placées restent pour de bon */
        essais = c.tries; pile = [];
        if (c.modele) { regard(c); return; }
      }
      mot(c);
      if (k >= 0 && !reduced()) M.pop(linges.children[k], { scale: 1.16, dur: 300 });
    },
    hint(c) {
      const trou = linges.querySelector('.is-cherche');
      if (trou) for (const d of VOISINS[c.item.notion.split('.').pop()] || []) (d > 0 ? trou.nextSibling : trou.previousSibling)?.classList.add('is-voisin');
    },
    done(c) {
      pile = [];
      regarde(false);
      parle(c, c.item.data.mot);
      ecris(c, c.item.ui === 'tuiles' ? c.item.data.mot : c.item.answer);
      if (reduced()) return;
      M.stagger(linges.children, b => M.pop(b, { scale: 1.1, dur: 320 }), 45);
      M.pop(pet, { scale: 1.08 });
    }
  };
};

export default defineGame({ id: 'envolees', title: 'Les Lettres envolées', icon: '🎈', axes: ['fr.ortho'], css: 'css/games/envolees.css' }, scene);
