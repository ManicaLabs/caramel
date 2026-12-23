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
    + l('M4,31q-4,6 0,12M92,31q4,6 0,12', NS_INK, 2.2) + pencil(59, 53, 38)
};

/* id du jeu → dessin (chaîne SVG) */
export const GAME_ART = Object.freeze(Object.fromEntries(Object.entries(ART).map(([id, body]) => [id,
  `<svg viewBox="0 0 96 72" fill="none" stroke="${NS_INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" font-weight="700" text-anchor="middle" aria-hidden="true" focusable="false">${body}</svg>`])));
