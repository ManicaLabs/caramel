/* ============ LA PETITE ÉPICERIE — ma.monnaie (CP → CM2) (v2.20, CDC v2 §4.1) ============
   L'épicerie du village : l'article et son étiquette sur l'étagère, le compagnon à la caisse, un autre animal pour client, l'argent
   sur le comptoir. L'enfant pose des pièces et des billets (un toucher pose, un toucher enlève) ; toute combinaison exacte est bonne.
   Ce qui est posé ne s'additionne pas tout seul : le total n'apparaît qu'à l'indice ou après une erreur, sous l'étiquette du prix.
   La réponse tapée s'écrit sur l'écran de la caisse. Juste : le tiroir s'ouvre, le client repart avec son panier.
   Pièces et billets sont des fonctions pures (montant → SVG), relues par tests/monnaie.test.mjs.
   Contenu : js/content/maths/monnaie.js ; déroulé : js/games/exercice.js. */

import { h, clear, capFirst } from '../core/util.js';
import { hashSeed } from '../core/rng.js';
import { mountSVG } from '../ui/mount-svg.js';
import { ARTICLES, clair, dis, prix } from '../content/maths/monnaie.js';
import { minimale } from '../content/maths/mesures.js';
import { DESSINS as GRANGE } from './mesures.js';
import { defineGame } from './exercice.js';

const TRAIT = '#4a2c1a', NB = '\u00A0';
const n1 = x => String(+x.toFixed(1));
const svg = (box, corps, cls = '', style = '') => `<svg viewBox="${box}" preserveAspectRatio="xMidYMax meet" class="${cls}"${style && ` style="${style}"`} fill="none" stroke="${TRAIT}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" focusable="false" aria-hidden="true">${corps}</svg>`;

/* ================= PIÈCES ET BILLETS =================
   Simplifiés exprès : la valeur en grand, la couleur habituelle, et entre elles les tailles des vraies (diamètres et largeurs en
   millimètres). Les billets sont réduits par rapport aux pièces, sinon un seul remplirait le comptoir. */
const CUIVRE = ['#d5875a', '#f0b48f'], OR = ['#e6ae35', '#ffdf85'], ARGENT = ['#c3ccd6', '#eef2f6'];
export const PIECES = { 1: [16.25, ...CUIVRE], 2: [18.75, ...CUIVRE], 5: [21.25, ...CUIVRE], 10: [19.75, ...OR], 20: [22.25, ...OR], 50: [24.25, ...OR], 100: [23.25, OR[0], ARGENT[1]], 200: [25.75, ARGENT[0], OR[1]] };
export const BILLETS = { 500: [120, 62, '#aab4bd', '#e6ebef'], 1000: [127, 67, '#ee7f74', '#ffd8d0'], 2000: [133, 72, '#6fa9e6', '#d3e6fb'], 5000: [140, 77, '#f39a3d', '#ffe0b3'], 10000: [147, 77, '#77bd72', '#d3efcf'], 20000: [153, 77, '#eec43f', '#fff0b8'] };
const REDUIT = 0.35;
export function sou(v) {
  const t = (x, y, taille, n, unite, part) => `<text x="${n1(x)}" y="${n1(y)}" dy=".36em" font-size="${n1(taille)}">${n}<tspan dx="${n1(taille * 0.08)}" font-size="${n1(taille * part)}">${unite}</tspan></text>`;
  if (PIECES[v]) {
    const [mm, bord, fond] = PIECES[v], r = mm, deux = v >= 100;      /* 2 unités par millimètre : le rayon vaut le diamètre réel */
    return svg(`0 0 ${2 * mm} ${2 * mm}`, `<circle cx="${r}" cy="${r}" r="${n1(r - 1.3)}" fill="${bord}"/><circle cx="${r}" cy="${r}" r="${n1(deux ? r * 0.74 : r - 4.4)}" fill="${fond}"${deux ? ' stroke-width="1.4"' : ' stroke="none"'}/>`
      + (deux ? t(r, r, r * 1.02, v / 100, '€', 0.78) : t(r, r, r * (v < 10 ? 1.12 : 0.98), v, 'c', 0.72)), 'ep-sou', `--l:${mm}`);
  }
  const [L, H, bord, fond] = BILLETS[v], w = 2 * REDUIT * L, k = 2 * REDUIT * H, a = w - 21, b = k - 8;
  /* une arche toute simple : on reconnaît un billet sans copier les vrais */
  return svg(`0 0 ${n1(w)} ${n1(k)}`, `<rect x="1.3" y="1.3" width="${n1(w - 2.6)}" height="${n1(k - 2.6)}" rx="4.5" fill="${bord}"/><rect x="6" y="6" width="${n1(w - 12)}" height="${n1(k - 12)}" rx="2" fill="${fond}" stroke="none"/>`
    + `<path d="M${n1(a)},${n1(b)}V${n1(k * 0.42)}a5.5,5.5 0 0 1 11,0V${n1(b)}" stroke="${bord}" stroke-width="4"/>` + t(w * 0.42, k / 2, 28, v / 100, '€', 0.84), 'ep-sou', `--l:${n1(L * REDUIT)}`);
}
const nomSou = v => (v >= 500 ? 'billet de ' : 'pièce de ') + (v < 100 ? v + NB + (v > 1 ? 'centimes' : 'centime') : prix(v));

/* ================= ARTICLES (cadre 100 sur 80, posés à y = 76) ================= */
const { carotte, pomme, crayon, gomme, lait, cahier, citrouille, fromage, seau, miel } = GRANGE;
export const DESSINS = {
  carotte, pomme, crayon, gomme, lait, cahier, citrouille, fromage, seau, miel,
  bougie: '<path d="M50,27V20"/><path d="M50,2C60,11 59,21 50,22C41,21 40,11 50,2Z" fill="#ffb52e"/><path d="M33,28H67V70H33Z" fill="#ffc2cf"/><path d="M33,28H67V41C62,50 59,36 54,39C49,42 49,53 43,47C40,43 37,49 33,43Z" fill="#fff3ee"/><path d="M20,69H80L73,76H27Z" fill="#c98d4b"/>',
  baguette: '<g transform="rotate(-22 50 46)"><path d="M3,46C3,37 12,34 22,34H78C89,34 97,38 97,46C97,55 88,58 78,58H22C11,58 3,55 3,46Z" fill="#e6a550"/><path d="M20,38C27,42 30,48 30,54M37,38C44,42 47,48 47,54M54,38C61,42 64,48 64,54M71,38C78,42 81,48 81,54" stroke="#ffe9bf" stroke-width="5"/></g>',
  croissant: '<path d="M6,70C2,42 24,16 50,16C76,16 98,42 94,70C92,78 83,78 80,70C76,58 65,53 50,53C35,53 24,58 20,70C17,78 8,78 6,70Z" fill="#e6a550"/><path d="M35,19C39,31 39,43 33,56M65,19C61,31 61,43 67,56M14,38C22,43 27,51 28,60M86,38C78,43 73,51 72,60" stroke-width="2.2" opacity=".6"/><path d="M43,24C47,23 53,23 57,24" stroke="#ffe9bf" stroke-width="4"/>',
  savon: '<path d="M12,46C12,38 18,35 26,35H74C82,35 88,38 88,46V64C88,72 82,76 74,76H26C18,76 12,72 12,64Z" fill="#8fd9c6"/><path d="M12,46C12,38 18,35 26,35H74C82,35 88,38 88,46C88,54 82,57 74,57H26C18,57 12,54 12,46Z" fill="#c6f1e5"/><ellipse cx="50" cy="46" rx="22" ry="5.5" stroke-width="2" opacity=".6"/><circle cx="76" cy="19" r="9" fill="#e6f6ff"/><circle cx="58" cy="11" r="6" fill="#e6f6ff"/><circle cx="91" cy="5" r="3.6" fill="#e6f6ff" stroke-width="2"/>',
  chocolat: '<path d="M23,4H77V48H23Z" fill="#9a6542"/><path d="M41,4V48M59,4V48M23,25H77" stroke-width="2.2"/><path d="M19,40L27,33L35,40L43,33L51,40L59,33L67,40L75,33L81,40V76H19Z" fill="#ff8a73"/><path d="M31,50H69V66H31Z" fill="#fffdf6"/><path d="M39,58H61" stroke="#9a6542" stroke-width="5"/>',
  jus: '<path d="M41,3H59V13H41Z" fill="#6ccb6a"/><path d="M43,13H57V22C68,27 72,34 72,44V68C72,74 69,76 64,76H36C31,76 28,74 28,68V44C28,34 32,27 43,22Z" fill="#ffb347"/><path d="M28,41H72V65H28Z" fill="#fffdf6"/><circle cx="50" cy="54" r="8" fill="#ff9d3c"/><path d="M50,46C51,42 55,41 58,42" stroke="#5f8f3a" stroke-width="3"/>',
  confiture: '<path d="M24,24H76V65C76,73 72,76 65,76H35C28,76 24,73 24,65Z" fill="#e8486a"/><path d="M27,6H73L83,26L75,31L67,26L59,31L50,26L41,31L33,26L25,31L17,26Z" fill="#fffdf6"/><path d="M39,7L35,25M50,7V25M61,7L65,25M24,14H76" stroke="#ff8fab" stroke-width="3"/><path d="M27,6H73L83,26L75,31L67,26L59,31L50,26L41,31L33,26L25,31L17,26Z"/><path d="M36,43H64V65H36Z" fill="#fffdf6"/><path d="M50,60C43,56 43,48 50,49C57,48 57,56 50,60Z" fill="#ff6b6b" stroke-width="2"/>',
  brioche: '<path d="M18,48H82L72,76H28Z" fill="#f6cf8b"/><path d="M36,50L40,76M50,50V76M64,50L60,76" stroke-width="2.2" opacity=".6"/><path d="M12,46C12,29 29,23 50,23C71,23 88,29 88,46C88,54 79,57 73,52C68,58 60,58 55,53C52,56 48,56 45,53C40,58 32,58 27,52C21,57 12,54 12,46Z" fill="#dc8f3f"/><circle cx="50" cy="17" r="13" fill="#e6a550"/><path d="M43,14C44,11 47,9 50,9M24,38C27,33 32,31 36,30" stroke="#ffe9bf" stroke-width="4"/>',
  ballon: '<circle cx="50" cy="41" r="35" fill="#fffdf6"/><path d="M50,6C30,6 15,22 15,41C15,60 30,76 50,76C32,66 32,16 50,6Z" fill="#ff6b6b"/><path d="M50,6C70,6 85,22 85,41C85,60 70,76 50,76C68,66 68,16 50,6Z" fill="#5aa9ff"/><circle cx="50" cy="8" r="5" fill="#ffc93c"/><path d="M24,33C26,26 29,22 33,19" stroke="#fff" stroke-width="4" opacity=".8"/>',
  livre: '<path d="M21,64H80V76H24C18,76 16,73 16,70Z" fill="#fffdf6"/><path d="M26,70H80" stroke-width="2" opacity=".5"/><path d="M80,4V64H24C19,64 16,66 16,70V12C16,7 19,4 24,4Z" fill="#a88bea"/><path d="M28,4V64" stroke-width="2.2"/><path d="M54,16L59,27L71,28L62,36L65,48L54,42L43,48L46,36L37,28L49,27Z" fill="#ffd166"/>',
  lampe: '<path d="M50,42V68" stroke-width="8"/><path d="M50,44V68" stroke="#ffd166" stroke-width="3.4"/><path d="M33,4H67L84,42H16Z" fill="#7cc7ff"/><path d="M27,18H73" stroke="#fff" stroke-width="4" opacity=".8"/><path d="M28,67C28,63 33,62 50,62C67,62 72,63 72,67V76H28Z" fill="#c98d4b"/>',
  bottes: '<path d="M47,6H74V46C88,48 94,56 94,68V76H47Z" fill="#e6ae35"/><path d="M6,6H34V46C48,48 54,56 54,68V76H6Z" fill="#ffc93c"/><path d="M6,17H34M6,67H54" stroke-width="2.4"/><path d="M14,25V56" stroke="#fff" stroke-width="4" opacity=".7"/>',
  cartable: '<path d="M37,18V8C37,4 40,3 43,3H57C60,3 63,4 63,8V18" stroke-width="5"/><path d="M14,28H86V68C86,74 83,76 78,76H22C17,76 14,74 14,68Z" fill="#5aa9ff"/><path d="M9,24C9,19 12,17 16,17H84C88,17 91,19 91,24V44C91,51 87,54 81,54H19C13,54 9,51 9,44Z" fill="#7cc7ff"/><path d="M26,45H38V64H26ZM62,45H74V64H62Z" fill="#ffd166"/><path d="M20,26H80" stroke="#fff" stroke-width="3.4" opacity=".7"/>',
  panier: '<path d="M16,46C16,-8 84,-8 84,46" stroke-width="7.4"/><path d="M16,46C16,-8 84,-8 84,46" stroke="#dfab6b" stroke-width="3"/><path d="M30,46L22,18C21,12 30,9 33,15L42,46Z" fill="#e6a550"/><path d="M27,20L34,17M31,31L38,28" stroke="#ffe9bf" stroke-width="4"/><circle cx="50" cy="36" r="13" fill="#ff6b6b"/><path d="M50,23C50,19 52,17 55,16"/><path d="M61,46V25H66V17H73V25H78V46Z" fill="#6ccb6a"/><path d="M7,43H93L84,76H16Z" fill="#dfab6b"/><path d="M10,54H90M13,65H87M28,43L32,76M50,43V76M72,43L68,76" stroke-width="2" opacity=".55"/>'
};
const image = id => (id[0] === '@' ? mountSVG(id.slice(1), [], 150, '', { shadow: false }) : svg('0 0 100 77.4', DESSINS[id]));
const CLIENTS = ['rabbit', 'bear', 'cat', 'dog', 'koala', 'panda', 'penguin', 'redpanda', 'lion', 'wolf', 'tiger', 'pony'];

/* la caisse : son écran est un élément à part (la réponse s'y écrit), son tiroir s'ouvre quand c'est juste */
const touches = [0, 1, 2, 3, 4].flatMap(i => [0, 1].map(j => `<rect x="${n1(24 + i * 18 - j * 1.4)}" y="${52 + j * 13}" width="${12 + j * 0.6}" height="9" rx="3" fill="${i === 4 ? '#ffd166' : '#fffdf6'}" stroke-width="1.8"/>`)).join('');
const CAISSE = svg('0 0 132 100', `<g class="ep-tiroir-caisse"><path d="M8,66H124V84H8Z" fill="#8d3a2c"/><path d="M3,80H129V98.6H3Z" fill="#e2634c"/><path d="M52,89.4H80" stroke-width="6"/><path d="M52,89.4H80" stroke="#ffd166" stroke-width="2.6"/></g><path d="M16,40H116L126,80H6Z" fill="#ff8a73"/>${touches}<path d="M8,5C8,2.6 9.6,1.4 12,1.4H120C122.4,1.4 124,2.6 124,5V42C124,44.4 122.4,45.6 120,45.6H12C9.6,45.6 8,44.4 8,42Z" fill="#e2634c"/>`);
const PANIER = svg('0 0 60 44', '<path d="M4,20H56L50,42.6H10Z" fill="#dfab6b"/><path d="M6,28H54M8,35H52M20,20L23,42M40,20L37,42" stroke-width="1.8" opacity=".55"/>');

/* avancer du prix jusqu'à la somme donnée : 3,68 € → 4 € → 5 € ; les écarts ne s'écrivent, sur les arcs, qu'à la fin */
function ligne(s, fini) {
  const X = s.length < 3 ? [40, 220] : [34, 130, 226], haut = s.length < 3 ? 33 : 35;      /* le sommet des arcs */
  const arcs = X.slice(1).map((x, i) => {
    const a = X[i] + 4, b = x - 5, m = (a + b) / 2, d = s[i + 1] - s[i], t = '+' + NB + (d < 100 ? d + NB + 'c' : prix(d)), w = 12 + 9.4 * t.length;
    return `<path d="M${a},54Q${m},${2 * haut - 54} ${b},53M${b - 11},50L${b + 1},54L${b + 2},41" stroke="#e2634c" stroke-width="3.4"/>`
      + (fini ? `<rect x="${n1(m - w / 2)}" y="${haut - 12}" width="${n1(w)}" height="24" rx="12" fill="#fffdf6" stroke="#e2634c"/><text x="${m}" y="${haut + 6}" font-size="17" class="est-ecart">${t}</text>` : '');
  }).join('');
  const bornes = X.map((x, i) => `<path d="M${x},56V70"/><rect x="${x - 33}" y="72" width="66" height="27" rx="7" fill="${i ? '#fffdf6' : '#fff0a8'}"/><text x="${x}" y="92" font-size="${prix(s[i]).length > 6 ? 16.4 : 18.5}">${prix(s[i])}</text>`).join('');
  return svg('0 20 260 81', `<path d="M6,63H254" stroke-width="3.4"/>${arcs}${bornes}`);
}

const PLEIN = 12, place = l => l.reduce((s, v) => s + (v >= 500 ? 1.5 : 1), 0);      /* deux rangées sur le plus petit téléphone */
const somme = l => l.reduce((s, v) => s + v, 0);

/* ================= SCÈNE ================= */
const scene = api => {
  const { ctx, F } = api;
  const client = h('div', { class: 'ep-client' }), rayon = h('div', { class: 'ep-rayon' }), ecran = h('div', { class: 'ep-ecran' }), plateau = h('div', { class: 'ep-plateau' }), total = h('b', { class: 'ep-puce ep-total' });
  const pet = h('div', { class: 'ep-pet', 'aria-hidden': 'true', html: ctx.petSVG(120, '', { shadow: false }) });
  const caisse = h('div', { class: 'ep-caisse' }, pet, h('div', { class: 'ep-machine', 'aria-hidden': 'true', html: CAISSE }), ecran);
  const comptoir = h('div', { class: 'ep-comptoir' }, total, plateau);
  const el = h('div', { class: 'ex-scene ep' }, h('i', { class: 'ep-frise', 'aria-hidden': 'true' }),
    h('div', { class: 'ep-tout' }, h('div', { class: 'ep-haut' }, client, rayon, caisse), comptoir));

  /* ce que l'enfant a posé (en centimes) ; vu : un indice ou une erreur, le total peut se montrer */
  let it = null, posees = [], vu = false;
  const geste = () => it.ui === 'geste';
  const trou = r => h('b', { class: ['ep-trou', r && 'is-right'] }, r || '?');
  const ecrit = v => (/:cent(imes)?$/.test(it.notion) ? clair(v) : dis(v));      /* « 1 € et 5 centimes » tant que la virgule n'est pas apprise */
  const montant = () => (it.data.unite === 'centimes' ? String(it.answer) : prix(Math.round(it.answer * 100)).slice(0, -2));      /* « 3,70 », comme sur une étiquette */

  /* ---------- ce qu'on achète ---------- */
  const etiquette = a => { const [e, r] = a.texte.split(/(?=,)/); return h('b', { class: 'ep-prix' }, h('span', { class: 'sr-only' }, capFirst(ARTICLES[a.id][0]) + ' : '), r ? [h('i', null, e), r] : a.texte); };
  function article(a, i) {
    const n = [h('span', { class: 'ep-image', 'aria-hidden': 'true', html: image(a.id) + (a.n ? `<b class="ep-puce ep-fois">×${NB}${a.n}</b>` : '') }), etiquette(a), a.moitie ? h('b', { class: 'ep-puce ep-moitie' }, 'moitié prix') : ''];
    return it.ui === 'phrase' ? h('button', { type: 'button', class: 'ep-article', 'data-rang': i, on: { click: () => api.onSlot(i) } }, n) : h('div', { class: 'ep-article' }, n);
  }
  const ardoise = (l, r) => h('p', { class: 'ex-ardoise ep-ardoise' }, l.map(t => { const [avant, apres] = t.split('☐'); return h('span', null, F(avant), ...(apres === undefined ? [] : [trou(r), NB + '€'])); }));
  const montre = v => h('span', { class: 'ep-vue', role: 'img', 'aria-label': nomSou(v), html: sou(v) });
  /* la même échelle dans les deux porte-monnaie : une pièce de 1 € y a partout la même taille */
  const petite = () => it.data.bourses.some(b => b.argent.length > 4 || b.argent.some(v => v >= 500));
  const bourse = b => h('div', { class: ['ep-bourse', 'is-' + b.c, petite() && 'est-petite'], role: 'group', 'aria-label': 'Porte-monnaie ' + b.c }, h('div', { class: 'ep-poche' }, b.argent.map(montre)));
  /* deux cageots pareils, remplis par le bas : seuls le nombre et le prix changent */
  function lot(l) {
    const max = Math.max(...it.data.lots.map(x => x.n)), k = Math.ceil(Math.sqrt(max)), cases = k * Math.ceil(max / k);
    return h('div', { class: 'ep-lot' }, h('b', { class: 'ep-puce ep-nom' }, 'lot ' + l.nom), h('div', { class: 'ep-cageot', role: 'img', 'aria-label': `${l.n} ${ARTICLES[l.id][1]}`, style: '--k:' + k, html: svg('0 0 100 77.4', '').repeat(cases - l.n) + image(l.id).repeat(l.n) }), h('b', { class: 'ep-prix' }, prix(l.v)));
  }
  function vitrine(r) {
    const d = it.data;
    clear(rayon).append(...(d.bourses ? [h('div', { class: 'ep-deux' }, d.bourses.map(bourse))] : d.lots ? [h('div', { class: 'ep-deux' }, d.lots.map(lot))] : d.lignes ? [ardoise(d.lignes, r), d.articles ? h('span', { class: 'ep-modele', 'aria-hidden': 'true', html: image(d.articles[0].id) }) : '']
      : d.articles ? [h('div', { class: ['ep-etagere', 'a-' + d.articles.length] }, d.articles.map(article))] : []));
  }
  /* la ligne remplace l'étagère : elle porte déjà le prix et la somme donnée */
  function avance(fini) {
    const s = it.data.saut;
    clear(rayon).append(h('div', { class: 'ep-ligne', role: 'img', 'aria-label': 'De ' + s.map(v => prix(v)).join(' à '), html: ligne(s, fini) }));
    el.classList.add('sur-ligne', 'a-large');
  }

  /* ---------- l'argent du comptoir ---------- */
  /* « en vrac » : toujours le même désordre pour la même question */
  const melange = l => l.map((v, i) => [hashSeed(it.key + i), v]).sort((a, b) => a[0] - b[0]).map(([, v], i) => { const s = montre(v); s.style.cssText = `--r:${[-9, 7, -4, 11, -12, 5, -7][i % 7]}deg;--y:${[4, -5, 6, -3, 2, -6, 5][i % 7]}px`; return s; });
  const etale = (l, vrac) => clear(plateau).append(...(vrac ? melange(l) : l.map(montre)));
  function compte(fini) {
    const s = somme(posees), trop = it.kind === 'moins' && !fini && s === it.data.articles[0].v;
    clear(total).classList.toggle('is-right', !!fini);
    if ((vu || fini) && s) total.append(trop ? `${ecrit(s)} : essaie avec moins !` : `${it.kind === 'rendre' ? 'rendu' : 'posé'} : ${ecrit(s)}`);
  }
  function range(neuf, fini) {
    clear(plateau).append(...posees.map((v, i) => (fini ? montre(v) : h('button', { type: 'button', class: 'ep-vue ep-ote', 'aria-label': 'Enlever : ' + nomSou(v), html: sou(v), on: { click: e => ote(i, e) } }))));
    plateau.classList.toggle('est-serre', place(posees) > 6);
    if (neuf >= 0) ctx.motion.enter(plateau.children[neuf], { from: 'scale', dur: 240 });
    compte(fini);
  }
  const dire = t => ctx.announce(t + (vu ? `. ${ecrit(somme(posees))} en tout` : ''));
  function met(v) {
    if (!api.actif()) return;
    if (place([...posees, v]) > PLEIN) {
      ctx.motion.shake(plateau, { dist: 4, dur: 300 });
      clear(total).append('Plus de place ! Prends plus gros.');
      ctx.announce('Plus de place. Enlève une pièce, et prends-en une plus grosse.');
      return;
    }
    posees = [...posees, v].sort((a, b) => b - a);
    ctx.audio.tap();
    range(posees.lastIndexOf(v));
    dire(capFirst(nomSou(v)) + ' sur le comptoir');
  }
  function ote(i, e) {
    if (!api.actif()) return;
    const [v] = posees.splice(i, 1);
    ctx.audio.tap();
    range();
    dire(capFirst(nomSou(v)) + ' en moins');
    if (e.detail === 0) (plateau.children[Math.min(i, posees.length - 1)] || document.querySelector('.ep-prise')).focus({ preventScroll: true });      /* au clavier : le bouton touché vient de disparaître */
  }

  /* ---------- le client, ses amis ---------- */
  const animaux = () => { const l = CLIENTS.filter(id => id !== ctx.pet.type), d = hashSeed(it.key); return i => '@' + l[(d + i) % l.length]; };
  function accueille() {
    const d = it.data, qui = animaux();
    clear(client);
    if (d.saut) client.append(h('div', { class: 'ep-donne' }, h('span', null, it.kind === 'reste' ? 'Tu as' : 'Je donne'), d.argent.map(montre)));
    if (d.amis) client.append(h('div', { class: 'ep-amis', 'aria-hidden': 'true' }, Array.from({ length: d.amis }, (_, i) => ami(qui(i)))));
    else if (it.kind !== 'reste') client.append(h('div', { class: 'ep-animal', 'aria-hidden': 'true', html: image(qui(0)) + `<i class="ep-panier"><i class="ep-achats"></i>${PANIER}</i>` }));
  }
  const ami = id => h('span', { class: 'ep-ami', html: mountSVG(id.slice(1), [], 56, '', { view: 'portrait' }) });

  /* « Pas encore appris » se pose d'habitude en bas de la scène : quand l'argent à compter y est, elle passe en haut */
  const sansPastille = () => { const p = el.querySelector('.ex-later'); if (p) p.remove(); };
  const pastille = () => { const p = el.closest('.ex').querySelector('.ex-side .ex-later'); if (p && !geste() && el.classList.contains('a-plateau')) el.append(p); };

  function dresse(r) {
    const d = it.data, l = d.articles || [];
    el.className = `ex-scene ep is-${it.kind} est-${it.ui} a-${l.length}` + (d.lignes ? ' a-ardoise' : d.bourses || d.lots || l.length > 2 || it.kind === 'assez' || (geste() && l.length > 1) ? ' a-large' : '') + (geste() || (d.argent && !d.saut) ? ' a-plateau' : '') + (l.some(a => a.texte.length > 8) ? ' a-long' : '');
    vitrine(r); accueille();
    clear(ecran); clear(plateau); clear(total); sansPastille();
    plateau.className = 'ep-plateau';
    if (it.ui === 'pave' && !d.lignes) ecran.append(trou(r), NB, ...(d.unite === '€' ? ['€'] : [h('span', { 'aria-hidden': 'true' }, 'c'), h('span', { class: 'sr-only' }, 'centimes')]));      /* « c », comme sur les pièces */
    if (geste()) range();
    else if (d.argent && !d.saut) etale(d.argent, d.vrac);
  }

  return {
    el, target: comptoir,
    show(c) { it = c.item; posees = []; vu = false; dresse(); },
    box(node) { el.querySelector('.ep-trou').replaceWith(node); },
    /* ce que l'on peut prendre, autant de fois qu'on veut ; deux rangées dès qu'il y a plus de cinq valeurs */
    pose() {
      const T = it.data.tiroir, coupe = T.length < 6 ? T.length : T.filter(v => v >= (T[T.length - 1] < 100 ? 100 : 500)).length;
      return h('div', { class: 'ep-tiroir', role: 'group', 'aria-label': 'Pièces et billets à poser' }, [T.slice(0, coupe), T.slice(coupe)].filter(l => l.length).map(l => h('div', { class: 'ep-rang' },
        l.map(v => h('button', { type: 'button', class: ['ep-prise', v >= 500 && 'est-billet'], 'data-v': v, 'aria-label': 'Poser : ' + nomSou(v), html: sou(v), on: { click: () => met(v) } })))));
    },
    valeur: () => (it.kind === 'moins' ? posees.join('-') : somme(posees) || ''),
    miss(c, v) {
      vu = true;
      if (geste()) { compte(); return; }
      const b = rayon.querySelector(`[data-rang="${v}"]`);
      if (b) { b.classList.add('is-miss'); b.disabled = true; }
    },
    hint() {
      vu = true;
      if (geste()) compte();
      /* sur deux articles, la ligne donnerait leur total : elle attend l'explication */
      if (it.data.saut && it.data.articles.length < 2 && !it.data.articles[0].n) avance();
      if (it.kind === 'compter') etale(it.data.argent);
      if (it.kind === 'comparer') el.classList.add('sur-euros');
      pastille();
    },
    label: x => (it.kind === 'comparer' ? h('span', { class: 'ep-choix' }, h('i', { class: 'is-' + x.value, 'aria-hidden': 'true' }), x.label) : null),
    cols: c => (c.item.kind === 'comparer' || c.item.kind === 'lot' ? 3 : 0),
    done(c) {
      const bon = it.answer, d = it.data, tape = el.querySelector('.kit-answer');
      if (geste()) {
        if (String(this.valeur()) !== String(bon)) posees = it.kind === 'moins' ? bon.split('-').map(Number) : minimale(bon, d.tiroir);
        range(-1, true);
      } else if (tape) tape.replaceWith(trou(montant()));
      else if (it.kind === 'ecrire') rayon.firstChild.append(h('span', { class: 'est-juste' }, '= ' + bon));
      else if (it.ui === 'phrase') { rayon.querySelector(`[data-rang="${bon}"]`).classList.add('is-right'); rayon.firstChild.classList.add('est-fini'); }
      else for (const [i, b] of (d.bourses || d.lots || []).entries()) {
        const n = rayon.firstChild.children[i];
        n.prepend(h('b', { class: 'ep-puce ep-somme' }, b.argent ? clair(somme(b.argent)) : `1 seul${/^la /.test(ARTICLES[b.id][0]) ? 'e' : ''} : ${prix(b.v / b.n)}`));
        n.classList.toggle('is-right', (b.c || b.nom) === bon);
      }
      if (d.argent && !d.saut) { etale(d.argent); clear(total).append(ecrit(somme(d.argent))); total.classList.add('is-right'); }
      if (d.saut) avance(true);
      el.classList.add('est-fait');
      sansPastille();
      if (c.state !== 'done') return;
      if (it.ui !== 'pave') ecran.textContent = 'Merci !';
      const achats = client.querySelector('.ep-achats');
      const pris = it.ui === 'phrase' ? [d.articles[bon]] : bon === 'manque' ? [] : d.articles || [];
      if (achats) achats.innerHTML = pris.map(a => image(a.id)).join('');
      api.later(() => ctx.audio.coin(), 240);
      if (api.reduced()) return;
      ctx.motion.pop(pet.firstChild, { scale: 1.1, dur: 420, delay: 120 });
      if (client.lastChild) ctx.motion.pop(client.lastChild, { scale: 1.08, dur: 420, delay: 200 });
    },
    /* servi : le client repart, son panier plein */
    leave() {
      const a = client.querySelector('.ep-animal');
      if (!a || !a.offsetParent || !el.classList.contains('est-fait')) return 0;
      a.animate([{ transform: 'none' }, { transform: 'translate(-30px, -7px)', offset: 0.35 }, { transform: 'translateX(-190px)' }], { duration: 420, easing: 'ease-in', fill: 'forwards' });
      return 330;
    }
  };
};

export default defineGame({ id: 'epicerie', title: 'La Petite Épicerie', icon: '🛒', axes: ['ma.monnaie'], css: 'css/games/epicerie.css' }, scene);
