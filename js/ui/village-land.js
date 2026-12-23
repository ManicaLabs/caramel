/* ============ VILLAGE : LE SOL ET LES DÉCORS DES SEPT MILIEUX (v2.14) ============
   Demande du parent du 23/12/2026 : « des zones plus marquées selon les animaux (aquatique, forêt, savane, banquise…), que
   ce soit animé ». Chaînes SVG pures (aucun DOM, testées par tests/village.test.mjs) ; la géométrie vient de village-plan.js.
     landHTML(L)  → le sol (un seul grand SVG immobile : milieux, chemin, petites plantes) puis, par milieu, un calque
                    .vl-z[data-z] : grands décors et petites vies (papillons, flocons, vagues…) dans leur propre élément, pour que
                    seul ce qui bouge soit redessiné ; js/ui/village.js met .is-on sur les milieux à l'écran, les autres
                    sont arrêtés (css/ui/village.css).
   Couleurs de plein jour ; le soir et la nuit, un voile (.vl-veil) les assombrit et les lumières (.w-lit) s'allument.
   Décor naturel : palette fixe, indépendante du thème choisi par l'enfant (comme --n-* de base.css). */

import { NS_INK, p, c, e, l, dark, lite, g, layers, flat, thin, f1, ring } from './village-art.js';
import { SIGN, HORIZON } from './village-plan.js';

/* un sapin (deux verts) ; neige = manteau blanc */
const fir = (green, hi, snow) => p('M22,66H30V81H22Z', '#9a6a42')
  + p('M26,3L40,26C36,27 34,27 32,26L45,46C41,48 38,48 35,47L50,68C38,74 14,74 2,68L17,47C14,48 11,48 7,46L20,26C18,27 16,27 12,26Z', green)
  + dark('M26,3L40,26C36,27 34,27 32,26L45,46C41,48 38,48 35,47L50,68C44,71 36,72 29,72C35,50 33,24 26,3Z')
  + (snow ? '<g fill="#fff" stroke="none"><path d="M26,4.5L34,17C31,20 29,15 26,18.5C23,15 21,20 18,17Z"/><path d="M20.5,27L13.5,37C17,40 20,34.5 23,38C26,34 29,38.5 32,35.5C34.5,38.5 37,38 38.5,37L31.5,27C28,28.5 24,28.5 20.5,27Z"/><path d="M17.5,48L9,59.5C13.5,63 17,56.5 21,61C25.5,56 30,61.5 34,57.5C37.5,61.5 41,60.5 43,59.5L34.5,48C29,50 23,50 17.5,48Z"/></g>'
    : l('M22,14L16.5,23M18,35L11.5,43.5M14,57L7.5,65', hi, 2.4));

/* une feuille de palmier / bananier : nervure et bord */
const leaf = (x, y, dx, dy, w, fill) => {
  const nx = -dy, ny = dx, k = w / Math.hypot(dx, dy);
  const m = [x + dx * 0.5, y + dy * 0.5];
  return p(`M${f1(x)},${f1(y)}Q${f1(m[0] + nx * k)},${f1(m[1] + ny * k)} ${f1(x + dx)},${f1(y + dy)}Q${f1(m[0] - nx * k)},${f1(m[1] - ny * k)} ${f1(x)},${f1(y)}Z`, fill)
    + l(`M${f1(x + dx * 0.12)},${f1(y + dy * 0.12)}L${f1(x + dx * 0.82)},${f1(y + dy * 0.82)}`, 'rgba(255,255,255,.45)', 1.6);
};
const puff = (x, y, s, fill) => `<g transform="translate(${x} ${y}) scale(${s})">${p('M-20,8C-29,8 -31,-3 -23,-6C-23,-15 -11,-18 -6,-12C0,-20 14,-18 15,-9C25,-11 31,0 24,6C20,10 10,8 8,8Z', fill, thin)}${lite('M-18,-4C-15,-10 -8,-10 -5,-7C-9,-5 -13,-3 -18,-4Z', 0.5)}</g>`;

/* ---------- les dessins : [largeur, hauteur, dessin] ; posés par le milieu du bas ---------- */
const TALL = {
  /* -- la ferme -- */
  moulin: [92, 118, p('M31,114L37,42H55L61,114Z', '#fff3dc') + dark('M48,42H55L61,114H51Z') + p('M33,44C33,31 39,26 46,26C53,26 59,31 59,44Z', '#ef6f6c')
    + p('M40,114V99C40,92 52,92 52,99V114Z', '#b07a4b') + c(46, 60, 4.5, '#ffe08a', ' class="w-lit" stroke-width="1.8"') + c(46, 78, 4.5, '#ffe08a', ' class="w-lit" stroke-width="1.8"')
    + g('a-spin', [0, 90, 180, 270].map(a => `<g transform="rotate(${a} 46 38)">${p('M46.5,5H57L54.5,30H46.5Z', '#fffaf0', thin)}${l('M46.5,13H56M46.5,21H55.2M51,5V30', NS_INK, 1)}${l('M46,38V3', NS_INK, 2.6)}</g>`).join('') + c(46, 38, 4.2, '#ffc93c'), '46px 38px')
    + e(28, 113, 11, 4, '#7ed36f', thin) + e(66, 113.5, 13, 4, '#7ed36f', thin)],
  pommier: [60, 72, g('a-sway', p('M26,69C27.5,58 26.5,52 24,45H36C33.5,52 33,58 35,69Z', '#b07a4b')
    + p('M30,4C40,3 47,9 48,16C56,18 59,26 56,33C54,41 46,46 38,44C33,48 26,48 21,44C12,46 4,40 3,32C1,24 6,17 13,16C14,9 21,4 30,4Z', '#6fcf6a')
    + dark('M48,16C56,18 59,26 56,33C54,41 46,46 38,44C33,48 26,48 21,44C37,42 48,32 48,16Z') + lite('M12,20C14,12 22,8 29,9C22,12 16,16 12,20Z', 0.5)
    + [[16, 30], [31, 21], [44, 30], [29, 38]].map(([x, y]) => c(x, y, 3.6, '#ff6b6b', ' stroke-width="1.4"')).join(''), '30px 70px')],
  tournesol: [28, 54, g('a-sway', l('M14,52C14,42 14,34 14,22', '#4b9c4e', 3) + p('M14,41C8,39 4,35 3,30C10,30 14,34 14,39ZM14,46C20,44 24,40 25,35C18,35 14,39 14,44Z', '#7ed36f', ' stroke-width="1.4"')
    + `<g fill="#ffc93c" stroke-width="1.2">${ring(10, (i, a) => `<ellipse cx="14" cy="5" rx="3" ry="5" transform="rotate(${i * 36} 14 13)"/>`)}</g>` + c(14, 13, 5.2, '#8a5a32', ' stroke-width="1.4"'), '14px 52px')],
  foin: [48, 34, p('M11,3H36C43,3 46,10 46,17C46,25 43,31 36,31H11Z', '#f2c14e') + dark('M11,22H45.5C44.5,28 41,31 36,31H11Z') + e(11, 17, 9, 14, '#ffdf85') + l('M11,9C6.5,10 5.5,15 6.5,20C8.5,26 14.5,25 15.5,19C15.5,14 11,13 10,17', '#c98f2b', 1.8) + l('M24,8H38M26,15.5H42M23,23H36', '#c98f2b', 1.8)],
  /* -- la forêt -- */
  sapin: [52, 82, g('a-sway', fir('#3f9a63', '#8bd995', false), '26px 81px')],
  chene: [62, 74, g('a-sway', p('M26,71C28,59 26,53 22,46H40C36,53 34,59 37,71Z', '#8f6038') + p('M31,4C41,2 50,8 51,17C59,20 62,29 58,36C56,45 46,49 39,46C33,50 26,50 21,46C12,48 3,42 3,33C1,24 7,18 14,17C15,9 22,4 31,4Z', '#5f9e57')
    + dark('M51,17C59,20 62,29 58,36C56,45 46,49 39,46C33,50 26,50 21,46C38,44 51,34 51,17Z') + lite('M13,21C15,13 23,9 30,10C23,13 17,17 13,21Z') + l('M22,30C24,33 28,33 30,30M36,24C38,27 42,27 44,24', '#3f7a42', 1.8), '31px 72px')],
  souche: [42, 30, p('M8,10C9,18 6,24 2,28H40C36,24 33,18 34,10Z', '#a8703f') + dark('M24,15H33.5C34,21 36,25 40,28H27C25,24 24,20 24,15Z') + e(21, 9.5, 13.5, 6, '#ecc490') + l('M14,9.5C15,6.5 27,6.5 28,9.5C27,12.5 16,12.5 16,10', '#a8703f', 1.5) + p('M4,28C4,23 11,23 11,28Z', '#ef5f5f', thin) + c(7, 25.5, 1, '#fff', flat)],
  /* -- la banquise -- */
  sapinneige: [52, 82, g('a-sway', fir('#4fa58a', '', true), '26px 81px')],
  glacon: [54, 44, p('M5,42L10,16L20,6L27,18L25,42Z', '#bfe8fb') + p('M20,6L27,18L25,42H17L16,17Z', '#8fd0f0', flat) + p('M25,42L28,24L38,16L47,27L44,42Z', '#d6f1fd') + p('M38,16L47,27L44,42H37L35,26Z', '#a9dcf5', flat)
    + p('M5,42L10,16L20,6L27,18L25,42ZM25,42L28,24L38,16L47,27L44,42Z', 'none') + lite('M11,20L15,14L13,34L9.5,36Z', 0.8) + lite('M30,28L34,23L32,37H29Z', 0.8)],
  bonhomme: [44, 60, c(22, 43, 14.5, '#fff') + dark('M32,33C38,40 36,54 24,57.5C36,58 40,44 32,33Z', 0.1) + c(22, 21, 10.5, '#fff') + p('M13,13H31M15.5,13V4H28.5V13Z', '#5b6b9a') + c(18.5, 19, 1.5, NS_INK, flat) + c(25.5, 19, 1.5, NS_INK, flat) + p('M22,21.5L31,24L22,26Z', '#f59e45', ' stroke-width="1.2"')
    + l('M8,40L1,32M36,40L43,31', '#8f6038', 2.4) + p('M12,29C17,33 27,33 32,29L33,33C26,38 18,38 11,33Z', '#ef5f5f', thin) + g('a-flap', p('M27,33L33,45L26,46L23,35Z', '#ef5f5f', thin), '26px 34px') + c(22, 42, 1.6, NS_INK, flat) + c(22, 49, 1.6, NS_INK, flat)],
  /* -- le pays magique -- */
  champimagic: [50, 62, p('M19,30C20,44 17,52 14,59H36C33,52 30,44 31,30Z', '#fff3f9') + dark('M26,30H31C30,44 33,52 36,59H28C29,48 28,40 26,30Z') + p('M2,33C1,14 12,4 25,4C38,4 49,14 48,33C36,39 14,39 2,33Z', '#c084fc') + dark('M38,8C46,14 48.5,23 48,33C42,36 35,37 28,37.3C38,30 41,18 38,8Z') + c(15, 18, 4.5, '#ffe08a', ' stroke-width="1.4" class="w-lit"') + c(31, 13, 3.6, '#ffe08a', ' stroke-width="1.4" class="w-lit"') + c(27, 27, 5, '#ffe08a', ' stroke-width="1.4" class="w-lit"') + c(41, 26, 3, '#ffe08a', ' stroke-width="1.4" class="w-lit"')],
  cristal: [48, 50, p('M6,48L9,27L16,20L22,30L21,48Z', '#ffb3d9') + p('M19,48L20,14L27,4L35,15L33,48Z', '#d9b8ff') + p('M27,4L35,15L33,48H27Z', '#b893f0', flat) + p('M31,48L33,30L39,24L45,33L43,48Z', '#a5d8ff') + p('M19,48L20,14L27,4L35,15L33,48Z', 'none') + lite('M22,17L25,12L24,34L21.5,38Z', 0.8) + lite('M9.5,30L13,25.5L12,42L8.5,44Z', 0.8) + g('a-twinkle', p('M40,8L41.5,12L45.5,13.5L41.5,15L40,19L38.5,15L34.5,13.5L38.5,12Z', '#fff', flat), '40px 13.5px')],
  bonbon: [46, 76, g('a-sway', l('M23,44V74', NS_INK, 6.6) + l('M23,44V74', '#fff', 3) + c(23, 23, 19.5, '#ff9ecb') + `<g fill="#fff" stroke="none">${ring(6, (i, a) => `<path transform="rotate(${i * 60} 23 23)" d="M23,23C24,15 28,9 35,8C31,5 27,4 23,4C20,10 20,17 23,23Z"/>`)}</g>` + c(23, 23, 19.5, 'none') + c(23, 23, 3, '#ff9ecb', thin) + lite('M9,18C11,11 16,7 21,7C16,10 12,14 9,18Z', 0.7), '23px 74px')],
  /* -- la savane -- */
  acacia: [96, 78, g('a-sway', p('M43,75C46,62 44,53 30,40L35,36.5C44,45 47,51 48.5,57C50.5,49 55,43 65,35.5L69,39C57,49 54,61 55,75Z', '#8a5a3a') + p('M4,35C6,25 17,22 23,25C27,14 41,12 50,16C58,10 75,14 76,25C85,22 93,28 91,37C80,43 66,38 58,41C46,45 36,39 25,41C16,43 6,41 4,35Z', '#a9c653') + dark('M4,35C20,38 40,34 56,36C70,37 82,36 91.5,33C92,35 91.5,36 91,37C80,43 66,38 58,41C46,45 36,39 25,41C16,43 6,41 4,35Z') + lite('M28,24C31,18 41,17 47,19C40,20 34,21 28,24Z'), '48px 76px')],
  herbes: [42, 36, g('a-sway', p('M20,34C18,24 12,15 4,11C9,19 11,27 12,34ZM21,34C20,20 19,11 15,3C25,11 27,24 26,34ZM24,34C26,24 32,14 39,9C35,18 33,27 32,34Z', '#e8b64a', thin) + p('M12,34C12,28 9,22 5,19C15,21 18,28 18,34ZM27,34C28,27 32,22 37,20C33,24 33,30 33,34Z', '#f7d774', thin), '21px 34px')],
  rocher: [54, 34, p('M3,32C2,22 9,14 17,15C20,6 33,4 38,12C47,12 53,21 51,32Z', '#c9a184') + dark('M38,12C47,12 53,21 51,32H33C40,28 41,18 38,12Z') + lite('M8,24C9,19 13,17 17,18C14,20 11,22 8,24Z')],
  termitiere: [38, 54, p('M4,52C7,42 7,34 11,27C11,17 15,14 16,5C19,1 23,3 23,8C27,15 26,20 29,26C32,34 31,44 35,52Z', '#d98f5a') + dark('M23,8C27,15 26,20 29,26C32,34 31,44 35,52H25C26,38 23,24 21,3.5C22.5,4.5 23,6 23,8Z') + e(18, 40, 3.5, 5, '#7a4528', ' stroke-width="1.4"') + l('M13,30C15,32 18,32 20,30M15,18C17,20 19,20 21,18', '#a8623a', 1.6)],
  /* -- la jungle -- */
  bambou: [44, 92, g('a-sway', [[10, 14, '#7ccb5b'], [21, 4, '#94d86c'], [32, 20, '#69bd55']].map(([x, y, col]) => p(`M${x - 3.5},89L${x - 3},${y}C${x - 3},${y - 3} ${x + 3},${y - 3} ${x + 3},${y}L${x + 3.5},89Z`, col, thin) + [0.3, 0.55, 0.8].map(k => l(`M${x - 4.5},${f1(y + (89 - y) * k)}H${x + 4.5}`, NS_INK, 1.6)).join('')).join('')
    + leaf(21, 24, -17, 7, 4, '#4fae63') + leaf(23, 42, 17, 6, 4, '#4fae63') + leaf(10, 38, -9, 10, 3.5, '#4fae63') + leaf(33, 34, 10, -9, 3.5, '#4fae63'), '22px 90px')],
  palme: [68, 62, g('a-sway', leaf(34, 58, -30, -20, 11, '#1f9a72') + leaf(34, 58, 30, -22, 11, '#1f9a72') + leaf(34, 58, -17, -44, 11, '#2fb887') + leaf(34, 58, 19, -44, 11, '#2fb887') + leaf(34, 58, 1, -54, 10, '#53d3a0'), '34px 58px')],
  /* -- le lagon -- */
  palmier: [88, 102, p('M35,98C39,76 42,54 50,34L57,37C51,56 49,78 50,98Z', '#c9925c') + dark('M49,60C52,48 54,42 57,37L53,35.5C49,58 46,78 45,98H50C49,84 48,72 49,60Z') + l('M39.5,82L48.5,83M42,68L50,70M45,54L52,56', NS_INK, 1.4) + g('a-sway', leaf(53, 34, -40, 6, 8, '#2fa35f') + leaf(53, 34, 32, 14, 8, '#2fa35f') + leaf(53, 34, -31, -19, 8, '#46bd72') + leaf(53, 34, 31, -13, 8, '#46bd72') + leaf(53, 34, -1, -30, 8, '#63d088') + c(48, 40, 4.2, '#8a5a32', thin) + c(57, 41, 4.2, '#8a5a32', thin), '53px 36px')],
  parasol: [60, 62, l('M30,16L33,59', NS_INK, 4.6) + l('M30,16L33,59', '#fff3dc', 1.8) + p('M3,30C6,12 20,4 30,4C42,4 55,13 57,30C48,25 42,26 39,30C33,25 26,25 21,30C16,26 9,26 3,30Z', '#ff7a7a') + p('M30,4C24,9 21,19 21,30C26,25 33,25 39,30C39,19 36,9 30,4Z', '#fff', thin) + e(42, 58, 15, 3, '#7dd3fc', thin)],
  chateausable: [52, 42, p('M4,40V24H8V20H14V24H20V14H23V10H29V14H32V24H38V20H44V24H48V40Z', '#f0c987') + dark('M32,24H38V20H44V24H48V40H34Z') + p('M21,40V33C21,28 31,28 31,33V40Z', '#b9854c', thin) + l('M26,10V3', NS_INK, 1.8) + g('a-flap', p('M26,3L35,5.5L26,8Z', '#ff7a7a', ' stroke-width="1.2"'), '26px 5px')]
};

/* un quatrième élément : ce qu'on ne voit que la nuit, au-dessus du voile */
const MARK = {
  moulin: TALL.moulin,
  /* la maison dans le grand arbre : porte, fenêtre qui s'allume, lanterne qui se balance */
  arbrecabane: [104, 126, p('M32,122C40,106 40,88 36,68H68C64,88 64,106 74,122C67,119 61,123 53,121C45,123 39,119 32,122Z', '#a8703f') + dark('M58,68H68C64,88 64,106 74,122C68,119.5 63,121.5 58,121.5C60,100 60,84 58,68Z')
    + p('M52,4C66,3 77,11 79,20C93,20 102,32 99,45C97,60 83,69 69,65C58,72 44,72 35,65C20,69 7,60 6,45C4,32 13,21 26,20C29,10 39,4 52,4Z', '#57a55c') + dark('M79,20C93,20 102,32 99,45C97,60 83,69 69,65C58,72 44,72 35,65C62,64 80,46 79,20Z') + lite('M22,28C24,18 36,10 48,11C36,15 28,20 22,28Z')
    + l('M28,44C31,48 36,48 39,44M54,34C57,38 62,38 65,34M66,52C69,56 74,56 77,52', '#3f7a42', 2) + p('M45,121V103C45,94 60,94 60,103V121Z', '#e9c391') + c(56, 109, 1.6, NS_INK, flat) + c(52, 82, 6.5, '#ffe08a', ' class="w-lit"') + l('M52,75.5V88.5M45.5,82H58.5', NS_INK, 1.6)
    + g('a-swing', l('M82,60V71', NS_INK, 1.8) + p('M77,71H87V82H77Z', '#ffd95a', ' class="w-lit"') + l('M77,71L82,67L87,71', NS_INK, 1.8), '82px 60px')],
  igloo: [104, 86, l('M52,28V6', NS_INK, 2) + g('a-flap', p('M52,6L68,10L52,15Z', '#ff7a7a', thin), '52px 10px') + p('M5,82C5,48 26,28 52,28C78,28 99,48 99,82Z', '#f7fcff') + dark('M76,36C90,45 99,60 99,82H72C82,66 82,50 76,36Z', 0.1)
    + l('M10,64H94M20,46H84M36,32.5H68M30,64V46M52,46V28M74,64V46M42,46V33M62,46V33M20,82V64M84,82V64', '#9cc7e6', 1.8) + p('M31,82V68C31,53 65,53 65,68V82Z', '#dff1fc') + p('M38,82V70C38,59 58,59 58,70V82Z', '#33587f') + p('M42,82V73C42,65 54,65 54,73V82Z', '#ffe08a', ' class="w-lit" stroke="none"')],
  /* le château sur son nuage, sous l'arc-en-ciel */
  chateau: [120, 122, [['#ff8fa3', 54], ['#ffc46b', 48.5], ['#fff08a', 43], ['#8fe3a8', 37.5], ['#8fc7ff', 32]].map(([col, r]) => l(`M${60 - r},104A${r},${r * 1.55} 0 0 1 ${60 + r},104`, col, 6)).join('')
    + p('M28,102V62H44V102Z', '#ffe9f6') + p('M76,102V62H92V102Z', '#ffe9f6') + p('M44,102V50H76V102Z', '#fff5fb') + dark('M66,50H76V102H66ZM86,62H92V102H86Z') + p('M25,63L36,42L47,63Z', '#c084fc') + p('M73,63L84,42L95,63Z', '#c084fc') + p('M40,51L60,24L80,51Z', '#f472b6')
    + l('M60,25V13M36,43V34M84,43V34', NS_INK, 1.8) + g('a-flap', p('M60,13L71,16L60,20Z', '#ffc93c', ' stroke-width="1.3"'), '60px 16px') + g('a-flap', p('M36,34L44,36.5L36,39Z', '#7dd3fc', ' stroke-width="1.3"'), '36px 36px', 1) + g('a-flap', p('M84,34L92,36.5L84,39Z', '#7dd3fc', ' stroke-width="1.3"'), '84px 36px', 2)
    + p('M53,102V88C53,78 67,78 67,88V102Z', '#a86ad8') + c(60, 66, 5, '#ffe08a', ' class="w-lit" stroke-width="1.8"') + p('M33,82V75C33,71 39,71 39,75V82ZM81,82V75C81,71 87,71 87,75V82Z', '#ffe08a', ' class="w-lit" stroke-width="1.8"')
    + p('M16,118C6,118 4,106 14,104C15,95 28,94 33,99C39,92 52,94 56,100C63,93 78,94 82,101C90,95 104,98 104,106C114,108 112,118 102,118Z', '#fff') + dark('M16,118C10,118 6,113 8,109C30,115 80,115 111,111C110,115 107,118 102,118Z', 0.09)],
  baobab: [120, 122, p('M36,118C43,98 36,76 38,60C34,51 23,47 14,38L20,33C30,41 40,45 46,51C46,41 42,28 44,17H51C51,28 55,39 58,47C61,37 65,24 72,15L77,19C73,31 69,43 69,51C77,45 88,41 99,32L104,38C95,47 84,51 79,60C81,76 75,98 84,118C75,115 67,119 60,116C52,119 45,115 36,118Z', '#c08d62') + dark('M69,51C77,45 88,41 99,32L104,38C95,47 84,51 79,60C81,76 75,98 84,118C77,115.5 71,118 65,117.5C68,96 70,72 69,51Z') + l('M48,72C50,84 48,98 46,108M58,66C60,80 59,96 60,106', '#9a6a42', 2)
    + g('a-sway', puff(16, 32, 0.92, '#a9c653') + puff(47, 14, 0.9, '#b8d25f') + puff(76, 14, 0.94, '#a9c653') + puff(103, 31, 0.86, '#b8d25f'), '60px 60px')
    + g('a-swing', l('M92,42V74', NS_INK, 1.8) + c(92, 82, 8.5, '#6b5a68') + c(92, 82, 3.6, '#f2c56a', thin), '92px 42px')],
  /* la cascade : l'eau glisse sur la roche (traits en mouvement) */
  cascade: [108, 122, p('M7,112C2,94 9,82 10,66C7,44 18,24 36,17C46,8 64,8 73,17C91,23 102,44 97,66C99,82 106,94 101,112Z', '#a2aba6') + dark('M73,17C91,23 102,44 97,66C99,82 106,94 101,112H76C84,84 84,46 73,17Z') + l('M18,56C22,60 24,66 22,72M88,48C84,54 84,60 88,66M16,90C20,92 22,96 22,100', '#78827d', 2)
    + p('M36,17C44,24 64,24 73,17L78,104H31Z', '#7fd4f3') + [0, 1].map(i => g('a-fall', `<g stroke="#fff" stroke-width="3.2" stroke-dasharray="11 15"><path d="M42,28L38.5,98" stroke-dashoffset="${i * 13}"/><path d="M50,28L48,99" stroke-dashoffset="${9 + i * 13}"/><path d="M59,28L60,99" stroke-dashoffset="${17 + i * 13}"/><path d="M67,28L70.5,98" stroke-dashoffset="${4 + i * 13}"/></g>`, '', i)).join('')
    + p('M12,40C10,28 22,18 34,19C38,26 34,32 28,31C26,38 18,42 12,40ZM74,18C88,18 98,30 96,42C88,44 82,38 80,32C74,32 71,24 74,18Z', '#4fc48c') + e(54, 108, 47, 11, '#63c6ea') + g('a-foam', [[36, 104, 7], [47, 107, 8], [59, 107, 8], [71, 104, 7]].map(([x, y, r]) => c(x, y, r, '#fff', ' stroke="none" opacity=".92"')).join(''), '54px 110px') + leaf(12, 114, -9, -20, 5, '#2fb887') + leaf(14, 114, 12, -17, 5, '#1f9a72') + leaf(96, 114, 9, -21, 5, '#2fb887') + leaf(94, 114, -11, -16, 5, '#1f9a72')],
  /* le phare sur son rocher ; la nuit, son faisceau tourne */
  phare: [76, 126, p('M25,104L30,38H46L51,104Z', '#fff') + p('M28.5,58L29.5,44H46.5L47.5,58ZM26,90L27.5,74H48.5L50,90Z', '#ef6f6c') + dark('M41,38H46L51,104H43Z') + p('M29,38V22H47V38Z', '#ffe08a', ' class="w-lit"') + l('M35,22V38M41,22V38', NS_INK, 1.4) + p('M26,23L38,9L50,23Z', '#ef6f6c') + p('M25,39H51V43H25Z', '#5b6b9a') + p('M34,104V95C34,90 42,90 42,95V104Z', '#5b6b9a', thin)
    + p('M4,120C4,108 14,101 24,103C32,97 46,97 52,103C63,101 72,109 72,120Z', '#a2aba6') + dark('M52,103C63,101 72,109 72,120H46C54,116 55,108 52,103Z') + l('M2,121C10,117 18,123 26,120C36,117 42,123 52,120C60,117 66,122 74,120', '#fff', 3), g('a-beam', p('M38,25L-46,4V50Z', '#fff2a8', flat), '38px 25px')]
};

/* au ras du sol (dans le grand SVG, centrés) */
const PETALS = ['#ff8fb5', '#fff', '#ffc93c', '#b58cff'];
const SMALL = {
  fleur: k => l('M0,2V9', '#4b9c4e', 1.8) + `<g fill="${PETALS[k % 4]}" stroke-width=".9">${ring(5, (i, a) => c(f1(Math.cos(a) * 3.8), f1(Math.sin(a) * 3.8), 2.8, PETALS[k % 4]))}</g>` + c(0, 0, 2.2, k % 4 === 2 ? '#fff7ed' : '#ffc93c', flat),
  touffe: () => l('M-6,6C-6,1 -8,-3 -10,-5M0,6C0,0 0,-5 -1,-8M6,6C6,1 8,-3 11,-5', 'rgba(30,110,60,.55)', 2.4),
  champi: () => p('M-3,2H3C3,5 4,7 5,9H-5C-4,7 -3,5 -3,2Z', '#fff3dc', ' stroke-width="1.3"') + p('M-10,3C-10,-5 -5,-9 0,-9C5,-9 10,-5 10,3C6,5 -6,5 -10,3Z', '#ef5f5f', ' stroke-width="1.5"') + `<g fill="#fff" stroke="none">${c(-4, -3, 1.8, '#fff')}${c(3, -5, 1.6, '#fff')}${c(5, 0, 1.4, '#fff')}</g>`,
  fougere: () => l('M0,8C-3,2 -8,-2 -13,-3M0,8C0,0 -1,-6 -4,-11M0,8C3,1 8,-3 13,-4', '#2f8a55', 2.6) + l('M-7,-1L-9,3M-10,-3L-10,-7M-2,-4L-7,-6M7,-1L9,3M10,-3L9,-8M-1,-2L4,-5', '#2f8a55', 1.8),
  neige: () => e(0, 3, 15, 5, '#fff', flat) + e(3, 5, 12, 3, '#c5e2f5', flat),
  eclat: () => p('M0,-7L1.6,-1.6L7,0L1.6,1.6L0,7L-1.6,1.6L-7,0L-1.6,-1.6Z', '#8fd0f0', flat),
  etoile: k => p('M0,-7L2,-2.2L7,-2L3,1.4L4.4,6.6L0,3.6L-4.4,6.6L-3,1.4L-7,-2L-2,-2.2Z', ['#ffe08a', '#ff9ecb', '#a5d8ff'][k % 3], ' stroke-width="1"'),
  paille: () => l('M-8,6C-8,1 -10,-3 -13,-5M-3,6C-3,-1 -4,-6 -6,-9M3,6C3,-1 4,-6 6,-9M8,6C8,1 10,-3 13,-5', '#c98f2b', 2.2),
  caillou: () => p('M-10,6C-10,0 -6,-3 -2,-2C1,-6 8,-4 9,1C11,3 11,5 10,6Z', '#d9b08c', ' stroke-width="1.4"') + lite('M-6,2C-5,0 -3,0 -2,0C-3,1 -4,2 -6,2Z', 0.6),
  hibiscus: k => `<g stroke-width="1.1">${ring(5, (i, a) => e(0, -5.5, 3.7, 5, k % 2 ? '#ff7a9c' : '#ffb347', ` transform="rotate(${i * 72})"`))}</g>` + l('M0,0L4,-6', '#ffe08a', 2) + c(0, 0, 1.8, '#c2264f', flat),
  coquillage: k => p('M0,6C-7,5 -9,-1 -6,-5C-3,-9 3,-9 6,-5C9,-1 7,5 0,6Z', ['#ffd6e4', '#ffe9c7'][k % 2], ' stroke-width="1.4"') + l('M0,5V-7M-1,5L-5,-4M1,5L5,-4', '#d98aa5', 1.1),
  asterie: () => p('M0,-9L2.6,-3L9,-2.6L4,1.6L5.8,8L0,4.4L-5.8,8L-4,1.6L-9,-2.6L-2.6,-3Z', '#ff9f6b', ' stroke-width="1.5"') + `<g fill="#fff" stroke="none" opacity=".8">${c(0, 0, 1.1, '#fff')}${c(0, -4, 0.9, '#fff')}${c(3, 3, 0.9, '#fff')}${c(-3, 3, 0.9, '#fff')}</g>`
};
export const LAND_ART = Object.freeze({ tall: Object.keys(TALL), mark: Object.keys(MARK), small: Object.keys(SMALL) });

/* ---------- les petites vies de chaque milieu : [dessin, classe d'animation] ---------- */
const wings = (a, b) => `<svg viewBox="0 0 24 18">${p('M12,9C7,0 1,1 2,7C2,11 7,11 12,9ZM12,9C8,12 4,15 7,16.5C10,17 12,13 12,9Z', a, ' stroke-width="1.2"')}${p('M12,9C17,0 23,1 22,7C22,11 17,11 12,9ZM12,9C16,12 20,15 17,16.5C14,17 12,13 12,9Z', b, ' stroke-width="1.2"')}<path d="M12,4V14" stroke-width="2"/></svg>`;
const FLAKE = '<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="4" fill="#fff" stroke="#b9dcf2" stroke-width="1"/></svg>';
const SPARK = '<svg viewBox="0 0 16 16"><path d="M8,0L10,6L16,8L10,10L8,16L6,10L0,8L6,6Z" fill="#fff" stroke="none"/></svg>';
const LEAFLET = '<svg viewBox="0 0 14 10"><path d="M1,5C4,0 10,0 13,5C10,10 4,10 1,5Z" fill="#e8a13c" stroke-width="1"/><path d="M3,5H11" stroke-width=".8"/></svg>';
const FIREFLY = '<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5.5" fill="#fff2a8" opacity=".45" stroke="none"/><circle cx="6" cy="6" r="2.4" fill="#ffe45c" stroke="none"/></svg>';
const BIRDS = '<svg viewBox="0 0 60 22"><path d="M2,6C7,3 11,5 14,11C17,5 21,3 26,6" stroke-width="2.6"/><path d="M36,11C40,9 43,10 46,15C49,10 52,9 56,11" stroke-width="2.2"/></svg>';
const DUCK = `<svg viewBox="0 0 34 30">${p('M4,18C8,17 11,19 14,17C12,13 13,6 20,5C27,4 30,10 27,15C31,16 31,24 24,26C16,28 5,27 4,18Z', '#ffd23f')}${p('M27,10L33,12L27,14.5Z', '#f59e45', ' stroke-width="1.4"')}${c(22, 10, 1.5, NS_INK, flat)}${l('M14,20C17,23 21,22 22,19', NS_INK, 1.6)}${l('M1,27C6,24 11,29 17,27C23,25 28,29 33,26', '#fff', 2.4)}</svg>`;
const SAIL = `<svg viewBox="0 0 46 48">${l('M22,34V4', NS_INK, 2.4)}${p('M24,6C36,14 38,24 38,30H24Z', '#fff')}${p('M20,10V30H9C11,22 14,15 20,10Z', '#ff9ecb')}${p('M4,34H42C40,41 35,44 30,44H15C9,44 5,40 4,34Z', '#e08a4c')}${l('M1,45C7,42 12,47 19,45C27,43 33,47 45,44', '#fff', 2.6)}</svg>`;
const FISH = `<svg viewBox="0 0 34 22">${p('M3,11C9,3 20,3 26,11L33,5V17L26,11C20,19 9,19 3,11Z', '#ff9f6b', thin)}${c(10, 9.5, 1.5, NS_INK, flat)}${l('M16,7C18,10 18,12 16,15', NS_INK, 1.3)}</svg>`;
const LILY = `<svg viewBox="0 0 44 22">${e(22, 15, 20, 6, '#4fc48c')}${p('M22,15L42,11L41,18Z', '#5cc8ea', flat)}${p('M22,14C16,12 15,7 17,4C20,6 21,8 22,3C23,8 24,6 27,4C29,7 28,12 22,14Z', '#ffc4dd', ' stroke-width="1.3"')}</svg>`;
const ICE = `<svg viewBox="0 0 46 24">${p('M4,12L12,4H34L42,12L36,19H11Z', '#f4fbff')}${p('M4,12L11,19H36L42,12L40,17L35,22H12L6,17Z', '#a9dcf5', thin)}</svg>`;
const WAVE = '<svg viewBox="0 0 90 12" preserveAspectRatio="none"><path d="M2,8C10,2 18,2 26,7C34,12 42,3 50,5C58,7 66,11 74,6C80,3 85,4 88,7" stroke="#fff" stroke-width="3" opacity=".75"/></svg>';

/* ---------- le sol ---------- */
/* couleur du sol [haut, bas], liseré, motifs */
const GROUND = {
  ferme: ['#b4e97c', '#93d968', '#7cc557'], foret: ['#77b862', '#5c9f54', '#4c8747'], banquise: ['#fbfeff', '#dcf0fc', '#b7dcf2'],
  magie: ['#e9d3ff', '#d3b4fb', '#b993ea'], savane: ['#f9dc8c', '#f1c263', '#dca548'], jungle: ['#3fbf92', '#219f79', '#178562'], lagon: ['#fdebbd', '#f5d797', '#e2bd74']
};
const OUT = 420;                                /* le sol déborde du plateau (tablette, ordinateur) : jamais de bord vide */
/* un bord ondulé, de x0 à x1 (portrait) ou de y0 à y1 (paysage) ; amp régulière, bosses de `step` */
function edge(wide, at, from, to, step, amp) {
  let s = '', k = 0;
  const P = (a, b) => (wide ? f1(b) + ',' + f1(a) : f1(a) + ',' + f1(b));
  for (let v = from; v < to; v += step, k++) s += ' Q' + P(v + step / 2, at + (k % 2 ? amp : -amp)) + ' ' + P(v + step, at);
  return { start: P(from, at), curve: s };
}
/* l'étendue d'un milieu, de son entrée jusqu'au bout du monde (le suivant la recouvre) */
function field(L, a, lift = 0) {
  const wide = L.kind === 'paysage', H = HORIZON[L.kind];
  if (wide) {
    if (a <= 0) return `M${-OUT},${H}H${L.VW + OUT}V${L.VH + OUT}H${-OUT}Z`;
    const w = edge(true, a - lift, H, L.VH + OUT, 46, 9);
    return `M${w.start}${w.curve}H${L.VW + OUT}V${H}Z`;
  }
  if (a <= H) return `M${-OUT},${H}H${L.VW + OUT}V${L.VH + OUT}H${-OUT}Z`;
  const w = edge(false, a - lift, -OUT, L.VW + OUT, 46, 8);
  return `M${w.start}${w.curve}V${L.VH + OUT}H${-OUT}Z`;
}
/* à l'horizon (paysage) : la silhouette de chaque milieu, posée sur la ligne du sol */
const SKYLINE = {
  ferme: (a, b, y) => hump(a, b, y, 34, '#a5dd86') + hump(a + 90, b - 30, y, 22, '#8fd070'),
  foret: (a, b, y) => many(a, b, 26, (x, i) => `<path d="M${x - 15},${y}L${x},${y - 34 - (i % 3) * 9}L${x + 15},${y}Z" fill="${i % 2 ? '#5fa877' : '#4c9468'}"/>`),
  banquise: (a, b, y) => many(a, b, 62, (x, i) => `<path d="M${x - 44},${y}L${x - 6},${y - 42 - (i % 2) * 16}L${x + 8},${y - 34}L${x + 44},${y}Z" fill="#bfe0f4"/><path d="M${x - 17},${y - 30 - (i % 2) * 11}L${x - 6},${y - 42 - (i % 2) * 16}L${x + 8},${y - 34}L${x + 13},${y - 28}L${x + 4},${y - 24}L${x - 5},${y - 30}Z" fill="#fff"/>`),
  magie: (a, b, y) => hump(a, b, y, 30, '#d9b8ff') + hump(a + 40, b + 10, y, 20, '#f7c1e4'),
  savane: (a, b, y) => `<path d="M${a},${y}L${a + 26},${y - 22}H${a + 74}L${a + 98},${y}Z" fill="#e8a868"/>` + hump(a + 70, b, y, 16, '#f0bd72'),
  jungle: (a, b, y) => many(a, b, 30, (x, i) => `<circle cx="${x}" cy="${y - 8}" r="${22 + (i % 3) * 5}" fill="${i % 2 ? '#38a583' : '#2a9272'}"/>`),
  lagon: () => ''
};
const hump = (a, b, y, h, col) => `<path d="M${a},${y}C${a + (b - a) * 0.25},${y - h * 1.3} ${a + (b - a) * 0.7},${y - h * 1.3} ${b},${y}Z" fill="${col}"/>`;
const many = (a, b, step, fn) => { let s = ''; for (let x = a + step / 2, i = 0; x < b; x += step, i++) s += fn(Math.round(x), i); return s; };
/* taches de couleur au sol, propres à chaque milieu (positions : les emplacements libres du plan, un sur n) */
/* la ferme : un carré de potager, deux rangs de jeunes pousses */
const SPROUTS = [[-23, -3], [-11, -3], [1, -3], [13, -3], [25, -3], [-26, 7], [-13, 7], [0, 7], [13, 7], [26, 7]].map(([x, y]) => `M${x},${y}l-3.5,-5.5M${x},${y}v-8M${x},${y}l3.5,-5.5`).join('');
const PATCH = {
  ferme: (x, y, i) => (i % 3 ? e(x, y, 30, 9, '#c6f08f', '') : `<g transform="translate(${x} ${y})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-31,-9H33L38,11H-38Z" fill="#c39561" stroke="#9a6d3d" stroke-width="2"/><path d="M-29,-2H31M-32,8H33" stroke="#9a6d3d" stroke-width="3"/><path d="${SPROUTS}" stroke="#3f9a4c" stroke-width="2"/></g>`),
  foret: (x, y, i) => e(x, y, 32, 9, i % 2 ? '#8ac86f' : '#549348', ''),
  banquise: (x, y, i) => (i % 2 ? `<path d="M${x - 26},${y}L${x - 8},${y - 5}L${x + 4},${y + 5}L${x + 26},${y - 1}M${x - 8},${y - 5}L${x - 12},${y - 14}" fill="none" stroke="#a9d6f0" stroke-width="2"/>` : e(x, y, 34, 8, '#eaf6fd', '')),
  magie: (x, y, i) => e(x, y, 30, 9, i % 2 ? '#f3defd' : '#c9a4f5', ''),
  savane: (x, y, i) => (i % 2 ? `<path d="M${x - 20},${y}L${x - 4},${y + 4}L${x + 6},${y - 5}L${x + 22},${y}M${x - 4},${y + 4}L${x - 8},${y + 12}" fill="none" stroke="#d9a34a" stroke-width="2"/>` : e(x, y, 34, 9, '#fbe7a8', '')),
  jungle: (x, y, i) => e(x, y, 32, 10, i % 2 ? '#5fd3a6' : '#17876a', ''),
  lagon: (x, y, i) => e(x, y, 30, 8, i % 2 ? '#fff4d4' : '#ecc985', '')
};

export function landHTML(L) {
  const wide = L.kind === 'paysage', H = HORIZON[L.kind];
  const at = o => `left:${f1(o.x / L.VW * 100)}%;top:${f1(o.y / L.VH * 100)}%`;
  let s = `<svg class="vl-map" viewBox="0 0 ${L.VW} ${L.VH}" preserveAspectRatio="none" focusable="false" stroke="none"><defs>`
    + L.zones.map(z => `<linearGradient id="vlz-${z.id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${f1(wide ? H : z.a)}" y2="${f1(wide ? L.VH : z.b)}"><stop offset="0" stop-color="${GROUND[z.id][0]}"/><stop offset="1" stop-color="${GROUND[z.id][1]}"/></linearGradient>`).join('')
    + `<linearGradient id="vlz-mer" gradientUnits="userSpaceOnUse" x1="${wide ? L.shore : 0}" x2="${wide ? L.VW : 0}" y1="${wide ? 0 : L.shore}" y2="${wide ? 0 : L.VH}"><stop offset="0" stop-color="#7fe0ee"/><stop offset="1" stop-color="#3aa9dd"/></linearGradient></defs>`;
  if (wide) L.zones.forEach((z, i) => { s += `<g>${SKYLINE[z.id](i ? z.a : -OUT, z.b, H + 2)}</g>`; });
  for (const z of L.zones) {
    const lip = GROUND[z.id][2];
    if (z.a > H) s += `<path d="${field(L, z.a, 6)}" fill="${lip}"/>`;
    s += `<path d="${field(L, z.a)}" fill="url(#vlz-${z.id})"/>`;
    /* taches : sur un emplacement libre sur sept */
    s += L.spots.filter(o => o.zone === z.id && o.ground === 'grass').filter((_, i) => i % 7 === 3).map((o, i) => PATCH[z.id](o.x, o.y, i)).join('');
  }
  /* la mer du lagon : écume, bord clair, eau */
  const sea = (d, col) => `<path d="${field(L, L.shore, d)}" fill="${col}"/>`;
  s += sea(12, '#e9cd8c') + sea(6, '#fff') + sea(0, 'url(#vlz-mer)');
  if (L.pool) {
    const o = L.pool;
    s += `<ellipse cx="${o.cx}" cy="${o.cy + 4}" rx="${o.rx + 8}" ry="${o.ry + 7}" fill="#a9d6f0"/><ellipse cx="${o.cx}" cy="${o.cy}" rx="${o.rx + 5}" ry="${o.ry + 4}" fill="#fff"/><ellipse cx="${o.cx}" cy="${o.cy}" rx="${o.rx}" ry="${o.ry}" fill="#57b8e6" stroke="${NS_INK}" stroke-width="2"/>`
      + `<path d="M${o.cx - 46},${o.cy - 12}q12,-5 24,0M${o.cx + 10},${o.cy + 13}q12,-5 24,0" fill="none" stroke="#c9ecff" stroke-width="2.6" stroke-linecap="round"/>`;
  }
  /* le ponton, au bout du chemin */
  const q = L.pier, plank = i => (wide ? `M${q.x + 4 + i * 11},${q.y - 15}V${q.y + 15}` : `M${q.x - 15},${q.y + 4 + i * 11}H${q.x + 15}`);
  s += `<g stroke="${NS_INK}" stroke-width="2" stroke-linejoin="round"><path d="${wide ? `M${q.x - 2},${q.y - 15}H${q.x + 54}V${q.y + 15}H${q.x - 2}Z` : `M${q.x - 15},${q.y - 2}V${q.y + 54}H${q.x + 15}V${q.y - 2}Z`}" fill="#d9a066"/><path d="${[0, 1, 2, 3, 4].map(plank).join('')}" stroke-width="1.5"/></g>`;
  /* le chemin et ses cases */
  s += `<path class="v-way-edge" d="${L.path}"/><path class="v-way" d="${L.path}"/>`;
  for (const t of L.tiles) s += `<g transform="translate(${t.x} ${t.y}) scale(1 .7) rotate(${t.rot})"><rect class="v-tile c${t.c}" x="-11" y="-11" width="22" height="22" rx="6"/></g>`;
  for (const d of L.door) s += `<g class="v-stop s-${d.id}" transform="translate(${d.x} ${d.y})"><ellipse class="v-stop-edge" rx="25" ry="14"/><ellipse class="v-stop-top" rx="20" ry="10.5"/></g>`;
  s += `<g stroke="${NS_INK}" stroke-linejoin="round" stroke-linecap="round">` + L.decor.filter(d => !d.tall).map((d, i) => `<g transform="translate(${d.x} ${d.y})">${SMALL[d.t](i)}</g>`).join('') + '</g></svg>';

  /* un calque par milieu : grands décors, panneau, petites vies */
  const piece = (o, [w, h, body], cls) => `<span class="vl-d ${cls}" style="${at(o)};--w:${f1(w * o.s)}">${layers(w, h, body)}</span>`;
  /* les vitres allumées, reprises du dessin et posées au-dessus du voile de la nuit */
  const lights = o => { const [w, h, body, night = ''] = MARK[o.t], lit = night + (body.match(/<\w+ [^>]*class="w-lit"[^>]*>/g) || []).join(''); return lit && piece(o, [w, h, lit], 'w-glow'); };
  const mote = (cls, x, y, w, svg, i = 0) => `<span class="vl-a ${cls}" style="${at({ x, y })};--w:${w};--i:${i}">${svg.replace('<svg ', `<svg fill="none" stroke="${NS_INK}" stroke-linejoin="round" stroke-linecap="round" `)}</span>`;
  for (const z of L.zones) {
    const len = z.b - z.a;
    /* un point du milieu : t le long du chemin (0 à 1), u en travers (0 à 1) */
    const pt = (t, u) => (wide ? [z.a + len * t, H + 20 + (L.VH - H - 30) * u] : [L.VW * u, z.a + len * t]);
    const put = (list, cls, w, svg) => list.map(([t, u], i) => mote(cls, ...pt(t, u), w, svg, i)).join('');
    s += `<div class="vl-z" data-z="${z.id}">`;
    s += L.marks.filter(o => o.zone === z.id).map(o => piece(o, MARK[o.t], 'is-mark') + lights(o)).join('');
    s += L.decor.filter(d => d.tall && d.zone === z.id).sort((a, b) => a.y - b.y).map(d => piece(d, TALL[d.t], '')).join('');
    if (z.id === 'ferme') s += put([[0.42, 0.3], [0.8, 0.72], [0.6, 0.15]], 'a-flit', 22, wings('#ffb3d9', '#ff8fc4'));
    if (z.id === 'foret') s += put([[0.1, 0.2], [0.15, 0.7], [0.3, 0.45]], 'a-leaf', 11, LEAFLET) + put([[0.2, 0.25], [0.35, 0.8], [0.5, 0.35], [0.65, 0.65], [0.8, 0.2], [0.9, 0.8]], 'a-fire w-glow', 13, FIREFLY);
    if (z.id === 'banquise') s += put([[0.02, 0.08], [0.1, 0.3], [0, 0.5], [0.08, 0.72], [0.02, 0.92], [0.12, 0.2], [0.06, 0.62], [0.1, 0.84]], 'a-snow', 8, FLAKE) + (L.pool ? mote('a-bob', L.pool.cx + 52, L.pool.cy + 14, 38, ICE) : '');
    if (z.id === 'magie') s += put([[0.12, 0.62], [0.3, 0.3], [0.45, 0.85], [0.6, 0.5], [0.75, 0.15], [0.9, 0.7]], 'a-star', 14, SPARK);
    if (z.id === 'savane') s += put([[0.16, 0]], 'a-fly', 48, BIRDS);
    if (z.id === 'jungle') s += put([[0.35, 0.6], [0.7, 0.3]], 'a-flit', 24, wings('#6fd3ff', '#3fa9ee'));
    if (z.id === 'lagon') {
      const shy = L.marks.find(o => o.zone === z.id).x < L.VW / 2 ? 1 : 0;             /* portrait : l'autre bord que le phare */
      const sea2 = (d, u) => (wide ? [L.shore + d, H + 60 + (L.VH - H - 80) * u] : [L.VW * u, L.shore + d]);
      s += [[26, 0.24], [60, 0.7], [96, 0.3], [130, 0.75]].map(([d, u], i) => mote('a-wave', ...sea2(d, u), 90, WAVE, i)).join('')
        + mote('a-bob', ...sea2(wide ? 70 : 44, wide ? 0.82 : shy ? 0.88 : 0.12), 26, DUCK) + mote('a-sail', ...sea2(wide ? 200 : 128, wide ? 0.06 : 0.1), 44, SAIL)
        + mote('a-jump', ...sea2(wide ? 120 : 100, wide ? 0.5 : 0.52), 26, FISH) + mote('a-bob', ...sea2(wide ? 96 : 150, wide ? 0.97 : shy ? 0.9 : 0.1), 36, LILY, 1);
    }
    s += '</div>';
  }
  /* le voile du soir, puis ce qui reste lisible la nuit : les panneaux */
  s += '<div class="vl-veil"></div>';
  s += L.signs.map(o => `<span class="vl-zs" data-z="${o.zone}" style="${at(o)};--w:${SIGN.w};--h:${SIGN.h}"><b>${o.name}</b></span>`).join('');
  return s;
}
