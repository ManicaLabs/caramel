/* ============ LE CARNET DU RANCH — ma.donnees (CP → CM2) (v2.22, CDC v2 §4.1) ============
   La page d'un carnet à spirale : le compagnon y note tout ce qui se compte au ranch. Un tableau, un graphique en barres, une courbe, un
   diagramme en rond, une roue ou un sac de billes, et une seule chose à faire : toucher, monter une barre, placer un point, choisir ou taper.
   Le graphique est en HTML : il prend toute la place, et ses mots gardent leur taille sur le plus petit téléphone.
   Couleurs : jamais seules (le nom ou l'initiale est toujours écrit).
   Contenu : js/content/maths/donnees.js ; déroulé : js/games/exercice.js. */

import { h, clear, fmtNum } from '../core/util.js';
import { fraction } from './scene.js';
import { defineGame, sansElan } from './exercice.js';

const TRAIT = '#4a2c1a', TEINTES = ['#ff8a73', '#5aa9ff', '#6ccb6a', '#ffc93c', '#a88bea'];
const COULEUR = { rouge: '#ff6b6b', bleu: '#5aa9ff', vert: '#5fc46a', jaune: '#ffd24a' };
const svg = (box, corps, plus = '') => `<svg viewBox="${box}" fill="none" stroke="${TRAIT}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" focusable="false" aria-hidden="true" ${plus}>${corps}</svg>`;

/* ================= DESSINS (fonctions pures, relues par tests/donnees.test.mjs) ================= */
const n1 = x => String(+x.toFixed(2)), pt = (t, r) => [100 + r * Math.sin(2 * Math.PI * t), 100 - r * Math.cos(2 * Math.PI * t)];
/* un rond de rayon 94 coupé en parts (fractions du tour) ; dans(i, x, y) : ce qui s'écrit au milieu de chaque part */
export function rond(parts, couleurs, dans = () => '', vise = []) {
  let t = 0;
  return parts.map((p, i) => {
    const [x1, y1] = pt(t, 94), [x2, y2] = pt(t + p, 94), [mx, my] = pt(t + p / 2, p > 0.6 ? 40 : 60);
    t += p;
    const forme = p > 0.999 ? '<circle cx="100" cy="100" r="94"' : `<path d="M100,100L${n1(x1)},${n1(y1)}A94,94 0 ${p > 0.5 ? 1 : 0} 1 ${n1(x2)},${n1(y2)}Z"`;
    return `${forme} fill="${couleurs[i]}" class="ca-part${vise.includes(i) ? ' est-vise' : ''}"/>` + dans(i, mx, my);
  }).join('');
}
const ecrit = (x, y, t, taille = 22) => `<text x="${n1(x)}" y="${n1(y)}" dy=".36em" font-size="${taille}">${t}</text>`;
const disque = (d, vise) => svg('0 0 200 200', rond(d.serie.map(s => s.part), TEINTES, (i, x, y) => ecrit(x, y, d.serie[i].img, d.serie[i].part < 0.15 ? 24 : 32), vise));
const petitRond = parts => svg('0 0 200 200', rond(parts, TEINTES));
/* la roue : des parts pareilles, chacune avec l'initiale de sa couleur (on ne les confond pas quand on voit mal les couleurs) */
export const roue = parts => svg('0 0 200 214', `<g transform="translate(0 14)"><g class="ca-tourne">${rond(parts.map(() => 1 / parts.length), parts.map(p => COULEUR[p]), (i, x, y) => ecrit(x, y, parts[i][0].toUpperCase(), 21))}<circle cx="100" cy="100" r="11" fill="#fffdf6"/></g></g><path d="M86,3H114L100,31Z" fill="#fffdf6"/>`);
const FORMES = { rond: '<circle cx="20" cy="20" r="15"', carré: '<rect x="6" y="6" width="28" height="28" rx="2"', triangle: '<path d="M20,5L36,34H4Z"', cœur: '<path d="M20,35C6,25 3,18 5,11C8,3 17,4 20,11C23,4 32,3 35,11C37,18 34,25 20,35Z"' };
export const figure = ([forme, couleur]) => svg('0 0 40 40', `${FORMES[forme]} fill="${COULEUR[couleur]}"/>`, 'class="ca-figure"');

/* ================= SCÈNE ================= */
const scene = api => {
  const { ctx, F } = api;
  const titre = h('h3', { class: 'ca-titre' }), place = h('div', { class: 'ca-place' });
  const pet = h('div', { class: 'ca-pet', 'aria-hidden': 'true', html: ctx.petSVG(90, '', { shadow: false }) });
  const el = h('div', { class: 'ex-scene ca' }, h('i', { class: 'ca-spirale', 'aria-hidden': 'true' }), h('div', { class: 'ca-tete' }, titre, pet), place);
  let it = null, haut = 0, cadre = null, tenue = false;
  const geste = () => it.ui === 'geste', pc = v => n1(100 * v / it.data.max) + '%';

  /* ---------- barres et courbes : un axe, des colonnes, un nom sous chacune ---------- */
  function graphique(d) {
    const courbe = d.dessin === 'courbe', crans = Array.from({ length: d.max / d.pas + 1 }, (_, i) => i * d.pas);
    const val = i => (i === d.trou ? haut : d.serie[i].v), x = i => (i + 0.5) * 100 / d.serie.length;
    const col = (s, i) => {
      const trou = i === d.trou, dit = `${s.nom} : ${trou ? 'à placer' : fmtNum(s.v)}`, corps = h('i', { class: courbe ? 'ca-point' : ['ca-barre', d.cubes && 'est-cubes'], style: `--v:${pc(val(i))};--n:${val(i)};--c:${TEINTES[i % TEINTES.length]}` });
      if (it.ui === 'wagon' && i !== d.depart) return h('button', { type: 'button', class: 'ca-col', 'data-rang': i, 'aria-label': dit, on: { click: () => api.onSlot(i) } }, corps);
      if (trou && geste()) return h('div', { class: 'ca-col est-trou', role: 'slider', tabindex: 0, 'data-rang': i, 'aria-label': s.nom, 'aria-valuemin': 0, 'aria-valuemax': d.max, 'aria-valuenow': 0, on: { keydown: touche } }, corps);
      return h('div', { class: ['ca-col', i === d.depart && 'est-depart'], role: 'img', 'data-rang': i, 'aria-label': dit }, corps);
    };
    /* la courbe s'arrête au point qui manque : elle le rejoint quand il est placé */
    const trait = courbe ? h('div', { class: 'ca-trait', html: svg('0 0 100 100', '<polyline vector-effect="non-scaling-stroke"/>', 'preserveAspectRatio="none"') }) : '';
    cadre = h('div', { class: 'ca-cadre' }, crans.map(v => h('i', { class: 'ca-ligne', style: 'bottom:' + pc(v) })), trait, h('div', { class: 'ca-cols' }, d.serie.map(col)));
    if (geste()) cadre.addEventListener('pointerdown', e => { if (!api.actif() || e.button) return; tenue = true; cadre.setPointerCapture(e.pointerId); vise(e); });
    if (geste()) { cadre.addEventListener('touchmove', sansElan); cadre.addEventListener('pointermove', e => { if (tenue) vise(e); }); for (const t of ['pointerup', 'pointercancel']) cadre.addEventListener(t, () => { tenue = false; }); }
    /* les noms, aussi gros que la colonne le permet */
    const long = Math.max(...d.serie.map(s => s.nom.length));
    return h('div', { class: ['ca-graph', courbe && 'est-courbe', geste() && 'est-geste'] },
      h('div', { class: ['ca-axe', crans.length > 8 && 'est-serre'], 'aria-hidden': 'true' }, crans.map(v => h('span', { style: 'bottom:' + pc(v), 'data-v': v }, fmtNum(v))), h('b', { class: 'ca-large' }, fmtNum(d.max)), d.unite && h('em', null, d.unite)), cadre,
      h('div', { class: 'ca-noms', 'aria-hidden': 'true', style: `--t:${n1(135 / (long * d.serie.length))}cqw` }, d.serie.map(s => h('span', null, s.img && h('i', null, s.img), h('b', null, s.nom)))), d.abscisse && h('div', { class: 'ca-abscisse' }, d.abscisse));
    function touche(e) {
      const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); monte(haut + k * d.cran); }
    }
    function vise(e) { const b = cadre.getBoundingClientRect(); monte(Math.round((b.bottom - e.clientY) / b.height * d.max / d.cran) * d.cran); }
  }
  function relie(fini) {
    const d = it.data, l = place.querySelector('polyline');
    if (!l) return;
    l.setAttribute('points', d.serie.map((s, i) => [i, i === d.trou ? haut : s.v]).filter(([i, v]) => fini || i !== d.trou || v).map(([i, v]) => `${n1((i + 0.5) * 100 / d.serie.length)},${n1(100 - 100 * v / d.max)}`).join(' '));
  }
  function monte(v, muet) {
    const d = it.data, x = Math.max(0, Math.min(d.max, v));
    if ((!muet && !api.actif()) || x === haut) return;
    haut = x;
    const c = place.querySelector('.est-trou'), b = c.firstChild;
    b.style.setProperty('--v', pc(x)); b.style.setProperty('--n', x);
    c.setAttribute('aria-valuenow', x);
    c.classList.toggle('est-pose', x > 0);
    relie();
    if (!muet) ctx.audio.tap();
  }
  /* le trait qui va de la barre (ou du point) jusqu'au nombre de l'axe */
  function guide(i, fini) {
    const d = it.data, v = d.serie[i].v, n = d.serie.length;
    cadre.append(h('i', { class: ['ca-guide', fini && 'est-fini'], style: `bottom:${pc(v)};width:${n1((i + 0.5) * 100 / n)}%` }));
    if (d.dessin === 'courbe') cadre.append(h('i', { class: ['ca-guide est-haut', fini && 'est-fini'], style: `left:${n1((i + 0.5) * 100 / n)}%;height:${pc(v)}` }));
  }

  /* ---------- à compter : toucher une image la marque, pour n'en oublier aucune ---------- */
  const tas = l => h('div', { class: 'ca-tas', role: 'img', 'aria-label': 'À compter : ' + l.join(' '), on: { click: e => { const s = e.target.closest('span'); if (s && api.actif()) { s.classList.toggle('est-vu'); ctx.audio.tap(); } } } }, l.map(x => h('span', null, x)));

  /* ---------- tableaux ---------- */
  function tableau(t, fini) {
    const sur = (r, c) => t.vise.some(([a, b]) => a === r && b === c), dedans = (x, r, c) => (t.trou && t.trou[0] === r && t.trou[1] === c && !fini ? h('b', { class: 'ca-trou' }, '?') : t.formes ? h('span', { html: figure(x) }, h('span', { class: 'sr-only' }, x.join(' '))) : t.cache && !fini ? '' : [fmtNum(x), t.unite && ' ' + t.unite]);
    const coin = t.rows.length > 1 || !t.teintes;
    return h('table', { class: ['ca-table', t.formes && 'est-formes', `a-${t.cols.length}`] }, h('thead', null, h('tr', null, coin ? h('td') : '', t.cols.map((c, j) => h('th', { scope: 'col', 'data-c': j }, t.formes ? [h('span', { 'aria-hidden': 'true', html: svg('0 0 40 40', `${FORMES[c]} fill="#fffdf6"/>`, 'class="ca-figure"') }), h('span', { class: 'sr-only' }, c)] : t.teintes ? [h('i', { class: 'ca-puce', style: '--c:' + TEINTES[j] }), c] : c)))),
      h('tbody', null, t.cases.map((l, r) => h('tr', null, coin ? h('th', { scope: 'row', 'data-r': r }, t.formes ? [h('i', { class: 'ca-puce', style: '--c:' + COULEUR[t.rows[r]] }), t.rows[r]] : t.rows[r]) : '', l.map((x, c) => h('td', { class: [t.rows[r] === 'Total' || t.cols[c] === 'Total' ? 'est-total' : '', fini && sur(r, c) && 'est-juste'], 'data-case': r + '.' + c }, dedans(x, r, c)))))));
  }
  /* à l'aide : la ligne et la colonne s'allument */
  function eclaire(t) {
    for (const [r, c] of t.vise) for (const s of [`[data-r="${r}"]`, `[data-c="${c}"]`, ...(t.vise.length > 1 ? [`[data-case="${r}.${c}"]`] : [])]) { const n = place.querySelector(s); if (n) n.classList.add('est-vise'); }
  }

  /* ---------- diagramme en rond : la légende porte les noms, et les fractions quand elles sont données ---------- */
  const legende = (d, fini) => h('ul', { class: 'ca-legende' }, d.serie.map((s, i) => h('li', { class: fini && d.vise.includes(i) && 'est-juste' }, h('i', { class: 'ca-puce', style: '--c:' + TEINTES[i] }), s.img + ' ' + s.nom, (d.fractions || fini) && fraction(...s.f.split('/')))));
  const avecRond = (d, vise, fini) => h('div', { class: 'ca-deux' }, h('div', { class: 'ca-disque', html: disque({ serie: d.serie.map(s => ({ ...s, part: s.f.split('/').reduce((a, b) => a / b) })) }, vise) }), legende(d, fini));

  const sac = parts => h('div', { class: 'ca-sac', role: 'img', 'aria-label': 'Un sac : ' + parts.join(', ') }, parts.map(p => h('i', { style: '--c:' + COULEUR[p] }, p[0].toUpperCase())));
  const pieces = l => h('div', { class: 'ca-pieces' }, [...l, '?'].map(x => h('span', { class: x === '?' && 'est-trou' }, x)));

  const sansPastille = () => { const p = el.querySelector('.ex-later'); if (p) p.remove(); };
  function dessine(fini) {
    const d = it.data;
    clear(place).append(...[d.tas && tas(d.tas), d.note && h('ul', { class: 'ca-note' }, d.note.map(l => h('li', null, F(l)))), d.table && tableau(d.table, fini), (d.dessin === 'barres' || d.dessin === 'courbe') && graphique(d), d.dessin === 'rond' && avecRond(d, fini ? d.vise : [], fini),
      d.dessin === 'roue' && h('div', { class: 'ca-roue', role: 'img', 'aria-label': 'Une roue : ' + d.parts.join(', '), html: roue(d.parts) }), d.dessin === 'roues' && h('div', { class: 'ca-roues' }, Object.entries(d.roues).map(([nom, l]) => h('div', { role: 'img', 'aria-label': `La roue ${nom} : ` + l.join(', ') }, h('span', { html: roue(l) }), h('b', { 'data-roue': nom }, nom)))),
      d.dessin === 'sac' && sac(d.parts), d.dessin === 'pieces' && pieces(d.pieces)].filter(Boolean));
    relie(fini);
  }

  return {
    el, target: titre,
    /* tableau à compléter : le nombre s'écrit dans la case vide */
    box(node) { const t = place.querySelector('.ca-trou'); if (t && it.ui === 'pave') t.replaceWith(node); },
    show(c) {
      it = c.item; haut = 0; tenue = false; cadre = null;
      el.className = `ex-scene ca is-${it.kind} est-${it.ui}` + (it.data.tas ? ' a-tas' : '') + ' a-' + (it.data.dessin || 'table');
      titre.textContent = F(it.data.titre);
      sansPastille();
      dessine();
    },
    /* − et + : pour les petits doigts et les barres serrées */
    pose: () => (it.data.cran ? h('div', { class: 'ca-crans' }, [['−', -1, 'Descendre'], ['+', 1, 'Monter']].map(([t, k, nom]) => h('button', { type: 'button', class: 'ca-cran', 'aria-label': nom, on: { click: () => monte(haut + k * it.data.cran) } }, t))) : null),
    valeur: () => haut || '',
    miss(c, v) {
      const b = !geste() && place.querySelector(`.ca-col[data-rang="${v}"]`);
      if (b) { b.classList.add('is-miss'); b.disabled = true; }
    },
    hint() {
      const d = it.data, p = el.closest('.ex').querySelector('.ex-side .ex-later');
      if (p) el.append(p);      /* « Pas encore appris » : en haut de la page, jamais sur ce qu'il faut lire */
      if (d.table) eclaire(d.table);
      else if (d.vise && cadre && it.ui !== 'wagon' && d.trou === undefined && d.vise.length < 3) d.vise.forEach(i => guide(i));
      else if (d.sens) cadre.append(h('i', { class: 'ca-guide', style: `bottom:${pc(d.serie[d.vise[0]].v)};width:100%` }));
      else if (d.depart !== undefined) guide(d.depart);
      else if (d.dessin === 'rond') { const p = place.querySelectorAll('.ca-part')[d.vise[0]]; if (p) p.classList.add('est-vise'); }
    },
    label(x) {
      if (x.forme) return h('span', { class: 'ca-choix', html: figure(x.forme) }, h('span', { class: 'sr-only' }, x.label));
      if (x.parts) return h('span', { class: 'ca-choix', html: petitRond(x.parts) }, h('b', { 'aria-hidden': 'true' }, x.value), h('span', { class: 'sr-only' }, x.label));
      return null;
    },
    cols: c => (c.item.kind === 'case' ? 4 : ['quel', 'compare'].includes(c.item.kind) ? 3 : 0),
    done(c) {
      const d = it.data, juste = c.state === 'done';
      if (geste()) { monte(it.answer, true); relie(true); }
      else if (d.table || d.dessin === 'rond') dessine(true);
      if (cadre && cadre.isConnected) {
        for (const g of cadre.querySelectorAll('.ca-guide')) g.remove();
        for (const i of d.vise) {
          const n = place.querySelector(`.ca-col[data-rang="${i}"]`);
          n.classList.add('est-juste');
          n.append(h('b', { class: 'ca-valeur', style: '--v:' + pc(d.serie[i].v) }, fmtNum(d.serie[i].v)));
          if (d.vise.length < 3) guide(i, true);
        }
      }
      el.classList.add('est-fait');
      sansPastille();
      if (!juste || api.reduced()) return;
      for (const t of place.querySelectorAll('.ca-tourne')) t.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(1080deg)' }], { duration: 1500, easing: 'cubic-bezier(.15, .6, .2, 1)' });
      ctx.motion.pop(pet.firstChild, { scale: 1.16, dur: 460, delay: 120 });
    }
  };
};

export default defineGame({ id: 'carnet', title: 'Le Carnet du ranch', icon: '📊', axes: ['ma.donnees'], css: 'css/games/carnet.css' }, scene);
