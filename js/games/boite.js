/* ============ LA BOÎTE AUX NOMBRES — ma.nombres et ma.denombrer (CP → CM2) (v2.16, CDC v2 §6) ============
   Le compagnon porte le courrier. Une lettre : un nombre entendu, écrit en lettres, en morceaux ou à regarder rang par
   rang. Un colis : des paquets de 10, de 100, de 1 000 et des objets seuls à compter ou à comparer. L'adresse, c'est le bon
   nombre ; c'est juste : un coup de tampon, le courrier tombe dans la boîte et le drapeau se lève.
   Contenu : js/content/maths/nombres.js et denombrer.js ; déroulé : js/games/exercice.js. */

import { h, clear, fmtNum } from '../core/util.js';
import { defineGame } from './exercice.js';
import { OBJETS } from '../content/maths/denombrer.js';

const BOITE = `<svg viewBox="0 0 96 112" fill="none" stroke="#4a2c1a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" focusable="false">
<path d="M40,68H54V114H40Z" fill="#a9713f"/><g class="bo-drapeau"><path d="M80,50V20" stroke-width="4.400"/><path d="M80,19H95V31H80Z" fill="#ff6b6b"/></g>
<path d="M12,74V40C12,22 22,14 36,14H62C76,14 84,24 84,40V74Z" fill="#ffc93c"/><path d="M12,74V40C12,24 21,14 34,14C48,14 56,24 56,40V74Z" fill="#ffdc6b"/><path d="M19,38C20,28 25,22 33,21" stroke="#fff" stroke-width="3.400" opacity=".8"/>
<path d="M21,44H47V51H21Z" fill="#4a2c1a"/><path d="M19,43H49" stroke-width="4"/><path d="M27,60C31,64 37,64 41,60" stroke-width="2.200"/></svg>`;
const RANGS = [['milliers', 1000], ['centaines', 100], ['dizaines', 10], ['unites', 1]];

const scene = api => {
  const { ctx, F, reduced, replay } = api;
  const place = h('div', { class: 'bo-place' });
  const boite = h('div', { class: 'bo-boite', html: BOITE });
  const el = h('div', { class: 'ex-scene bo' }, place, h('div', { class: 'bo-sol ex-decor', 'aria-hidden': 'true' }, h('div', { class: 'bo-pet', html: ctx.petSVG(118, '') }), boite));

  const timbre = () => h('span', { class: 'bo-timbre', 'aria-hidden': 'true', html: ctx.petSVG(36, '', { view: 'portrait', shadow: false }) });
  const trou = r => h('b', { class: ['bo-trou', r && 'is-right'] }, r || '?');
  const lettre = (...n) => h('div', { class: 'bo-objet bo-lettre' }, timbre(), n);
  /* un paquet (10, 100, 1 000) ou un objet seul */
  const paquet = (objet, taille) => (taille === 1 ? h('span', { class: 'bo-seul' }, OBJETS[objet].emoji)
    : h('span', { class: 'bo-paquet is-' + taille }, h('i', null, OBJETS[objet].emoji), h('b', null, fmtNum(taille))));
  function tas(objet, q) {
    const groupes = q.ordre.map(k => { const [, t] = RANGS.find(r => r[0] === k); return h('div', { class: ['bo-groupe', t === 1 && q.rangees && 'is-rangs'] }, Array.from({ length: q[k] }, () => paquet(objet, t))); });
    const n = RANGS.reduce((s, [k]) => s + (q[k] || 0), 0);
    return h('div', { class: ['bo-tas', n > 9 && 'is-moyen', n > 15 && 'is-gros'], role: 'img', 'aria-label': q.texte }, groupes);
  }
  /* le nombre, avec le chiffre du rang (ou tout ce qui va jusqu'à lui) en couleur une fois la réponse trouvée */
  function nombre({ texte, rang, question }, r) {
    const p = h('p', { class: ['bo-nombre', texte.length > 8 && 'is-long'] }, texte);
    if (!r || !rang) return p;
    let i = texte.length, reste = String(rang).length;
    while (reste) if (/\d/.test(texte[--i])) reste--;
    const de = question === 'nombre' ? 0 : i;
    clear(p).append(texte.slice(0, de), h('b', { class: 'bo-rang' }, texte.slice(de, i + 1)), texte.slice(i + 1));
    return p;
  }
  const nom = (objet, n) => OBJETS[objet][1][0] + (n > 1 ? 's' : '');

  function pose(it, r) {
    const d = it.data, rep = it.ui === 'pave' ? h('p', { class: 'bo-rep' }, trou(r)) : null;
    switch (it.kind) {
      case 'dictee': return lettre(r ? h('p', { class: 'bo-mots' }, F(d.lettres)) : h('button', { type: 'button', class: 'bo-ecoute', 'aria-label': 'Réécouter le nombre', on: { click: replay } }, '🔊'), rep);
      case 'lettres': return lettre(h('p', { class: ['bo-mots', d.lettres.length > 44 && 'is-long'] }, F(d.lettres)), rep);
      case 'decomp': return lettre(h('p', { class: ['bo-mots', d.texte.length > 44 && 'is-long'] }, F(d.texte)), rep);
      case 'mots': case 'rang': return lettre(nombre(d, r), rep);
      case 'combien_de_paquets': return h('div', { class: 'bo-objet bo-colis' }, h('p', { class: 'bo-reste' }, fmtNum(d.n) + ' ' + OBJETS[d.objet].emoji), h('p', { class: 'bo-rep' }, paquet(d.objet, d.taille), ' × ', trou(r)));
      case 'comparer': return h('div', { class: 'bo-objet bo-duo' }, d.collections.map(q => h('div', { class: ['bo-colis', r && r === q.nom && 'is-right'] }, h('b', { class: 'bo-nom' }, q.nom), tas(d.objet, q))));
      default: return h('div', { class: 'bo-objet bo-colis' }, tas(d.objet, d), rep && h('p', { class: 'bo-rep' }, rep.firstChild, ' ' + nom(d.objet, it.answer)));
    }
  }
  const dresse = (it, r) => clear(place).appendChild(pose(it, r));
  return {
    el, target: boite,
    show(c) {
      boite.classList.remove('is-pleine');
      const o = dresse(c.item);
      if (!reduced()) ctx.motion.enter(o, { from: 'top', dur: 320 });
    },
    box(node) { place.querySelector('.bo-trou').replaceWith(node); },
    cols: c => (c.item.kind === 'comparer' ? 3 : 0),
    done(c) {
      const it = c.item, o = dresse(it, it.ui === 'pave' ? fmtNum(it.answer) : String(it.answer));
      const cachet = h('span', { class: 'bo-cachet', 'aria-hidden': 'true' }, '✓');
      o.appendChild(cachet);
      if (!reduced()) ctx.motion.pop(cachet, { scale: 1.5, dur: 320 });
    },
    leave() {
      const o = place.firstChild, a = o.getBoundingClientRect(), b = boite.getBoundingClientRect();
      ctx.audio.whoosh();
      if (b.width) boite.classList.add('is-pleine');
      const x = (b.width ? b.left + b.width * 0.36 : a.right) - a.left - a.width / 2, y = b.width ? b.top + b.height * 0.42 - a.top - a.height / 2 : 0;
      o.animate([{ transform: 'none' }, { transform: `translate(${x * 0.55}px, ${Math.min(y * 0.3, 0) - 34}px) scale(.62)`, offset: 0.45 }, { transform: `translate(${x}px, ${y}px) scale(.12)`, opacity: b.width ? 1 : 0 }], { duration: 460, easing: 'ease-in', fill: 'forwards' });
      return 560;
    }
  };
};

export default defineGame({ id: 'boite', title: 'La Boîte aux nombres', icon: '📮', axes: ['ma.nombres', 'ma.denombrer'], css: 'css/games/boite.css' }, scene);
