/* ============ LE TRAIN DES SONS — fr.phono, fr.lettres (CP), fr.decodage, fr.ecrire_syll (CE1) (v2.15, CDC v2 §6) ============
   Le compagnon conduit une petite locomotive ; chaque wagon porte un morceau de mot. Le panneau de la gare montre (ou fait
   entendre) le mot, l'enfant trouve ce qui va dans les wagons ; c'est juste : les wagons se remplissent, le mot est redit,
   et le train part. Toucher le panneau = réécouter. Contenu : js/content/fr/sons.js ; déroulé : js/games/exercice.js.
   La locomotive est à gauche : on lit les wagons dans le sens de la lecture. */

import { h, clear } from '../core/util.js';
import { defineGame } from './exercice.js';
import { MOT } from '../content/fr/sons.js';

const IN_MS = 720, OUT_MS = 640;

/* ce que porte chaque wagon ; state : 'ask' | 'done'. { t } texte ('' = à trouver), { img } image, { son } à écouter, rest : le
   reste du mot, on : le wagon cherché, tap : on peut le toucher, n : son numéro */
export function carsOf({ kind, data, answer }, state = 'ask', placed = []) {
  const m = data.mot, done = state === 'done', vide = { t: '' };
  const trouve = t => (done ? { t, on: true } : vide);
  switch (kind) {
    case 'compte': return done ? m.syl.map(t => ({ t })) : [vide];
    case 'fusion': return m.syl.map((t, i) => (done ? { t } : { son: m.son[i], tap: true }));
    case 'place': return m.syl.map((t, i) => ({ ...(done ? { t, on: i === answer } : vide), n: i + 1, tap: !done }));
    case 'casse': return [{ t: data.texte }, trouve(answer)];
    case 'initiale': return [trouve(answer), { t: m.w.slice(1), rest: true }];
    case 'trou': return [{ t: data.trou[0], rest: true }, trouve(answer), { t: data.trou[2], rest: true }].filter((w, i) => i === 1 || w.t);
    case 'lire': return [done ? { img: m.img, on: true } : vide];
    case 'syllabe': case 'ordre': {
      const cases = answer.map((t, i) => (done ? { t } : placed[i] !== null && placed[i] !== undefined ? { t: data.tuiles[placed[i]], tap: true } : vide));
      return data.reste ? [...cases, { t: data.reste, rest: true }] : cases;
    }
    default: return [done && MOT[answer] && kind !== 'trouver' ? { img: MOT[answer].img, on: true } : trouve(answer)];   /* debut, fin, son, nom, trouver */
  }
}

/* locomotive (regard à gauche) : aplats, contour brun, la fenêtre de la cabine reçoit le compagnon (.tr-driver) */
const wheel = (x, y, r) => `<g class="tr-wheel" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="#5b6b86"/><path d="M${x - r + 2.5},${y}H${x + r - 2.5}M${x},${y - r + 2.5}V${y + r - 2.5}" stroke="#dbe4f3" stroke-width="2"/><circle cx="${x}" cy="${y}" r="2.6" fill="#ffc93c" stroke-width="1.4"/></g>`;
const LOCO = `<svg viewBox="0 0 124 104" fill="none" stroke="#4a2c1a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" focusable="false" aria-hidden="true">
<g class="tr-smoke" stroke="none" fill="#fff"><circle cx="31" cy="12" r="8"/><circle cx="42" cy="4" r="10"/><circle cx="58" cy="-2" r="12"/></g>
<path d="M12,72L2,92H24V72Z" fill="#ffc93c"/><path d="M9,86H24" stroke-width="2"/>
<path d="M24,22H38L36,42H26Z" fill="#5b6b86"/><rect x="20" y="15" width="22" height="8" rx="3" fill="#ffc93c"/>
<path d="M46,42C46,30 62,30 62,42Z" fill="#ffc93c"/>
<path d="M22,40H74V76H22C6,76 6,40 22,40Z" fill="#ff6b6b"/><path d="M14,46C18,43 22,43 28,43H72" stroke="#fff" stroke-width="3" opacity=".5"/><path d="M40,40V76M56,40V76" stroke="#ffc93c" stroke-width="3.4"/>
<circle cx="13" cy="55" r="5.5" fill="#fff3b8"/>
<path d="M70,20H114V78H70Z" fill="#2f9e8f"/><path d="M104,20H114V78H104Z" fill="#4a2c1a" opacity=".14" stroke="none"/><rect x="76" y="27" width="32" height="30" rx="7" fill="#d9f3ff"/>
<path d="M64,20C64,12 72,11 78,11H108C114,11 121,12 121,20Z" fill="#ff6b6b"/>
<path d="M10,76H118V84H10Z" fill="#8a5a3c"/><path d="M118,80H124" stroke-width="4"/>
${wheel(34, 91, 10)}${wheel(60, 91, 10)}${wheel(96, 89, 12)}<path class="tr-rod" d="M34,91H60" stroke="#ffc93c" stroke-width="4"/></svg>`;

const scene = api => {
  const { ctx, reduced, later, onSlot, replay, say } = api;
  const pic = h('span', { class: 'tr-pic' });
  const ear = h('span', { class: 'tr-ear', 'aria-hidden': 'true' }, '🔊');
  const card = h('button', { type: 'button', class: 'tr-card', on: { click: replay } }, pic, ear);
  const cars = h('div', { class: 'tr-cars', role: 'group', 'aria-label': 'Les wagons' });
  const driver = h('span', { class: 'tr-driver', html: ctx.petSVG(44, '', { view: 'portrait', shadow: false }) });
  const loco = h('div', { class: 'tr-loco', 'aria-hidden': 'true', html: LOCO });
  loco.appendChild(driver);
  const train = h('div', { class: 'tr-train' }, loco, cars);
  const el = h('div', { class: 'tr' }, h('div', { class: 'tr-land', 'aria-hidden': 'true' }), h('div', { class: 'tr-sign' }, card), h('div', { class: 'tr-track' }, train));

  /* le train roule : roues et fumée pendant ms */
  let rollT = 0;
  const roll = (from, to, ms, easing) => {
    if (reduced()) return;
    train.classList.add('is-rolling');
    clearTimeout(rollT);
    rollT = later(() => train.classList.remove('is-rolling'), ms);
    train.animate([{ transform: `translateX(${from})` }, { transform: `translateX(${to})` }], { duration: ms, easing, fill: to === '0' ? 'none' : 'forwards' });
  };
  /* un long mot dépasse la scène (« té » + « lévision ») : le train entier rétrécit, rien n'est coupé */
  const fit = () => { train.style.zoom = ''; const w = loco.offsetWidth + 4 + cars.scrollWidth; if (w > train.clientWidth) train.style.zoom = train.clientWidth / w; };
  const ro = new ResizeObserver(fit);
  ro.observe(el);
  function draw(c, state, pop) {
    const list = carsOf(c.item, state, c.placed || []);
    clear(cars);
    cars.dataset.n = String(list.length);
    train.classList.toggle('is-long', list.length > 3);
    list.forEach((w, i) => {
      const cls = ['tr-car', 'c' + (i % 4), w.t === '' && 'is-empty', w.rest && 'is-rest', w.on && 'is-on', w.img && 'is-img'];
      const body = w.img ? w.img : w.son ? '🔊' : w.t || '?';
      const label = w.son ? 'Écouter le wagon ' + (i + 1) : w.t === '' ? 'Wagon ' + (i + 1) + ', vide' : null;
      const b = w.tap
        ? h('button', { type: 'button', class: cls, 'aria-label': label, on: { click: () => (w.son ? say([{ t: w.son + '.', c: true }], c.item.say) : onSlot(i)) } }, body)
        : h('span', { class: cls, role: label ? 'img' : null, 'aria-label': label }, body);
      if (w.n) b.appendChild(h('small', { 'aria-hidden': 'true' }, String(w.n)));
      cars.appendChild(b);
      if (!reduced() && (pop === true || pop === i)) ctx.motion.pop(b, { scale: 1.14, dur: 320, delay: pop === true ? i * 130 : 0 });
    });
    fit();
  }
  /* son coupé : le mot s'écrit sous l'image, sauf là où il donnerait la réponse (lettres, lecture) */
  const said = c => (c.muet && c.item.axis === 'fr.phono' ? 'tr-choice-w' : 'sr-only');
  /* le panneau : l'image du mot, le mot écrit (tint : ses syllabes en deux couleurs), la grande lettre, ou 🔊 */
  function sign(c, look, tint = false) {
    const m = c.item.data.mot;
    clear(pic);
    pic.className = 'tr-pic is-' + look;
    if (look === 'image') pic.append(m.img, h('span', { class: said(c) }, m.w));
    else if (look === 'mot') pic.append(...(tint ? m.syl.map((s, i) => h('b', { class: i % 2 ? 'b' : 'a' }, s)) : [m.w]));
    else pic.append(look === 'lettre' ? c.item.data.texte : '👂');
    ear.hidden = c.muet;
    card.disabled = c.muet;
    card.setAttribute('aria-label', look === 'mot' ? m.w : look === 'lettre' ? c.item.data.texte : 'Réécouter');
  }
  return {
    el, target: cars,
    show(c) { sign(c, c.item.data.look); draw(c, 'ask'); for (const a of train.getAnimations()) a.cancel(); roll('108%', '0', IN_MS, 'cubic-bezier(.16, .8, .3, 1)'); },
    fill(c, k) { draw(c, 'ask', k); },
    hint(c) { if (c.item.kind === 'lire') sign(c, 'mot', true); },
    miss(c, i) { const b = cars.children[i]; if (b) { b.classList.add('is-miss'); b.disabled = true; } },
    done(c) { if (c.item.data.look === 'oreille' && c.item.data.mot) sign(c, 'image'); draw(c, 'done', true); },
    label(x, c) { return x.mot ? h('span', { class: 'tr-choice' }, h('span', { class: 'tr-choice-img', 'aria-hidden': 'true' }, x.mot.img), h('span', { class: said(c) }, x.label)) : null; },
    destroy() { ro.disconnect(); },
    leave() { ctx.audio.whoosh(); roll('0', '-112%', OUT_MS, 'cubic-bezier(.6, 0, .9, .5)'); return OUT_MS - 40; }
  };
};

export default defineGame({ id: 'train', title: 'Le Train des sons', icon: '🚂', axes: ['fr.phono', 'fr.lettres', 'fr.decodage', 'fr.ecrire_syll'], css: 'css/games/train.css' }, scene);
