/* ============ LES DESSINS DES EXERCICES (v2.14) ============
   Chaînes SVG pures (aucun DOM, testées par tests/minijeux.test.mjs) : un dessin par jeu du registre (js/games/index.js), qui dit
   ce qu'on y fait, à la place d'un emoji. Même main que le village et les animaux : trait d'encre de 2,2, coins ronds, aplats
   gais, une ombre en encre transparente, un reflet blanc. Repère 96 × 72, sans fond : la tuile (css/ui/balade.css) pose le sien. */

import { NS_INK, p, c, e, l, dark, lite, flat, thin } from './village-art.js';

const WOOD = '#e9c391', WOOD_D = '#d29a5f', PAPER = '#fffaf0', RED = '#ff6b6b', GOLD = '#ffc93c', LEAF = '#7ed36f', LINES = '#bfe3f7', PEN = '#2f7de8';
/* texte dessiné : la police est celle de la page */
const t = (x, y, size, s, fill = NS_INK) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" stroke="none">${s}</text>`;
const ground = (x, rx) => e(x, 66, rx, 3.4, NS_INK, ' opacity=".13" stroke="none"');
/* un crayon, pointe en (0, 0), tourné de `a` degrés */
const pencil = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${p('M-4.6,-11V-37C-4.6,-41 4.6,-41 4.6,-37V-11L0,0Z', '#ffe9c9')}${p('M-4.6,-11V-32H4.6V-11Q2.3,-8.6 0,-11Q-2.3,-8.6 -4.6,-11Z', GOLD)}${p('M-4.6,-32V-37C-4.6,-41 4.6,-41 4.6,-37V-32Z', '#ff8fb5')}${dark('M1.4,-11V-39.6C3.4,-39.3 4.6,-38.4 4.6,-37V-11Z')}${p('M-1.6,-3.8L0,0L1.6,-3.8Z', NS_INK, thin)}</g>`;
/* une chaussure qui court, cheville en (0, 0) */
const shoe = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${p('M-3.2,-2.6H3C4,.6 10.6,-.4 10.6,5H-3.2Z', RED)}${l('M4.4,1.6L6,-.2', '#fff', 1.4)}</g>`;

/* un linge et sa lettre, pendu en (x, y), tourné de `a` degrés ; une pince s'il tient encore à la corde */
const drap = (x, y, a, s, fill, pince = true) => `<g transform="translate(${x} ${y}) rotate(${a})">${p('M-10,0H10L11.4,24C4,20.6 -4,27 -11.4,24Z', fill)}${t(0, 17.4, 18, s)}${pince ? p('M-2,-4H2V4.6H-2Z', WOOD) : ''}</g>`;

const ART = {
  /* lire à voix haute et courir : un livre qui court vers l'arrivée en parlant */
  course: ground(38, 27) + l('M3,24H9M2,33H8M4,42H9', NS_INK, 2.2)
    + l('M84,66V9', NS_INK, 2.6) + p('M84,9H65V23H84Z', '#fff') + p('M65,9h4.75v4.7h-4.75ZM74.5,9h4.75v4.7h-4.75ZM69.75,13.7h4.75v4.6h-4.75ZM79.25,13.7h4.75v4.6h-4.75ZM65,18.3h4.75v4.7h-4.75ZM74.5,18.3h4.75v4.7h-4.75Z', NS_INK, flat)
    + l('M29,50L23,58L15,55M45,50L53,54L50,60', NS_INK, 3) + shoe(14, 55, 78) + shoe(50, 61, -4)
    + p('M13,18V50C22,47 31,48 37,52C43,48 52,47 61,50V18Z', '#ff8fb5') + p('M37,18C31,13 23,12.5 15,15V45C23,42.6 31,43 37,47.5Z', PAPER) + p('M37,18C43,13 51,12.5 59,15V45C51,42.6 43,43 37,47.5Z', PAPER)
    + dark('M37,18C39,16.3 41,15.2 43,14.6V43.9C41,44.6 39,45.8 37,47.5Z', 0.1) + l('M20,20.5C24,19.8 28,20.4 32,22.4M20,26.5C24,25.8 28,26.4 32,28.4M20,32.5C24,31.8 28,32.4 32,34.4M54,20.5C50,19.8 47,20.3 44,21.6M54,26.5C50,25.8 47,26.3 44,27.6M54,32.5C50,31.8 47,32.3 44,33.6', '#b98a6f', 2)
    + l('M66,31q4,5 0,10M71.5,28q7,8 0,16', PEN, 2.6),
  /* des piquets et une ligne de nombres : on saute de piquet en piquet */
  cloture: p('M3,66C3,60 11,60 16,62C34,58 62,58 80,62C86,60 93,60 93,66Z', LEAF) + p('M4,42H92V48H4ZM4,53H92V59H4Z', WOOD_D)
    + [17, 48, 79].map((x, i) => p(`M${x - 7},65V36H${x + 7}V65Z`, WOOD) + dark(`M${x + 2},36H${x + 7}V65H${x + 2}Z`) + c(x, 30, 11, i === 2 ? GOLD : '#fff') + lite(`M${x - 8},28C${x - 7},23 ${x - 3},21 ${x},21C${x - 4},23 ${x - 6},25 ${x - 8},28Z`, 0.6) + t(x, 34.6, 12.5, ['10', '20', '?'][i])).join('')
    + `<g stroke-dasharray="4.4 4.6">${l('M17,14C23,0 42,0 48,14C54,0 72,0 78,12', RED, 2.8)}</g>` + l('M73,8.5L78.6,13.5L82,6.6', RED, 2.8),
  /* multiplier et sauter des obstacles */
  tables: ground(48, 36) + `<g stroke-dasharray="4.4 4.6">${l('M5,63C5,30 14,14 36,12M60,12C79,13 89,30 89.5,60', PEN, 2.8)}</g>` + l('M84.4,55.4L89.6,61.4L93.6,54.6', PEN, 2.8)
    + [15, 72].map(x => p(`M${x},65V32H${x + 9}V65Z`, '#fff') + dark(`M${x + 5},32H${x + 9}V65H${x + 5}Z`) + c(x + 4.5, 28.6, 5, GOLD)).join('')
    + [41, 53].map(y => p(`M24,${y}H72V${y + 7.5}H24Z`, '#fff') + p(`M24,${y}h9.6v7.5h-9.6ZM43.2,${y}h9.6v7.5h-9.6ZM62.4,${y}h9.6v7.5h-9.6Z`, RED, flat) + p(`M24,${y}H72V${y + 7.5}H24Z`, 'none')).join('')
    + `<g transform="rotate(-5 48 18)">${p('M34,4H62C73,4 73,32 62,32H34C23,32 23,4 34,4Z', '#ffe08a')}${dark('M63,4.2C72.6,6 72.4,32 62,32H34C31.6,32 29.7,30.7 28.4,28.6C46,30 61,23 63,4.2Z', 0.1)}${lite('M30,13C31,9 33,7 37,7C34,9 32,11 30,13Z', 0.8)}${t(48, 24, 17, '3×4')}</g>`,
  /* calculer de tête et remplir le panier */
  pommes: ground(48, 33) + l('M20,42C20,2 76,2 76,42', NS_INK, 7) + l('M20,42C20,2 76,2 76,42', WOOD, 3)
    + [[31, 33], [64, 33], [48, 27]].map(([x, y]) => p(`M${x},${y - 7}C${x - 4},${y - 10} ${x - 11},${y - 8} ${x - 11},${y}C${x - 11},${y + 8} ${x - 5},${y + 12} ${x},${y + 10}C${x + 5},${y + 12} ${x + 11},${y + 8} ${x + 11},${y}C${x + 11},${y - 8} ${x + 4},${y - 10} ${x},${y - 7}Z`, RED) + lite(`M${x - 8},${y - 1}C${x - 7.6},${y - 4.4} ${x - 5.6},${y - 6} ${x - 3.4},${y - 6}C${x - 5},${y - 4.6} ${x - 6.6},${y - 3} ${x - 8},${y - 1}Z`, 0.7) + l(`M${x},${y - 7}C${x},${y - 10} ${x + 1},${y - 12} ${x + 2.4},${y - 13}`) + p(`M${x + 1.6},${y - 10}C${x + 4},${y - 14.4} ${x + 8.4},${y - 14} ${x + 9.6},${y - 13}C${x + 8},${y - 9.4} ${x + 4},${y - 8.6} ${x + 1.6},${y - 10}Z`, LEAF, thin)).join('')
    + p('M18,42H78L73,62C72,67 24,67 23,62Z', WOOD_D) + `<g opacity=".55">${l('M20.5,52H75.5M30,46L33,65M42,46L43,66M54,46L53,66M66,46L63,65', '#8f6038', 1.8)}</g>` + dark('M62,42H78L73,62C72,65 64,66 56,66C61,60 62,52 62,42Z')
    + p('M15,37H81C84,37 84,45 81,45H15C12,45 12,37 15,37Z', WOOD) + p('M31,47.5H65C68,47.5 68,61.5 65,61.5H31C28,61.5 28,47.5 31,47.5Z', '#fff') + t(48, 59.2, 13, '7+5'),
  /* conjuguer en rythme : les pronoms sur la partition, et la musique */
  orchestre: ground(36, 24) + l('M36,50V64M36,59L25,66M36,59L47,66', NS_INK, 3.2)
    + p('M11,12H61C63,12 64,13 64.2,15L67,48C67.2,51 66,52 64,52H8C6,52 4.8,51 5,48L7.8,15C8,13 9,12 11,12Z', '#a78bfa') + p('M12.5,16C20,14.6 29,15 36,18.5V48C28,45 18,44.6 9.8,46Z', PAPER) + p('M59.5,16C52,14.6 43,15 36,18.5V48C44,45 54,44.6 62.2,46Z', PAPER) + dark('M36,18.5C38,17.5 40,16.8 42,16.3V46C40,46.5 38,47.2 36,48Z', 0.1)
    + t(23.4, 29, 12.5, 'je') + t(22.6, 41.4, 12.5, 'tu') + t(49.6, 29, 12.5, 'il') + t(50, 41.4, 12.5, 'on')
    + p('M73,14L92,8V37.5H89V18L76,22V43.5H73Z', RED) + e(70.4, 43.4, 5.8, 4.7, RED, ' transform="rotate(-18 70.4 43.4)"') + e(86.4, 37.4, 5.8, 4.7, RED, ' transform="rotate(-18 86.4 37.4)"') + lite('M66.6,42C67.4,40.4 69,39.6 70.6,39.6C69.2,40.4 68,41.4 67.2,42.8ZM82.6,36C83.4,34.4 85,33.6 86.6,33.6C85.2,34.4 84,35.4 83.2,36.8Z', 0.8),
  /* poser une opération, colonne par colonne */
  operations: ground(42, 30) + `<g transform="rotate(-4 38 36)">${p('M10,5H62V66H10Z', '#fff')}${l('M10,17.2H62M10,29.4H62M10,41.6H62M10,53.8H62M23,5V66M36,5V66M49,5V66', LINES, 1.4)}${dark('M56,5H62V66H56Z', 0.08)}${p('M10,5H62V66H10Z', 'none')}`
    + `${t(42.5, 21, 15, '4')}${t(55.4, 21, 15, '7')}${t(18, 38, 15, '+')}${t(42.5, 38, 15, '2')}${t(55.4, 38, 15, '5')}${l('M15,43.4H60', NS_INK, 2.4)}${t(42.5, 59, 15, '7', PEN)}${t(55.4, 59, 15, '2', PEN)}</g>` + pencil(67, 62, 28),
  /* un problème à résoudre : on lit, on cherche */
  missions: ground(44, 34) + p('M13,12H61V60H13Z', '#ffedc2') + dark('M53,12H61V60H53Z', 0.09) + p('M10,6H64C69,6 69,16 64,16H10C5,16 5,6 10,6ZM10,56H64C69,56 69,66 64,66H10C5,66 5,56 10,56Z', '#f2cf8d')
    + l('M20,24H46M20,32H40M20,40H36M20,48H40', '#b98a5a', 2.4) + l('M76,54L88,65', NS_INK, 9.4) + l('M76,54L88,65', '#c98d55', 5) + c(65, 40, 17, GOLD) + c(65, 40, 12.4, '#dff4ff') + t(65, 48.4, 23, '?', '#d6336c') + lite('M55,37C56,31.6 60,29.4 64,29.4C60,31.4 57,33.6 55,37Z', 0.95),
  /* des wagons de sons, de lettres et de syllabes */
  train: ground(48, 40) + l('M6,63H90', WOOD_D, 3) + p('M10,46L4,60H20V46Z', GOLD) + p('M17,20H27L25,32H19Z', '#5b6b86') + p('M14,15H30V21H14Z', GOLD)
    + p('M16,30H46V54H16C6,54 6,30 16,30Z', RED) + lite('M13,34C16,32 20,32 24,32H44V35H22C18,35 15,36 13,38Z') + p('M42,18H62V54H42Z', '#2f9e8f') + p('M46,24H58V36H46Z', '#d9f3ff') + p('M38,18C38,12 42,12 45,12H60C63,12 66,12 66,18Z', RED)
    + p('M70,34H92V54H70Z', '#fffdf6') + p('M70,48H92V54H70Z', '#8fd3f4') + l('M62,52H70', NS_INK, 3) + t(81, 45.6, 13, 'ch')
    + [[24, 58, 6], [40, 58, 6], [54, 57, 7], [76, 58, 5], [87, 58, 5]].map(([x, y, r]) => c(x, y, r, '#5b6b86') + c(x, y, 1.8, GOLD, flat)).join('')
    + c(27, 9, 4, '#dbe4ef', flat) + c(35, 6, 5, '#dbe4ef', flat),
  /* écouter le mot, puis l'écrire */
  dictee: ground(48, 30) + p('M24,12H72V66H24Z', '#fff') + l('M24,32H72M24,42H72M24,52H72', LINES, 1.4) + l('M33,12V66', '#ff9fb5', 1.4) + dark('M66,12H72V66H66Z', 0.08) + p('M24,12H72V66H24Z', 'none')
    + l('M37,52C40,46 43,38 41,38C38.6,38 38.6,52 43,52C46.6,52 48,46 50.4,46C47,46 46.4,52 50,52C53,52 54,46 55.4,46C54,50 55,52 57,52', PEN, 2.6)
    + l('M17,34C17,-4 79,-4 79,34', NS_INK, 7.4) + l('M17,34C17,-4 79,-4 79,34', '#c084fc', 3.2) + p('M12,28H20C23,28 23,46 20,46H12C8,46 8,28 12,28ZM76,28H84C88,28 88,46 84,46H76C73,46 73,28 76,28Z', '#c084fc') + lite('M12,32C12,30.4 13,30 15,30L14,38H12Z', 0.6)
    + l('M4,31q-4,6 0,12M92,31q4,6 0,12', NS_INK, 2.2) + pencil(59, 53, 38),
  /* une lettre qui porte un nombre tombe dans la boîte aux lettres */
  boite: ground(42, 30) + p('M26,46H36V66H26Z', WOOD_D) + dark('M32,46H36V66H32Z') + p('M10,48V24C10,8 34,8 34,24V48Z', '#e8a81f') + p('M22,12H52C64,12 64,24 64,24V48H34V24C34,16 30,12 22,12Z', GOLD)
    + p('M15,28H29V33H15Z', '#7a5312') + lite('M26,14.6H50C55,14.6 58,17 59.6,20H36C34.6,17.4 31,15.4 26,14.6Z', 0.5) + dark('M57,16C64,18 64,24 64,24V48H57Z')
    + l('M44,30V14', NS_INK, 2.4) + p('M44,3H57L54,8L57,13H44Z', RED)
    + `<g transform="rotate(9 70 46)">${p('M46,34H92V63H46Z', '#fff')}${dark('M46,58H92V63H46Z', 0.08)}${p('M46,34H92L69,49Z', '#fdf1dc')}${t(69, 60.4, 13, '72', PEN)}</g>`,
  /* des parts de tarte : trois sur quatre */
  formes: ground(38, 30) + c(36, 37, 29, WOOD_D) + c(36, 37, 23, '#fff3d6') + p('M36,37V14A23,23 0 1 0 59,37Z', RED) + l('M13,37H36M36,60V14M36,37H59', NS_INK, 2.2)
    + [[27, 27], [22, 45], [30, 51], [45, 49], [50, 43]].map(([x, y]) => c(x, y, 2.6, '#ffb3b3', flat)).join('') + lite('M16,27C19,19 26,14.6 33,14.4C26,17 20,21 16,27Z', 0.6)
    + p('M41,31V9A23,23 0 0 1 63,31Z', '#ffe08a') + l('M46,26V16M50,27L56,21', '#e8a81f', 2) + t(82, 33, 20, '3', PEN) + l('M73,39H91', NS_INK, 3) + t(82, 60, 20, '4', PEN),
  /* un étal, deux paniers, un mot dans chacun */
  marche: ground(48, 40) + p('M11,18H17V66H11ZM79,18H85V66H79Z', WOOD_D) + p('M7,46H89V55H7Z', WOOD) + dark('M7,51.5H89V55H7Z')
    + p('M8,5H88L93,20H3Z', '#fff') + p('M8,5H21L18.6,20H3ZM34.6,5H48V20H33.6ZM61.4,5H75L77.6,20H62.4Z', RED, flat) + p('M3,20H18.6V23C18.6,29 3,29 3,23ZM33.6,20H48V23C48,29 33.6,29 33.6,23ZM62.4,20H77.6V23C77.6,29 62.4,29 62.4,23Z', RED)
    + p('M18.6,20H33.6V23C33.6,29 18.6,29 18.6,23ZM48,20H62.4V23C62.4,29 48,29 48,23ZM77.6,20H93V23C93,29 77.6,29 77.6,23Z', '#fff') + p('M8,5H88L93,20H3Z', 'none')
    + [[30, '#4c9df0'], [66, '#ff8fb5']].map(([x, col]) => p(`M${x - 14},42H${x + 14}L${x + 11},60C${x + 10},63 ${x - 10},63 ${x - 11},60Z`, WOOD_D) + l(`M${x - 12},48.6H${x + 12}M${x - 11},55H${x + 11}`, '#8f6038', 1.6) + p(`M${x - 15.5},38H${x + 15.5}V43H${x - 15.5}Z`, WOOD)
      + p(`M${x - 11},30H${x + 11}V38H${x - 11}Z`, col)).join('') + l('M24,34H36M60,34H72', '#fff', 2.4),
  /* des pierres pour traverser la rivière, un groupe de mots sur chacune */
  riviere: p('M10,31C24,27 34,34 48,30.5C62,27 72,34 86,31V67H10Z', '#8fd3f4', flat) + l('M10,31C24,27 34,34 48,30.5C62,27 72,34 86,31M14,67H82') + l('M36,37q4,-3 8,0M56,37.6q4,-3 8,0M42,62q4,-3 8,0', '#fff', 2)
    + p('M2,27C12,25 21,29 20,38C19,47 25,56 21,67H6C3,67 2,66 2,63Z', LEAF) + p('M94,27C84,25 75,29 76,38C77,47 71,56 75,67H90C93,67 94,66 94,63Z', LEAF) + l('M8,36V31M11,37L13,32.4M84,40V35M87,41L89,36.4', '#3f9b4f', 2)
    + [[33, 53, '#ff8fb5'], [48, 44, GOLD], [64, 53, '#a78bfa']].map(([x, y, col]) => e(x, y + 3.6, 11.4, 6.4, '#8d97a8') + e(x, y, 11.4, 6.4, '#eef1f6') + l(`M${x - 6},${y}H${x + 6}`, col, 3.4)).join('')
    + `<g stroke-dasharray="4.4 4.6">${l('M10,20C16,0 40,0 47,32M50,32C54,8 72,0 84,17', RED, 2.8)}</g>` + l('M77.6,14.4L85,18.6L87.4,10.6', RED, 2.8),
  /* le caméléon : moitié turquoise, moitié violet */
  cameleon: l('M4,58C26,54 60,60 92,53', NS_INK, 9) + l('M4,58C26,54 60,60 92,53', '#a9744a', 4.8) + p('M84,52C80,42 88,36 93,38C94,45 91,50 84,52Z', LEAF)
    + l('M22,45C8,44 4,30 13,26C20,23 26,30 21,34C18,36 15,34 16,31', NS_INK, 7.6) + l('M22,45C8,44 4,30 13,26C20,23 26,30 21,34C18,36 15,34 16,31', '#b18cf5', 3.6)
    + l('M34,46L31,56M56,46L60,56', NS_INK, 8) + l('M34,46L31,56M56,46L60,56', '#3fc6b8', 4)
    + p('M18,47C18,28 32,18 48,20C54,8 66,8 72,18C82,20 90,28 88,36C82,42 74,42 66,41C60,49 40,51 18,47Z', '#46cfc0') + p('M18,47C18,28 30,19 44,19.6C40,30 40,40 43,49.4C34,50 26,49 18,47Z', '#b18cf5', flat)
    + p('M18,47C18,28 32,18 48,20C54,8 66,8 72,18C82,20 90,28 88,36C82,42 74,42 66,41C60,49 40,51 18,47Z', 'none') + lite('M26,32C30,26 37,23 44,23C37,26 32,29 28,35Z', 0.55) + [[31, 40], [36, 32], [52, 40], [55, 31]].map(([x, y]) => c(x, y, 2.4, '#fff', ' opacity=".7" stroke="none"')).join('')
    + c(70, 25, 8, '#fff') + c(72, 25.6, 3.8, NS_INK, flat) + c(73.4, 24, 1.3, '#fff', flat) + l('M72,37C78,37.6 83,36 87,33', NS_INK, 2.2),
  /* un jardin de mots : une fleur ouverte, une autre qui pousse */
  jardin: p('M4,66C4,56 24,53 48,53C72,53 92,56 92,66Z', '#b98058') + dark('M4,66C5,62 9,59 15,57C36,62 66,62 81,57C88,59 91,62 92,66Z', 0.12) + l('M36,56C35,48 37,42 37,34', '#3f9b4f', 4.4) + p('M36,50C26,50 21,44 20,38C29,37 36,42 36,50Z', LEAF) + p('M37,46C46,46 50,41 51,36C44,35 38,39 37,46Z', LEAF)
    + [0, 45, 90, 135, 180, 225, 270, 315].map(a => e(37, 13, 5.6, 8, a % 90 ? GOLD : '#ffdb70', ` transform="rotate(${a} 37 24.6)"`)).join('') + c(37, 24.6, 9, '#c0763c') + lite('M30.6,22.6C31.6,19.2 34,17.6 37,17.6C35,19.4 33.4,21 32.6,23.6Z', 0.4)
    + l('M72,57C72,50 71,46 72,40', '#3f9b4f', 4) + p('M72,52C80,52 85,48 86,42C78,41 72,45 72,52Z', LEAF) + p('M62,26C62,40 66,43 72,43C78,43 82,40 82,26L77,31L72,24L67,31Z', '#ff8fb5') + lite('M64.6,31C65,36 66.6,39.4 69,40.4C67,36 66.6,33 66.6,32Z', 0.6)
    + p('M7,40H23V51H7Z', PAPER) + l('M15,51V60', WOOD_D, 3.4) + l('M10.6,45.6H19.4', PEN, 2.2),
  /* une radio qui raconte une histoire */
  radio: ground(46, 34) + l('M60,24L78,4', NS_INK, 2.8) + c(79, 4, 2.8, RED) + l('M26,20V13H58V20', NS_INK, 5.6) + l('M26,20V13H58V20', WOOD, 2.2) + p('M14,20H76C82,20 84,23 84,28V56C84,62 81,64 76,64H14C8,64 6,61 6,56V28C6,23 8,20 14,20Z', '#ff9f5a')
    + dark('M77,20C82,20.4 84,23 84,28V56C84,62 81,64 76,64H62C74,58 78,42 77,20Z', 0.1) + lite('M11,29C11,25.6 13,24 16,24H40V27H18C14.6,27 13,28 12.6,32Z') + c(29, 43, 15, '#fff3d6') + c(29, 43, 9.6, '#c9713a') + c(29, 43, 3.6, NS_INK, flat)
    + p('M51,28H77V38H51Z', '#dff4ff') + l('M56,33H72', LINES, 2) + l('M66,29.6V36.4', RED, 2.4) + c(57, 51, 5, GOLD) + c(71, 51, 5, GOLD) + l('M57,51V47.6M71,51L73.6,48.8', NS_INK, 2) + l('M88,33q4,8 0,17', PEN, 2.6) + l('M3,33q-4,8 0,17', PEN, 2.6),
  /* un texte, un passage surligné, et la loupe qui y trouve une trace */
  detective: ground(46, 33) + p('M13,5H51L62,16V63H13Z', PAPER) + p('M51,5V16H62Z', '#ffe0b0') + p('M18,30H50V39H18Z', '#ffe27a', flat) + l('M20,16H43M20,25H54M20,34.5H42M20,44H38M20,53H40', '#b98a6f', 2.6)
    + l('M75,57L87,67', NS_INK, 10.4) + l('M75,57L87,67', RED, 5.8) + c(63, 44, 17.4, GOLD) + c(63, 44, 12.8, '#dff4ff') + p('M63,43.6C66.8,43.6 69.8,47.4 68.8,50.4C67.8,53 65.4,51.8 63,51.8S58.2,53 57.2,50.4C56.2,47.4 59.2,43.6 63,43.6Z', NS_INK, flat)
    + [[55.6, 43], [60, 37.8], [66, 37.8], [70.4, 43]].map(([x, y]) => e(x, y, 2, 2.7, NS_INK, flat)).join('') + lite('M53,41C54,36.4 57,33.4 61.4,33C57.8,35 55.4,38 54.8,41.6Z', 0.85),
  /* lire l'heure et tourner les aiguilles : l'horloge du clocher */
  horloge: ground(48, 27) + p('M28,66V25H68V66Z', '#f7e8c9') + dark('M59,25H68V66H59Z') + p('M20,26L48,4L76,26Z', RED) + dark('M57,26L48,4L76,26Z', 0.12)
    + c(48, 43, 18, GOLD) + c(48, 43, 14, '#fff') + l('M48,32v2M59,43h-2M48,54v-2M37,43h2', NS_INK, 2) + l('M48,43V35', PEN, 3) + l('M48,43L54,46.5', RED, 4.4) + c(48, 43, 1.5, NS_INK, flat),
  /* peser et mesurer : une balance à deux plateaux posée sur une règle */
  mesures: ground(48, 40) + p('M7,54H89V66H7Z', GOLD) + l('M15,54V60M24,54V58M33,54V60M42,54V58M51,54V60M60,54V58M69,54V60M78,54V58', NS_INK, 2)
    + p('M44.5,53L46,20H50L51.5,53Z', WOOD_D) + p('M37,54C38,48 58,48 59,54Z', WOOD_D) + l('M20,19L76,25', NS_INK, 6.4) + l('M20,19L76,25', WOOD, 2.6) + c(48, 21, 4.4, '#fff')
    + l('M20,19V29M76,25V35', NS_INK, 2) + p('M12,17H28V29H12Z', RED) + l('M20,17V29', '#fff', 3) + p('M8,29H32C31,36 9,36 8,29Z', PAPER) + p('M64,35H88C87,42 65,42 64,35Z', PAPER)
    + p('M69,26H83V35H69Z', LINES) + c(76, 23.4, 2.6, LINES),
  /* un mot étendu lettre par lettre, et le vent qui en emporte une */
  envolees: ground(46, 36) + p('M5,66V8H10.5V66ZM85.5,66V8H91V66Z', WOOD_D) + l('M8,13Q48,26 88,13', NS_INK, 2.6) + drap(23, 17.4, 0, 'm', '#ffd6e5') + drap(46, 19.6, 0, 'o', '#dff4ff')
    + drap(72, 33, 18, 't', '#ffe9a8', false) + l('M34,57H55C62,57 62,49 56,49M22,63H46M62,63.4H70', PEN, 2.6),
  /* un cerf-volant fait de triangles, et l'équerre qui a servi à le tracer */
  cerfs: ground(24, 20) + p('M62,3V25H39Z', RED) + p('M62,3L85,25H62Z', GOLD) + p('M39,25H62V54Z', '#8ec9ff') + p('M62,25H85L62,54Z', LEAF) + lite('M59,9L46,21.6L49.6,22.4Z', 0.6)
    + l('M62,54C54,58 70,62 60,68', NS_INK, 2.2) + p('M58.6,59.6L52.6,56.6V63.4ZM58.6,59.6L64.8,57V63.6Z', '#a78bfa') + p('M6,66V29L43,66Z', WOOD) + p('M13.4,58.6V47L25,58.6Z', '#fff') + l('M6,60H12V66', NS_INK, 1.8),
  /* une étiquette de prix, et les pièces qui font le compte */
  epicerie: ground(48, 40) + p('M9,24H87V32H9Z', '#fff') + p('M12,6H84L90,25C90,33 77,33 77,25C77,33 63,33 63,25C63,33 48,33 48,25C48,33 33,33 33,25C33,33 19,33 19,25C19,33 6,33 6,25Z', '#fff')
    + p('M12,6H24L19,25C19,33 6,33 6,25ZM36,6H48V25C48,33 33,33 33,25ZM60,6H72L77,25C77,33 63,33 63,25Z', RED, flat) + p('M12,6H84L90,25C90,33 77,33 77,25C77,33 63,33 63,25C63,33 48,33 48,25C48,33 33,33 33,25C33,33 19,33 19,25C19,33 6,33 6,25Z', 'none')
    + p('M8,58H88V66H8Z', WOOD) + p('M14,38H42L49,47L42,56H14Z', PAPER) + c(42.4, 47, 1.7, NS_INK, flat) + t(26.4, 52, 14, '5\u00a0€') + c(63, 48.6, 9.4, GOLD) + t(63, 53.4, 13, '2') + c(79.6, 50.6, 7.4, WOOD_D) + t(79.6, 54.6, 11, '1'),
  /* un carnet à spirale : trois barres et la courbe qui passe au-dessus */
  carnet: ground(48, 34) + p('M16,10H80V66H16Z', PAPER) + dark('M73,10H80V66H73Z') + l('M24,17V57H73', NS_INK, 2.4) + l('M25,47H71M25,37H71M25,27H71', LINES, 1.8)
    + p('M29,57V42H38V57Z', RED) + p('M43,57V34H52V57Z', PEN) + p('M57,57V26H66V57Z', LEAF) + l('M33,35L47,28L61,20', NS_INK, 2) + c(33, 35, 2.6, GOLD) + c(47, 28, 2.6, GOLD) + c(61, 20, 2.6, GOLD)
    + l('M24,5V13M34,5V13M44,5V13M54,5V13M64,5V13M73,5V13', NS_INK, 3)
};

/* id du jeu → dessin (chaîne SVG) */
export const GAME_ART = Object.freeze(Object.fromEntries(Object.entries(ART).map(([id, body]) => [id,
  `<svg viewBox="0 0 96 72" fill="none" stroke="${NS_INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" font-weight="700" text-anchor="middle" aria-hidden="true" focusable="false">${body}</svg>`])));
