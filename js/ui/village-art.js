/* ============ VILLAGE : DESSINS DES BÂTIMENTS (v2.8, redessinés et animés en v2.14) ============
   Chaîne SVG pure (aucun DOM, testée par tests/village.test.mjs). Chaque dessin tient dans 108 × 100 (mur du bas = y 96 ; il
   peut monter jusqu'à y -12 : fumée, drapeau). L'enseigne est sous le mur : portes et fenêtres se voient en entier.
   Couleurs : celles du bâtiment viennent du thème (css/ui/village.css : --wall, --roof, --trim, --stripe, --win, classes b-*) ;
   bois, feuillage, métal, mousse ont leur teinte fixe. Ombre et lumière : encre et blanc transparents (dark, lite), par-dessus.
   Petites vies : classes a-* (css/ui/village.css, « petites vies »), transform et opacity seulement, une à trois par bâtiment,
   arrêtées hors de l'écran et en mouvement réduit ; chaque g(…) de premier niveau devient son propre calque (layers) :
   ne pas en imbriquer. .w-pane = une vitre qui s'éclaire le soir.
   Niveaux (village-data.js) : 1 = le bâtiment ; 2 = des fanions de fête ; 3 = en plus des ampoules, deux pots de fleurs et une
   étoile dorée (DRESS dit où les accrocher). Terrain libre : un chantier ; fermé : un cadenas. */

export const NS_INK = '#4a2c1a';

/* ---------- petit vocabulaire du dessin, partagé avec village-land.js : trait d'encre partout, ombre et lumière par-dessus ---------- */
export const p = (d, fill, x = '') => `<path d="${d}" fill="${fill}"${x}/>`;                        /* forme peinte */
export const k = (cls, d, x = '') => `<path class="${cls}" d="${d}"${x}/>`;                          /* forme aux couleurs du bâtiment */
export const c = (x, y, r, fill, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${a}/>`;
export const e = (x, y, rx, ry, fill, a = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${a}/>`;
export const l = (d, col = NS_INK, w = 2) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>`;   /* trait seul */
export const dark = (d, o = 0.13) => `<path d="${d}" fill="${NS_INK}" opacity="${o}" stroke="none"/>`;
export const lite = (d, o = 0.42) => `<path d="${d}" fill="#fff" opacity="${o}" stroke="none"/>`;
/* groupe animé : classe, dessin, centre du mouvement (« 54px 20px », dans le repère du dessin), rang (décale le départ) */
export const g = (cls, body, o = '', i = 0) => `<g class="${cls}" style="${o ? `transform-origin:${o};` : ''}--i:${i}">${body}</g>`;
export const flat = ' stroke="none"', thin = ' stroke-width="1.6"';
export const f1 = v => (Math.round(v * 10) / 10).toString();
export const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, (i / n) * Math.PI * 2)).join('');
/* Un dessin en calques <svg> empilés, dans l'ordre : ce qui est fixe d'un côté, chaque groupe animé de premier niveau de l'autre.
   Une pièce mobile est alors déplacée par la carte graphique ; dans un seul <svg>, tout le dessin serait repeint à chaque image. */
export function layers(w, h, body, cls = '') {
  let out = '', depth = 0, still = 0, move = null;
  const add = (inner, c = '', style = '') => {
    if (inner) out += `<svg class="${(cls + c).trim()}"${style} viewBox="0 0 ${w} ${h}" fill="none" stroke="${NS_INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" focusable="false" aria-hidden="true">${inner}</svg>`;
  };
  for (const m of body.matchAll(/<g\b[^>]*>|<\/g>/g)) {
    if (m[0] !== '</g>') {
      const a = depth ? null : /class="(a-[^"]+)" style="(?:transform-origin:(\S+)px (\S+)px;)?--i:(\d+)"/.exec(m[0]);
      if (a) { add(body.slice(still, m.index)); move = { a, from: m.index + m[0].length }; }
      depth++;
    } else if (!--depth && move) {
      const [, c, x, y, i] = move.a;
      add(body.slice(move.from, m.index), ' ' + c, ` style="${x === undefined ? '' : `transform-origin:${f1(x / w * 100)}% ${f1(y / h * 100)}%;`}--i:${i}"`);
      still = m.index + 4; move = null;
    }
  }
  add(body.slice(still));
  return out;
}
/* trois bouffées de fumée ou de vapeur qui montent de (x, y) */
export const smoke = (x, y, r = 4.5) => [0, 1, 2].map(i => g('a-smoke', c(x, y, r, '#fff', ' stroke-width="1.2" stroke-opacity=".45"'), `${x}px ${y}px`, i)).join('');
/* un buisson posé au sol en (x, 96) */
export const shrub = (x, s = 1) => `<g transform="translate(${x} 96) scale(${s})">${p('M-9,0C-15,0 -15,-8 -9,-8C-9,-14 0,-15 2,-10C8,-12 13,-7 11,-3C13,0 11,0 9,0Z', '#7ed36f', thin)}${lite('M-8,-7C-7,-10 -4,-11 -1,-10C-4,-9 -6,-8 -8,-7Z', 0.5)}</g>`;

const ART = {
  jeux: g('a-bob', l('M83,15L89,60M98,19L89,60M91,32L89,60', NS_INK, 1.4) + [[83, 13, '#7dd3fc'], [98, 17, '#ffd23f'], [91, 29.5, '#8bdc7a']].map(([x, y, col]) => p(`M${x},${y}c-10,0 -10,-17 0,-17s10,17 0,17l-1.8,2.6h3.6z`, col) + e(x - 3, y - 11.5, 1.6, 2.8, '#fff', flat + ' opacity=".7"')).join(''), '91px 30px')
    + g('a-flap', k('b-trim', 'M54,-10C60,-12 64,-7 71,-9L67.5,-4L71,1C64,2.5 60,-2 54,0Z', thin), '54px -5px')
    + l('M54,14V-10') + k('b-wall', 'M12,44L8,96H100L96,44Z') + k('b-roof', 'M14.5,44L12.5,96H19.5L20.5,44ZM93.5,44L95.5,96H88.5L87.5,44Z', ' stroke="none" opacity=".3"') + dark('M87.5,44H96L100,96H88.5Z', 0.1)
    + p('M28,96V76C28,60 41,55 54,55C67,55 80,60 80,76V96Z', '#6b3f7d', ' class="w-pane"') + lite('M54,56L37,96H71Z', 0.2)
    + k('b-roof', 'M54,55C41,55 28,60 28,76V96H35C36.5,91 35.5,86.5 33,83C37,77 46,67 54,55ZM54,55C67,55 80,60 80,76V96H73C71.5,91 72.5,86.5 75,83C71,77 62,67 54,55Z') + k('b-trim', 'M27,80L33.8,81.3V85.6L27,84.8ZM81,80L74.2,81.3V85.6L81,84.8Z', thin)
    + c(46, 87.3, 8.2, '#7dd3fc') + p('M46,81.6l1.6,3.7 4,.4 -3,2.7 .9,4 -3.5,-2.1 -3.5,2.1 .9,-4 -3,-2.7 4,-.4z', '#fff', flat)
    + p('M56,83L60,78H72.5V91L68.5,96H56Z', '#fff') + dark('M68.5,83L72.5,78V91L68.5,96Z', 0.25) + l('M56,83H68.5L72.5,78M68.5,83V96', NS_INK, 1.6) + l('M59.2,86.4h.1M65.3,86.4h.1M62.3,89.5h.1M59.2,92.6h.1M65.3,92.6h.1M63.4,80.5h1.8', '#ff5f6d', 2.7)
    + dark('M11.8,50H96.2L97,59Q54,70 11,59Z')
    + k('b-roof', 'M54,10C50,26.5 27,40.2 3,46Q54,56 105,46C81,40.2 58,26.5 54,10Z') + k('b-stripe', 'M54,10C50.6,27.2 31.2,41.4 11,47.4Q18,48.6 25,49.4C38.6,43 51.7,28.1 54,10ZM54,10C53.1,28.7 48.2,44.2 43,50.8Q54,51.2 65,50.8C59.8,44.2 54.9,28.7 54,10ZM54,10C56.3,28.1 69.4,43 83,49.4Q90,48.6 97,47.4C76.8,41.4 57.4,27.2 54,10Z', thin)
    + dark('M54,10C56.3,28.1 69.4,43 83,49.4Q94,48.2 105,46C81,40.2 58,26.5 54,10Z') + lite('M49.5,30C46,38 39,44 31,47.5L36,48C43,43.5 48,38 50.5,31Z')
    + k('b-trim', 'M3,46Q54,56 105,46V49c-.6,6.6 -7.4,8.3 -8,1.7c-1.1,8 -12.9,10.3 -14,2.3c-1.4,8.9 -16.6,10.8 -18,1.9c-1.8,9.8 -20.2,9.8 -22,0c-1.4,8.9 -16.6,7 -18,-1.9c-1.1,8 -12.9,5.7 -14,-2.3c-.6,6.6 -7.4,4.9 -8,-1.7Z') + l('M11,47.4V50.7M25,49.4V53M43,50.8V54.9M65,50.8V54.9M83,49.4V53M97,47.4V50.7'),
  /* la maison : cheminée qui fume, fenêtres qui s'éclairent, jardinières */
  maison: smoke(81, 9) + k('b-trim', 'M74,42V18H88V42Z') + k('b-trim', 'M71,20V14H91V20Z') + k('b-wall', 'M15,50H93V96H15Z') + dark('M76,50H93V96H76Z', 0.09)
    + k('b-roof', 'M54,8C56.5,8 58.5,9 60.5,11L105,50C108,54 105,60 99.5,60H8.5C3,60 0,54 3,50L47.5,11C49.5,9 51.5,8 54,8Z') + dark('M54,8C56.5,8 58.5,9 60.5,11L105,50C108,54 105,60 99.5,60H78C82,42 70,22 54,8Z', 0.12)
    + `<g opacity=".38">${l('M36,26q4.5,5 9,0q4.5,5 9,0q4.5,5 9,0q4.5,5 9,0M18,49q4.5,5 9,0q4.5,5 9,0M72,49q4.5,5 9,0q4.5,5 9,0', NS_INK, 1.8)}</g>` + lite('M44,17L20,38L24,39L47,19Z', 0.45)
    + c(54, 44, 8.5, '', ' class="b-win w-pane"') + l('M54,35.5V52.5M45.5,44H62.5', NS_INK, 1.6)
    + p('M44,96V76C44,65 64,65 64,76V96Z', '#c98d55') + dark('M57,68.5C61,69.5 64,72 64,76V96H57Z', 0.12) + p('M54,82C49,78 50.5,73.5 54,76C57.5,73.5 59,78 54,82Z', '#ff8fb5', ' stroke-width="1.3"') + c(60, 86, 1.5, '#ffc93c', ' stroke-width="1"')
    + [21, 71].map(x => k('b-win w-pane', `M${x},66H${x + 16}V81H${x}Z`) + l(`M${x + 8},66V81M${x},73.5H${x + 16}`, NS_INK, 1.6) + k('b-trim', `M${x - 2.5},81H${x + 18.5}V87H${x - 2.5}Z`, thin) + [3, 8, 13].map((dx, i) => c(x + dx, 80, 2.7, ['#ff8fb5', '#fff', '#ffc93c'][i], ' stroke-width="1.1"')).join('')).join('')
    + k('b-trim', 'M39,97V92.5H69V97Z', thin) + shrub(10) + shrub(98, 0.9),
  boutique: g('a-swing', l('M87.5,21C87.5,12.5 96.5,12.5 96.5,21') + k('b-stripe', 'M83,19H101L102.5,34H81.5Z') + e(92, 29, 3.9, 2.9, '#fff', flat) + l('M87,25.4h.1M90.3,23h.1M93.7,23h.1M97,25.4h.1', '#fff', 3.3), '92px 14px')
    + l('M74,14H103M75,22L84,14') + k('b-wall', 'M13,40V14H27C31,1 57,1 61,14H75V40Z') + dark('M65,14H75V40H65Z', 0.09)
    + k('b-trim', 'M9,16V10H24C29,-5 59,-5 64,10H79V16H60C56,4 32,4 28,16Z')
    + k('b-stripe', 'M44,23C38,14 27,13 26,17C24.5,21 24.5,26 26,30C28,33 38,32 44,23C50,14 61,13 62,17C63.5,21 63.5,26 62,30C60,33 50,32 44,23Z') + lite('M28.5,18.5C31,16.5 36,17.5 39,20.5C35,20 31,20 28.5,18.5Z', 0.6) + l('M38,25.5C35,26 33,26.5 31,26.5M50,21C53,20.5 55,20 57,20.5M50,25.5C53,26 55,26.5 57,26.5', NS_INK, 1.3) + k('b-stripe', 'M40.5,18.5H47.5V28H40.5Z')
    + k('b-wall', 'M9,46H99V96H9Z') + dark('M9,50H99V63H9Z')
    + k('b-trim', 'M12.5,56H64V91H12.5Z') + k('b-win w-pane', 'M16,56H60.5V86H16Z') + dark('M16,56H60.5V63H16Z', 0.1)
    + l('M28,86V77', NS_INK, 1.8) + e(28, 77, 10.5, 2.8, '#8b5cf6', thin) + p('M21,77C20.5,65.5 23,63.5 28,65.5C33,63.5 35.5,65.5 35,77Z', '#8b5cf6', thin) + p('M21,72.5H35V77H21Z', '#ffd23f', thin)
    + p('M45.8,60C45.8,57.5 52.2,57.5 52.2,60V66C55,68 59,68.5 58.8,73C58.5,78 56.5,80 56.5,86H41.5C41.5,80 39.5,78 39.2,73C39,68.5 43,68 45.8,66Z', '#f6dfc3', thin) + p('M49,72L52.5,82.5L58,80.5L54.5,70Z', '#dd4f4f', thin) + p('M44,72L40.5,83.5L48.3,85L51,73Z', '#ff6b6b', thin) + l('M43.2,76.6L49.6,77.9M42,80.6L48.8,81.9', '#fff', 1.9) + p('M41.8,67C41.2,62.5 45,62.8 46,64.2C47.5,66 50.5,66 52,64.2C53,62.8 56.8,62.5 56.2,67C56,72.5 52.5,74 49,74C45.5,74 42,72.5 41.8,67Z', '#ff6b6b', thin)
    + k('b-trim', 'M68,96V57H95.5V96Z') + k('b-stripe', 'M71.5,96V60H92V96Z') + k('b-win w-pane', 'M75.5,64H88V86H75.5Z', thin) + lite('M77,82L85,65H87.2V67.5L79,85H77Z', 0.5) + c(90, 80, 1.5, '#ffc93c', ' stroke-width="1"')
    + k('b-roof', 'M12,34H96L104,50q-7.1,13 -14.3,0q-7.1,13 -14.3,0q-7.1,13 -14.3,0q-7.1,13 -14.3,0q-7.1,13 -14.3,0q-7.1,13 -14.3,0q-7.1,13 -14.2,0Z') + k('b-stripe', 'M24,34H36L32.6,50q-7.1,13 -14.3,0ZM48,34H60L61.1,50q-7.1,13 -14.3,0ZM72,34H84L89.7,50q-7.1,13 -14.3,0Z')
    + dark('M84,34H96L104,50q-7.1,13 -14.3,0Z') + lite('M14,37H93L94,40H12.5Z', 0.35),
  balade: k('b-wall', 'M8,56H46V96H8Z') + dark('M38,58H46V96H38ZM8,58H38V63H8Z', 0.1) + k('b-win w-pane', 'M14,63H40V74H14Z') + l('M27,63V74', NS_INK, 1.6)
    + p('M11.5,80L22,78L32,80L42.5,78V90.5L32,92.5L22,90.5L11.5,92.5Z', '#fff3dc', thin) + p('M15,89C18,81 22,83.5 24.5,86.5S31,89.5 34,84.5', 'none', ' stroke-width="1.8" stroke-dasharray="2.4 3"') + l('M34.5,80.5L39.5,86M39.5,80.5L34.5,86', '#ef5350', 2.2)
    + l('M27,32V9', NS_INK, 2.4) + g('a-flap', k('b-trim', 'M27,8L11,13.5L27,19Z', thin), '27px 13px')
    + k('b-roof', 'M27,28C28.5,28 30,28.5 31,29.5L50.5,51C53,54 51.6,58 48,58H6C2.4,58 1,54 3.5,51L23,29.5C24,28.5 25.5,28 27,28Z') + dark('M27,28C28.5,28 30,28.5 31,29.5L50.5,51C53,54 51.6,58 48,58H38C40,46 36,36 27,28Z') + `<g opacity=".38">${l('M19,41q4,4.5 8,0q4,4.5 8,0M9,51q4,4.5 8,0q4,4.5 8,0M33,51q4,4.5 8,0', NS_INK, 1.8)}</g>` + lite('M20,35.5L10,46.5L13.5,48L23.5,37Z', 0.4)
    + k('b-trim', 'M93,58H99V96H93Z') + dark('M96,58H99V96H96Z') + k('b-stripe', 'M87,62H101L106,67L101,72H87ZM105,75H91L86,80L91,85H105Z') + shrub(97, 0.6)
    + dark('M61,95a10,2 0 1 0 20,0a10,2 0 1 0 -20,0Z', 0.2)
    + g('a-bob', l('M71,83C72,94 62,93 57,89', NS_INK, 1.8) + p('M70,58c4,4 2.6,7.5 0,7.5s-4,-3.5 0,-7.5Z', '#ffb13d', ' stroke-width="1.2"') + p('M70,-11C90,-11 100,3 100,20C100,34 90,43 80,54H60C50,43 40,34 40,20C40,3 50,-11 70,-11Z', '#ff7a7a') + p('M70,-11C82,-11 88,3 88,20C88,34 81,44 75,54H65C59,44 52,34 52,20C52,3 58,-11 70,-11Z', '#fff', thin) + k('b-stripe w-pane', 'M70,-11C75,-11 78,3 78,20C78,34 74,44 72,54H68C66,44 62,34 62,20C62,3 65,-11 70,-11Z', thin)
      + dark('M83,-8C94,-4 100,7 100,20C100,34 90,43 80,54H75C85,42 91,33 91,18C91,6 88,-3 83,-8Z') + lite('M44,15C46,5 51,-1 58,-5C53,2 50.5,9 50,17Z') + l('M63,57L65,68M77,57L75,68', NS_INK, 1.6) + k('b-trim', 'M60,53H80V58H60Z', thin) + p('M60,68H80L77.5,83H62.5Z', '#d9a066') + l('M62,76H78M70,71V82', '#a86f3c', 1.6) + p('M58,66H82V71H58Z', '#a86f3c', thin), '57px 89px')
    + p('M54,87C54,85 60,85 60,87V97H54Z', '#c98d55', thin) + l('M54.5,89H59.5', '#fff3dc', 2),
  ecole: g('a-flap', p('M15,7C21,5 26,10 33,8V20C26,22 21,17 15,19Z', '#fff', thin) + p('M15.5,7.7C17.5,7.1 19,7.2 20.8,7.6V17.9C19,17.5 17.5,17.5 15.5,18Z', '#5b8def', flat) + p('M26.7,9C28.5,9.5 30.5,9.5 32.2,9V19.4C30.5,19.9 28.5,20 26.7,19.4Z', '#ff6b6b', flat), '15px 13px')
    + l('M15,42V7') + k('b-wall', 'M6,52H102V96H6Z') + dark('M6,58H102V96H92V63.5H6Z', 0.12)
    + k('b-roof', 'M14,38H94C96,38 97.5,39 98.5,41L106,54C107,57 105,59 102,59H6C3,59 1,57 2,54L9.5,41C10.5,39 12,38 14,38Z') + dark('M80,38H94C96,38 97.5,39 98.5,41L106,54C107,57 105,59 102,59H84Z') + lite('M13,41L6.5,52.5H11L17.5,41Z', 0.45) + l('M17,51q3.5,4 7,0q3.5,4 7,0M80,51q3.5,4 7,0q3.5,4 7,0', '#4a2c1a5c', 1.7)
    + k('b-win w-pane', 'M12,68H29V85H12Z') + l('M20.5,68V85M12,76.5H29', NS_INK, 1.6) + k('b-trim', 'M9.5,85H31.5V89.5H9.5Z', thin)
    + k('b-trim', 'M35,96V48L54,30L73,48V96Z') + dark('M35,50L54,32L73,50V96H64V47.5L54,38L35,56Z', 0.11)
    + k('b-roof', 'M54,22C55.5,22 57,22.5 58,23.5L82,45C84.5,48 80.5,54 77,51.5L54,32L31,51.5C27.5,54 23.5,48 26,45L50,23.5C51,22.5 52.5,22 54,22Z')
    + k('b-trim', 'M41.5,27V6H66.5V27Z') + p('M45,27V8H63V27Z', '#7a4a63') + k('b-trim', 'M38.5,26.5H69.5V31.5H38.5Z')
    + k('b-roof', 'M54,-6L70.5,5C72,7 71,9 69,9H39C37,9 36,7 37.5,5Z') + dark('M54,-6L70.5,5C72,7 71,9 69,9H60Z') + lite('M51,-1.5L41.5,5H46L52.5,0Z', 0.45)
    + c(54, 48.5, 8.3, '#fff') + l('M54,43V48.5L58,50.5', NS_INK, 1.8)
    + p('M43,96V76C43,62.5 65,62.5 65,76V96Z', '#c98d55') + l('M54,66V96', NS_INK, 1.8) + k('b-win w-pane', 'M46.3,83V77.5C46.3,73.5 50,71 51,71V83ZM61.7,83V77.5C61.7,73.5 58,71 57,71V83Z', thin) + l('M51.4,87h.1M56.5,87h.1', '#ffc93c', 2.6)
    + l('M79.5,96L82,85M96,96L93.5,85') + p('M75.5,68H100V86H75.5Z', '#3f7f6a') + l('M78.5,81L81,73.5L83.5,81M79.4,78.6H82.6M86.2,73.5V81h1.4c2.8,0 2.8,-3.8 0,-3.8h-1.4h1c2.6,0 2.6,-3.7 0,-3.7zM96.8,74.8c-3.2,-2.8 -5,.4 -5,2.4s1.8,5.2 5,2.4', '#fff', 1.6) + shrub(14, 0.8)
    + g('a-swing', p('M47,21.5C50,18.5 48,10.5 54,10.5C60,10.5 58,18.5 61,21.5Z', '#ffc93c', thin) + c(54, 23.3, 1.9, '#ffc93c', ' stroke-width="1.2"'), '54px 9px'),
  place: [11, 97].map(x => p(`M${x - 2},90L${x - 1.2},44H${x + 1.2}L${x + 2},90Z`, '#5b6b9a', thin) + p(`M${x - 6},29H${x + 6}L${x + 4},44H${x - 4}Z`, '#fff3c4', ' class="w-pane"') + k('b-roof', `M${x - 8},30L${x},20L${x + 8},30Z`)).join('')
    + k('b-wall', 'M4,88H104V97H4Z') + k('b-wall', 'M16,79H92V88H16Z') + dark('M84,79H92V88H84ZM94,88H104V97H94Z') + k('b-roof', 'M42,79H66V88H42ZM40,88H68V97H40Z')
    + k('b-trim', 'M31,56H77V79H31Z') + k('b-trim', 'M27,50H81V57H27Z') + dark('M31,57H77V60H31ZM67,60H77V79H67Z')
    + ['', ' transform="translate(108) scale(-1 1)"'].map(t => `<g${t}>${l('M47,77.6C42.5,75.5 40,70 41.3,64', '#3f9a56', 1.5)}${p('M46,76.6q-2.8,-3.4 -6.8,-1.6q2.8,3.4 6.8,1.6zM43.2,73.8q-1.9,-4.2 -6.4,-3.6q1.9,4.2 6.4,3.6zM41.5,69.8q-.5,-4.5 -4.9,-5.2q.5,4.5 4.9,5.2zM41.3,65.8q1.8,-3.8 -1.7,-6.2q-1.8,3.8 1.7,6.2z', '#58b868', flat)}</g>`).join('')
    + l('M35,10C18,4 17,27 41,28M73,10C90,4 91,27 67,28', NS_INK, 7.4) + l('M35,10C18,4 17,27 41,28M73,10C90,4 91,27 67,28', '#ffc93c', 3.2)
    + p('M50,44C52,40 52,37 50,33H58C56,37 56,40 58,44Z', '#f5b021') + p('M40,50C40,46 43,43 47,43H61C65,43 68,46 68,50Z', '#ffc93c')
    + p('M33,3H75C75,21 70,35 54,36C38,35 33,21 33,3Z', '#ffc93c') + dark('M62,5H74C74,21 69,34 56,35C62,27 63,15 62,5Z') + p('M33,-2H75C79.5,-2 79.5,5.5 75,5.5H33C28.5,5.5 28.5,-2 33,-2Z', '#ffd95a') + lite('M37.5,8.5C37.5,17 40,25 44,29C42,22 41.5,15 42,8.5Z', 0.6)
    + p('M54,10l2.6,5.6 6,.6 -4.5,4 1.3,6 -5.4,-3.2 -5.4,3.2 1.3,-6 -4.5,-4 6,-.6z', '#fff', thin)
    + p('M50.5,70L47.5,77L50.8,76L52.6,77.8L54,73L55.4,77.8L57.2,76L60.5,77L57.5,70Z', '#7dd3fc', thin) + c(54, 66.4, 6.4, '#ff8fb5', thin) + p('M54,62.2l1.3,2.9 3.1,.3 -2.3,2.1 .7,3.1 -2.8,-1.6 -2.8,1.6 .7,-3.1 -2.3,-2.1 3.1,-.3z', '#fff', flat)
    + [[20, 1], [90, 8], [84, 42]].map(([x, y], i) => g('a-twinkle', p(`M${x},${y - 6}l1.6,4.4 4.4,1.6 -4.4,1.6 -1.6,4.4 -1.6,-4.4 -4.4,-1.6 4.4,-1.6z`, '#fff', ' stroke-width="1.1"'), `${x}px ${y}px`, i)).join(''),
  /* la cabane-dodo : une hutte ronde, un croissant de lune, une petite fenêtre */
  cabane: k('b-wall', 'M17,51C5,64 5,86 12,96H97C104,86 104,64 92,51Z') + dark('M84,51H92C104,64 104,86 97,96H86C93,84 92,64 84,51Z', 0.1) + dark('M12,55H97L100,62C72,69 36,69 9,62Z', 0.1)
    + p('M20,96V85C20,55 89,55 89,85V96Z', '#4b4a8a')
    + p('M28,97V77C28,71 36,71 36,77V97ZM75,97V83C75,78 82,78 82,83V97Z', '#c98d55') + p('M36,84H75V92H36Z', '#d8dcfa', thin)
    + p('M38,85C35,82 35,75 38,72.5C41,70 52,70 55,73C58,77 57,86 53,86C49,87.5 42,87.5 38,85Z', '#fff', thin)
    + p('M50,90C48,82 51,77 57,76C64,73.5 72,74.5 76,78V93C73,95 70,91.5 67,93.5C64,95.5 62,92 59,94C55,95.5 52,94 50,90Z', '#a5d8ff') + p('M50,90C48,82 51,77 57,76L60,75.4C55,80 54,87 56,94.6C53,94 51,92.5 50,90Z', '#fff', thin) + `<g fill="#fff" stroke="none">${[[62.5, 81.5], [69.5, 79], [65.5, 88], [72, 86.5]].map(([x, y]) => c(x, y, 1.7, '#fff')).join('')}</g>`
    + k('b-roof', 'M99,43C97,18 82,-6 56,-7C37,-7.8 19,-3 10,12L16,17C23,9 32,6 43,8C30,16 17,28 12,43C36,51 72,51 99,43Z') + dark('M99,43C97,18 82,-6 56,-7C74,6 82,26 78,48C86,47 93,45 99,43Z') + dark('M43,8C36,12.5 30,17 25,22C37,20 49,17 55,9C51,7 47,7 43,8Z') + l('M43,8C47,7.5 51,8 55,9.5', NS_INK, 1.8) + lite('M20,3C28,-2 38,-4 48,-3.5C38,0 31,2 24,7Z', 0.5)
    + p('M66,11A13,13 0 1 0 77,31A12,12 0 0 1 66,11Z', '#ffd95a', ' class="w-pane"') + p('M36,25l1.8,4.6 4.6,1.8 -4.6,1.8 -1.8,4.6 -1.8,-4.6 -4.6,-1.8 4.6,-1.8ZM84,15l1.4,3.6 3.6,1.4 -3.6,1.4 -1.4,3.6 -1.4,-3.6 -3.6,-1.4 3.6,-1.4Z', '#fff', flat)
    + k('b-trim', 'M10,39C36,46 72,46 99,39C107,39 108,52 101,54C72,61 36,61 8,54C1,52 2,39 10,39Z') + `<g opacity=".35">${l('M22,42.5q-1.5,6 0,13.5M38,44.5q-1,7 0,14M54,45V59M70,44.5q1,7 0,14M86,42.5q1.5,6 0,13.5', NS_INK, 1.6)}</g>`
    + g('a-swing', c(11, 21.5, 7.5, '', ' class="b-trim"') + lite('M6,19.5C7,16.5 9,15.5 12,15.5C10,17.5 8,18.5 6,19.5Z', 0.6), '13px 14px')
    + [[96, 18, 0.8], [99, 16, 1], [96, 15, 1.2]].map(([x, y, s], i) => { const d = `M${f1(x - 4 * s)},${f1(y - 4 * s)}h${f1(8 * s)}l${f1(-8 * s)},${f1(8 * s)}h${f1(8 * s)}`; return g('a-rise', l(d, NS_INK, 5.4) + l(d, '#fff', 2.4), `${x}px ${y}px`, i); }).join(''),
  /* le bain moussant : une baignoire sous un petit toit à rayures, des bulles */
  bain: k('b-trim', 'M12,18H19V62H12ZM89,18H96V62H89Z') + dark('M93,20H96V62H93ZM12,20H19V30H12ZM89,20H93V30H89Z')
    + l('M28,60V39C28,29 42,29 42,37', NS_INK, 5.8) + l('M28,60V39C28,29 42,29 42,37', '#dfe7ee', 2.6) + p('M33,43C33,34 51,34 51,43Z', '#dfe7ee')
    + [[36, 48], [42]].map((xs, i) => g('a-drop', p(xs.map(x => `M${x},44c3,3.6 2.6,6 0,6s-3,-2.4 0,-6Z`).join(''), '#5cc8ea', ' stroke-width="1.1"'), '', i)).join('')
    + p('M58,58C52,50 60,44 66,48C72,44 80,46 82,51C88,46 96,50 95,58ZM13,58C10,49 18,44 24,48C30,45 36,49 35,58Z', '#fff', thin)
    + g('a-bob', p('M90,46C86,45 83,47 80,45C82,41 81,34 74,33C67,32 63,38 67,44C62,45 62,55 70,57C78,59 90,57 90,46Z', '#ffd23f') + p('M66,36.5L58,40L66,43.5Z', '#f59e45', thin) + c(72, 38.5, 1.6, NS_INK, flat) + l('M80,49C77,52 73,51 72,48', NS_INK, 1.6), '76px 57px')
    + [[53, 47, 3.4], [58, 45, 2.6], [54, 48, 4.4]].map(([x, y, r], i) => g('a-rise', c(x, y, r, '#d5f1ff', ' stroke-width="1.3"'), `${x}px ${y}px`, i)).join('')
    + k('b-wall', 'M9,64H99C99,82 90,91 76,91H32C18,91 9,82 9,64Z') + k('b-win', 'M11,76q7.2,-5 14.3,0t14.3,0t14.3,0t14.3,0t14.3,0t14.3,0C94,86 86,91 76,91H32C22,91 14,86 11,76Z', flat) + dark('M99,64C99,82 90,91 76,91H64C80,89 88,80 88,64Z', 0.1) + p('M9,64H99C99,82 90,91 76,91H32C18,91 9,82 9,64Z', 'none')
    + p('M27,90C22,92 18,94 19,97H31C32,94 33,92 36,91ZM81,90C86,92 90,94 89,97H77C76,94 75,92 72,91Z', '#ffc93c')
    + k('b-trim', 'M7,57H101C107,57 107,66 101,66H7C1,66 1,57 7,57Z')
    + p('M10,60C6,52 14,48 20,52C24,47 32,48 33,54C38,53 45,55 49,59C54,53 63,53 66,57C72,52 80,54 81,58C87,53 96,55 96,61C92,65 87,63 84,62C80,66 74,64 71,62C66,66 61,64 59,62C55,65 51,64 48,62C46,68 48,76 43,77C38,77 39,70 36,68C33,70 34,83 28,83C22,83 24,71 20,69C16,68 12,66 10,60Z', '#fff')
    + l('M16,57q3,-3 6,-1M25,55q2.5,-3 5,0M27,64q3,-3 6,0M39,60q3,-3 6,0M57,59q3,-3 6,0M75,60q3,-3 5,0M88,60q2,-2 4,0', '#9fd3ee', 1.8)
    + k('b-roof', 'M19,-3H89L104,17C104,27 84,27 84,17C84,27 64,27 64,17C64,27 44,27 44,17C44,27 24,27 24,17C24,27 4,27 4,17Z') + k('b-win', 'M19,-3H33L24,17C24,27 4,27 4,17ZM47,-3H61L64,17C64,27 44,27 44,17ZM75,-3H89L104,17C104,27 84,27 84,17Z') + dark('M75,-3H89L104,17C104,27 84,27 84,17Z', 0.1)
    + k('b-trim', 'M15,-7H93V-1H15Z') + c(15, -4, 5, '', ' class="b-win w-pane"') + c(93, -4, 5, '', ' class="b-win w-pane"'),
  /* la cantine : un auvent à rayures, un comptoir, deux gamelles */
  cantine: k('b-wall', 'M12,32H96V96H12Z') + dark('M89,34H96V96H89Z', 0.1) + k('b-win w-pane', 'M19,36H89V70H19Z') + dark('M19,36H89V44H19Z')
    + p('M38,12V2H70V12Z', '#fff') + p('M39,4C31,4 29,-7 38,-8C41,-13 51,-13 54,-9C58,-13 67,-13 70,-8C79,-7 77,4 69,4Z', '#fff') + dark('M70,-8C79,-7 77,4 69,4H70V12H60V4C68,2 70,-3 70,-8Z', 0.1) + l('M48,4V-1M60,4V-1', NS_INK, 1.6)
    + p('M25,50H57V58H25Z', '#7a4034') + g('a-bob', p('M26,50C27,41 55,41 56,50Z', '#ff9b8f') + c(41, 41.5, 2.6, '#ffc93c', thin), '41px 50px')
    + p('M25,55C18,54 18,63 25,62ZM57,55C64,54 64,63 57,62Z', '#ef6f6c') + p('M25,52H57V72H25Z', '#ef6f6c') + dark('M49,52H57V72H49Z') + lite('M28.5,57H32V67H28.5Z') + p('M22,49.5H60V54.5H22Z', '#ff9b8f')
    + p('M70,49C66,45 65,40 67,38C69,40 70,42 70.5,44C71,40 73,38 76,38C76,42 74,46 72,49ZM81,49C78,45 79,40 81,39C82,41 83,43 83,45C85,42 87,41 89,42C88,46 86,48 83,50Z', '#5fbf5a', thin)
    + p('M68,63L66.5,50C67,46 76,46 76,50L75,63ZM76,63L79,51C81,48 88,50 87,54L83,63Z', '#ff9a3d', thin) + c(71, 59, 5.6, '#ef5350', thin) + c(86, 59, 5.6, '#ef5350', thin) + c(78.5, 57.5, 5.6, '#9bd45a', thin) + lite('M67.5,58C68,56 69.5,55 71,55C70,56.5 69,57 67.5,58ZM75,56.5C75.5,54.5 77,53.5 78.5,53.5C77.5,55 76.5,55.5 75,56.5Z', 0.7)
    + p('M63,61H94L91,72H66Z', '#d9a066') + l('M66,66H91', '#a86f3c', 1.6)
    + dark('M12,76H96V81H12Z') + k('b-trim', 'M8,68H100C104,68 104,77 100,77H8C4,77 4,68 8,68Z')
    + `<g class="b-roof" stroke="none"><path d="M54,85C59,85 63,90 61,93C59.5,95 56.5,93.5 54,93.5C51.5,93.5 48.5,95 47,93C45,90 49,85 54,85Z"/>${[[45, 86], [50.5, 81.5], [57.5, 81.5], [63, 86]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8"/>`).join('')}</g>`
    + k('b-roof', 'M18,11H90L106,28C106,39 85,39 85,28C85,39 64,39 64,28C64,39 44,39 44,28C44,39 23,39 23,28C23,39 2,39 2,28Z') + k('b-stripe', 'M32,11H47L44,28C44,39 23,39 23,28ZM61,11H76L85,28C85,39 64,39 64,28Z') + dark('M76,11H90L106,28C106,39 85,39 85,28Z')
    + smoke(41, 38, 4),
  /* l'aire de jeux : un portique de balançoire, un toboggan */
  aire: k('b-wall', 'M12,83H96C109,83 109,97 96,97H12C-1,97 -1,83 12,83Z') + p('M25,84H46V96H25Z', '#ffe27a', flat) + p('M66,84H87V96H66Z', '#ffb3d1', flat) + dark('M3,92C5,96 8,97 12,97H96C100,97 103,96 105,92C102,93.8 99,94 96,94H12C9,94 6,93.8 3,92Z', 0.18)
    + l('M12.8,30V4') + g('a-flap', k('b-roof', 'M12.8,4L30,9.5L12.8,15Z'), '12.8px 9px') + k('b-trim', 'M9.5,30H16L22,91H16.8L12.6,48L7.6,91H2.5Z')
    + g('a-swing', l('M30,33V68M38.4,33V68', NS_INK, 1.9) + k('b-roof', 'M28.2,66.5H40.2V72H28.2Z'), '34.2px 32px') + k('b-trim', 'M7.5,28H50V35H7.5Z') + lite('M9,29.5H40V31.3H9Z', 0.5)
    + p('M52,32H73V48H52Z', '#8a5a3a', ' class="w-pane"') + p('M52,62H73V91H52Z', '#c98d55') + l('M54,69.8H71M54,77.2H71M54,84.6H71', NS_INK, 5) + l('M54,69.8H71M54,77.2H71M54,84.6H71', '#fff3dc', 2.2)
    + p('M75,54C86,54 89,64 92.5,72.5C96,80.5 98,83.5 105,84V92.5C94,92.5 89,87 85.5,79.5C82,72 81,64.5 75,64.5Z', '#5cc8ea') + l('M77,57.8C85,57.8 87.5,66.5 91,74.5C94,81.5 97.5,87 103.5,87.6', 'rgba(255,255,255,.75)', 1.9)
    + k('b-trim', 'M48.5,31H53.5V92H48.5ZM71,31H76V92H71Z') + k('b-stripe', 'M50,46H74.5V59H50Z') + p('M62.2,56.4C57,52.4 58.5,48.2 62.2,50.4C66,48.2 67.5,52.4 62.2,56.4Z', '#ff8fb5', ' stroke-width="1.4"') + k('b-trim', 'M45.5,58H79V63.5H45.5Z') + dark('M49,35H75.5V38.5H49ZM52,64H73V67H52Z', 0.2)
    + k('b-roof', 'M62.2,1C64,1 65,2 66,3.5L84,28C86,32 84,35 80.5,35H44C40.5,35 38.5,32 40.5,28L58.5,3.5C59.5,2 60.5,1 62.2,1Z') + dark('M62.2,1C64,1 65,2 66,3.5L84,28C86,32 84,35 80.5,35H68C71,23 69,10 62.2,1Z', 0.12) + lite('M57,9.5L45.5,25.5L49.5,26L59,11Z', 0.5)
    + c(35.5, 88, 7.2, '#fff') + p('M35.5,80.8C31,84 31,92 35.5,95.2A7.2,7.2 0 0 1 35.5,80.8Z', '#ff6b6b', thin) + p('M35.5,80.8C40,84 40,92 35.5,95.2A7.2,7.2 0 0 0 35.5,80.8Z', '#5cc8ea', thin),
  /* le parc : un arbre, un banc, une barrière */
  parc: k('b-wall', 'M9,97C-1,97 0,85 9,83C28,75 80,75 99,83C108,85 109,97 99,97Z') + p('M9,95.8C4,95.5 3,92.5 5,90.8C24,88.5 40,92.5 58,91C75,89.5 90,88 103.2,90.5C105,93 103.5,95.6 99,95.8Z', '#ffe3ad', flat)
    + [[NS_INK, 6.2], ['#fff', 3.8], ['#ffc93c', 1.5]].map(([col, w]) => l('M11,87h.1M18,85.4h.1M47,87h.1', col, w)).join('')
    + g('a-bob', l('M74,20Q66,41 78,63M74,21q7,5 2,9t3,8', NS_INK, 1.4) + p('M77,25.8l-4,-2.2v4.8ZM77,25.8l4,-2.6v4.8ZM76.4,33.6l-4,-2.2v4.8ZM76.4,33.6l4,-2.6v4.8Z', '#ffc93c', ' stroke-width="1.2"') + p('M77,-9L89,2L74,21L65,4Z', '#ff8fb5') + k('b-roof', 'M77,-9L89,2L75.3,3Z', thin) + p('M74,21L65,4L75.3,3Z', '#7dd3fc', thin), '78px 63px')
    + k('b-trunk', 'M24,90C27.5,77 27,68 23,56H42C38.5,68 39,77 43,90C36.5,87 30.5,87 24,90Z') + dark('M34,58H42C38.5,68 39,77 43,90C39.5,88.5 37.5,88 35.5,87.8C35,76 36,66 34,58Z')
    + k('b-leaf', 'M34,-2C44,-3 52,3 53,12C62,14 68,24 64,34.5C66,46 56,55 46,53C41,60 27,60 22,53C10,55 1,47 3,35.5C-1,26 4,14 13.5,12C16,3 25,-2 34,-2Z') + dark('M53,12C62,14 68,24 64,34.5C66,46 56,55 46,53C41,60 27,60 22,53C40,51 55,35 53,12Z') + lite('M10.5,23C12,12.5 22,5.5 31,5.5C23,9 15.5,14 10.5,23Z', 0.5)
    + l('M12,34q4,4.5 8,0q4,4.5 8,0M29,19q4,4.5 8,0q4,4.5 8,0M35,42q4,4.5 8,0q4,4.5 8,0', '#3f8f52', 2)
    + l('M55.5,62V89.5M78.5,62V89.5', NS_INK, 5) + k('b-trim', 'M50.5,59.5H83.5V65H50.5ZM50.5,68.9H83.5V74.3H50.5ZM47.5,76H86.5V81H47.5Z') + lite('M52,60.8H76V62.3H52Z', 0.5)
    + p('M92.7,89V52H97.3V89ZM89,93V88H101V93Z', '#5b6b9a') + k('b-win w-pane', 'M89.8,52L87,35H103L100.2,52Z') + lite('M90,38H93L94,49H92Z', 0.7) + p('M85,35.5L95,25L105,35.5Z', '#5b6b9a') + c(95, 24, 2.2, '#ffc93c', ' stroke-width="1.5"'),
  /* la fontaine : une vasque, un jet */
  fontaine: (eau => k('b-wall', 'M4,78C4,91 13,97 24,97H84C95,97 104,91 104,78Z') + dark('M80,80H104C104,91 95,97 84,97H72C77,93 79,87 80,80Z', 0.1) + e(54, 76.5, 51, 11, '', ' class="b-trim"') + e(54, 76.5, 44, 7, '#63c6ea', thin)
    + k('b-wall', 'M46,80C48.5,74 48,69 45.5,63H62.5C60,69 59.5,74 62,80C57,81.5 51,81.5 46,80Z') + k('b-wall', 'M19,48C21,59 38,64.5 54,64.5C70,64.5 87,59 89,48Z') + dark('M71,53H87C83,60.5 72,64 60,64.4C67,61 70,57 71,53Z', 0.1) + e(54, 47.5, 36, 7.6, '', ' class="b-trim"') + eau('M27,47C16,46 13,54 13,62V76M81,47C92,46 95,54 95,62V76') + e(54, 47.3, 29.5, 4, '#63c6ea', flat)
    + k('b-wall', 'M49,48L50,37H58L59,48C56,49 52,49 49,48Z') + k('b-wall', 'M34,25C35,34 45,38.5 54,38.5C63,38.5 73,34 74,25Z') + e(54, 25, 21, 5.8, '', ' class="b-trim"') + eau('M41,25C31,23 28.5,31 28.5,38V47M67,25C77,23 79.5,31 79.5,38V47') + e(54, 24.8, 15, 2.8, '#63c6ea', flat) + eau('M54,24V1M54,24C53,0 41,-2 41,24M54,24C55,0 67,-2 67,24')
    + l('M54,9v7', '#fff', 1.8) + g('a-fall', l('M13.2,55v4M95,62v4M28.6,35v3M78.8,30.5l.4,2.5M42.5,8.5l-.9,3M65.9,11.5l.4,2.5', '#fff', 1.8), '', 0) + g('a-fall', l('M13,62v4M94,54l.7,4M29.2,30.5l-.4,2.5M79.4,35v3M42.1,11.5l-.4,2.5M65.5,8.5l.9,3', '#fff', 1.8), '', 1)
    + l('M11,78.5h.1M19,78.5h.1M89,78.5h.1M97,78.5h.1', '#fff', 5.4) + l('M15,79h.1M93,79h.1', '#fff', 7) + l('M27,47.6h.1M31.5,48h.1M76.5,48h.1M81,47.6h.1', '#fff', 4.4)
    + g('a-bob', p('M27.5,76.5a7.5,2.4 0 1 0 15,0a7.5,2.4 0 1 0 -15,0ZM65.5,76a7.5,2.4 0 1 0 15,0a7.5,2.4 0 1 0 -15,0Z', '#4fc48c', thin) + p('M73,75.5C68,74.5 68,70.5 70,69L72,70.5L73,67.5L74,70.5L76,69C78,70.5 78,74.5 73,75.5Z', '#ffb3d1', ' stroke-width="1.3"'), '54px 76px')
    + k('b-win w-pane', [24, 51, 78].map(x => `M${x},92a3,3 0 1 0 6,0a3,3 0 1 0 -6,0Z`).join(''), thin))(d => l(d, NS_INK, 6.4) + l(d, '#a6e3fa', 3.6)),
  /* le jardin fleuri : une bordure en bois, des fleurs de toutes les couleurs */
  jardin: ((d, fleur) => k('b-wall', 'M9,97C-1,97 0,86 9,85H99C108,86 109,97 99,97Z') + p('M2,90C0,78 8,72 14,76C22,72 28,80 27,90ZM81,90C80,80 86,72 94,76C100,72 108,78 106,90Z', '#7ed36f', thin)
    + g('a-sway', l('M11,54V88', '#4b9c4e', 2.8) + p(fleur(11, 50, 9.5, 6), '#fff', thin) + c(11, 50, 3.4, '#ffc93c', thin), '14px 92px', 0) + g('a-sway', l('M97,52V88', '#4b9c4e', 2.8) + p(fleur(97, 47, 10, 8), '#ffc93c', thin) + c(97, 47, 4.4, '#8a5a32', thin), '94px 92px', 1)
    + p('M15,60l3,3l3,-5l3,5l3,-3C29,69 26,74 21,74C16,74 13,69 15,60Z', '#b58cff', thin) + p('M81,60l3,3l3,-5l3,5l3,-3C95,69 92,74 87,74C82,74 79,69 81,60Z', '#ff8f6b', thin)
    + `<g fill="none" stroke-dasharray=".1 7.6"><path d="${d}" stroke-width="14.4"/><path d="${d}" stroke="#62bf73" stroke-width="10"/></g>`
    + [['b-roof', [[33, 64], [38, 26], [61, 14], [75, 45]]], ['b-win w-pane', [[33, 45], [47, 14], [70, 26], [75, 64]]]].map(([cls, at]) => k(cls, at.map(([x, y]) => `M${x - 5.5},${y}a5.5,5.5 0 1 0 11,0a5.5,5.5 0 1 0 -11,0Z`).join(''), thin) + l(at.map(([x, y]) => `M${x - 2},${y}a2,2 0 1 1 2,2`).join(''), NS_INK, 1.2)).join('')
    + g('a-wing', p('M54,45C51,33 40,31 39.5,38C39,45 47,47 54,45.5C47,46.5 43,51 45,54.5C48,58 53,52 54,45.5C55,52 60,58 63,54.5C65,51 61,46.5 54,45.5C61,47 69,45 68.5,38C68,31 57,33 54,45Z', '#7cc8ff', thin), '54px 45px') + l('M54,40V51', NS_INK, 2.4)
    + k('b-trim', 'M2,83H27V87.5H2ZM81,83H106V87.5H81Z', thin) + k('b-trim', [3, 12, 21, 82, 91, 100].map(x => `M${x},96V79l2.5,-3l2.5,3V96Z`).join(''), thin)
    + l('M58,92L67,83', NS_INK, 5.4) + l('M58,92L67,83', '#5cc8ea', 2.4) + l('M46,85C46,77 58,77 58,85M45,88C38,87 39,95 44,94') + p('M44,84H59L60.5,96H42.5ZM64,79.5L70.5,86L72,81.5L68.5,78Z', '#5cc8ea') + lite('M46,86H49L48.5,94H45.5Z', 0.6)
  )('M33,87V38C33,5 75,5 75,38V87', (x, y, r, n) => { const q = t => f1(x + Math.sin(t) * r * 0.6) + ',' + f1(y - Math.cos(t) * r * 0.6), a = f1(r * 0.67 * Math.sin(Math.PI / n)); return 'M' + q(0) + ring(n, (i, t) => `A${a},${a} 0 1 1 ${q(t + Math.PI * 2 / n)}`) + 'Z'; })};

/* terrains : un chantier à bâtir (🚧) ou une parcelle fermée (cadenas) */
const PLOT = {
  open: g('a-blink', '<path d="M24,84V46H14L54,8L94,46H84V84" fill="#fff" fill-opacity=".35" stroke="none"/><g stroke-dasharray="5.5 6.9" fill="none"><path d="M54,8L14,46M54,8L94,46M24,50V84M84,50V84" stroke-width="5.6"/><path d="M54,8L14,46M54,8L94,46M24,50V84M84,50V84" stroke="#fff" stroke-width="2.8"/></g>')
    + k('b-dirt', 'M16,95C5,91 9,82 19,80C34,74 78,74 95,80C106,83 108,91 100,95C80,99 32,99 16,95Z') + lite('M24,81C36,77 62,76.5 78,79C58,79 38,79.5 24,81Z', 0.45)
    + k('b-roof', 'M51.5,66H56.5V86H51.5Z', thin) + k('b-trim', 'M37,41H71C73,41 74,42 74,44V65C74,67 73,68 71,68H37C35,68 34,67 34,65V44C34,42 35,41 37,41Z') + lite('M37,43H60V45H37Z', 0.5)
    + `<g transform="translate(0 1.2) rotate(-42 54 54.5)">${k('b-stripe', 'M52,51H56V65.5H52Z', thin)}${k('b-roof', 'M46,45H59C62,45 63,47.5 63,51.5H46Z', thin)}</g>`
    + l('M14.5,84L8.6,57M4.4,58L12.8,56', NS_INK, 5) + l('M14.5,84L8.6,57M4.4,58L12.8,56', '#e0a56a', 2.2) + p('M3,95C5,85 10,80 17,80C25,80 31,87 33,95Z', '#c08f5a') + dark('M20,80.5C27,82 31.5,88 33,95H21C25,91 24,85 20,80.5Z') + l('M10,90h.1M15,86h.1M18,92h.1', '#8a5f33', 2)
    + p('M36,91L72,89V94.5L36,96.5ZM41,85L67,86.5V91L41,90Z', '#f2cd92', thin) + l('M43,93.5L52,93M57,92.5L65,92M46,87.7L56,88.3', NS_INK, 1.1)
    + p('M77,95L83.5,71H88.5L96,95Z', '#ff9447') + p('M80.2,84L81.9,77H90.4L92.4,84Z', '#fff', thin) + p('M73,97V92.5H100V97Z', '#ff9447'),
  locked: k('b-dirt', 'M15,95C7,92 9,83 20,81C36,76 72,76 88,81C99,83 101,92 93,95C76,98.6 32,98.6 15,95Z')
    + k('b-trim', 'M8,55H100V62H8ZM8,74H100V81H8Z') + k('b-trim', 'M5,92V50C5,45 14,45 14,50V92ZM94,92V50C94,45 103,45 103,50V92Z') + dark('M10.5,47H14V92H10.5ZM99.5,47H103V92H99.5Z')
    + l('M45,60V51C45,38 63,38 63,51V60', NS_INK, 8.4) + l('M45,60V51C45,38 63,38 63,51V60', 'var(--trim)', 4) + p('M41,58H67C70,58 71,59.5 71,62V80C71,85 68,88 63,88H45C40,88 37,85 37,80V62C37,59.5 38,58 41,58Z', '#ffcf4a') + dark('M61,58H67C70,58 71,59.5 71,62V80C71,85 68,88 63,88H55C61,82 62,68 61,58Z') + lite('M41,61H44V78H41Z', 0.6)
    + k('b-roof', 'M54,65.5C58,65.5 60,70.5 56.5,73L58,80H50L51.5,73C48,70.5 50,65.5 54,65.5Z', thin)
    + g('a-sway', l('M20,94V85M28,95V89', '#4b9c4e', 2.4) + [[20, 83, '#fff'], [28, 88, '#ff8fb5']].map(([x, y, col]) => c(x, y, 4, col, thin) + c(x, y, 1.6, '#ffc93c', flat)).join(''), '24px 96px') + l('M4,95l-1.5,-5M8,96V89M12,95l2,-5M96,95l-2,-5M100,96V89M104,95l1.5,-5', '#4b9c4e', 2.2)};

/* où accrocher la fête (niveaux 2 et 3) : flags et bulbs = [x0, y0, x1, y1, creux], star = [x, y], pots = [x, x] */
const DRESS = {
  maison: { flags: [[9, 60, 99, 60, 7]], bulbs: [[54, 10, 6, 51, 3], [54, 10, 102, 51, 3]], star: [54, 5], pots: [30, 78] },
  cabane: { flags: [[6, 42, 103, 42, 6]], bulbs: [[21, 76, 54.5, 62, -5], [54.5, 62, 88, 76, -5]], star: [55, -4], pots: [10, 99] },
  bain: { flags: [[15, -3, 93, -3, 5]], bulbs: [[5, 66, 103, 66, 6]], star: [54, -4], pots: [8, 100] },
  cantine: { flags: [[10, 77, 42, 77, 3], [66, 77, 98, 77, 3]], bulbs: [[3, 33, 105, 33, 3]], star: [90, 7], pots: [6, 102] },
  balade: { flags: [[4, 53, 50, 53, 4]], bulbs: [[27, 28, 4, 52, -2], [27, 28, 50, 52, -2]], star: [96, 53], pots: [5, 49] },
  aire: { flags: [[13, 17, 44, 24, 4]], bulbs: [[60, 4, 41, 31, 2], [65, 4, 84, 31, 2]], star: [62, 0], pots: [13, 81] },
  parc: { flags: [[5, 36, 64, 36, 9]], bulbs: [[13, 13, 54, 13, 7]], star: [34, -3], pots: [10, 99] },
  fontaine: { flags: [[19, 50, 89, 50, 8]], bulbs: [[5, 79, 103, 79, 6]], star: [54, -3], pots: [9, 99] },
  jardin: { flags: [[38, 58, 70, 58, 5]], bulbs: [[4, 80, 25, 80, 4], [83, 80, 104, 80, 4]], star: [54, 4], pots: [30, 80] },
  jeux: { flags: [[55, 4, 4, 46, 2], [53, 4, 104, 46, 2]], bulbs: [[7, 56, 101, 56, 5]], star: [54, 10], pots: [20, 88] },
  boutique: { flags: [[44, 0, 9, 12, 0], [44, 0, 79, 12, 0]], bulbs: [[7, 55.5, 101, 55.5, 1]], star: [44, -3], pots: [8, 100] },
  ecole: { flags: [[5, 57, 35, 57, 2], [73, 57, 103, 57, 2]], bulbs: [[54, 27, 28, 48, 1], [54, 27, 80, 48, 1]], star: [54, -3], pots: [36, 72] },
  place: { flags: [[11, 46, 31, 58, 3], [77, 58, 97, 46, 3]], bulbs: [[28, 52, 80, 52, 0]], star: [54, -3], pots: [24, 84] }
};
const DRESS_BASE = { flags: [[6, 44, 102, 44, 14]], bulbs: [[6, 60, 102, 60, 12]], star: [54, 8], pots: [8, 100] };
/* point d'une guirlande qui pend de (x0, y0) à (x1, y1) */
const onRope = ([x0, y0, x1, y1, sag], t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)];
const rope = o => { const m = onRope([o[0], o[1], o[2], o[3], o[4] * 2], 0.5); return `<path d="M${o[0]},${o[1]}Q${f1(m[0])},${f1(m[1])} ${o[2]},${o[3]}" fill="none" stroke-width="1.5"/>`; };
function dressing(id, level) {
  if (level < 2) return '';
  const D = DRESS[id] || DRESS_BASE;
  const len = o => Math.hypot(o[2] - o[0], o[3] - o[1]);
  let s = '<g class="b-dress" stroke-width="1.4">' + D.flags.map(o => {
    const n = Math.max(3, Math.round(len(o) / 13));
    return rope(o) + Array.from({ length: n }, (_, i) => {
      const [x, y] = onRope(o, (i + 0.5) / n);
      return k(['b-stripe', 'b-trim', 'b-roof'][i % 3], `M${f1(x - 4.5)},${f1(y)}H${f1(x + 4.5)}L${f1(x)},${f1(y + 9)}Z`);
    }).join('');
  }).join('') + '</g>';
  if (level >= 3) {
    /* les ampoules clignotent le soir, en deux groupes alternés */
    const lamps = D.bulbs.flatMap(o => { const n = Math.max(3, Math.round(len(o) / 14)); return Array.from({ length: n }, (_, i) => onRope(o, (i + 0.5) / n)); });
    s += '<g class="b-dress" stroke-width="1.2">' + D.bulbs.map(rope).join('') + '</g>'
      + [0, 1].map(j => g('a-blink b-lights', lamps.filter((_, i) => i % 2 === j).map(([x, y]) => `<circle class="b-bulb" cx="${f1(x)}" cy="${f1(y + 1.5)}" r="2.7" stroke-width="1.2"/>`).join(''), '', j * 2)).join('')
      + '<g class="b-dress" stroke-width="1.4">'
      + D.pots.map((x, i) => p(`M${x - 5},89H${x + 5}L${x + 3.5},97H${x - 3.5}Z`, '#d9825a') + c(x - 3.5, 86, 3.2, i ? '#ffc93c' : '#ff8fb5') + c(x + 3.5, 86, 3.2, i ? '#ff8fb5' : '#ffc93c') + c(x, 82.5, 3.4, '#fff') + c(x, 85.5, 1.5, '#ffc93c', flat)).join('')
      + `<path class="b-star" transform="translate(${D.star[0]} ${D.star[1]})" d="M0,-9L2.7,-3L9,-2.4L4.3,1.8L5.7,8L0,4.7L-5.7,8L-4.3,1.8L-9,-2.4L-2.7,-3Z"/></g>`;
  }
  return s;
}

/* id : bâtiment (fixe ou à construire) ; 'open' | 'locked' pour un terrain */
export function buildingSVG(id, level = 1) {
  const art = ART[id] || PLOT[id] || '';
  return layers(108, 100, `<ellipse class="b-shadow" cx="54" cy="97" rx="53" ry="6"${flat}/>` + art + (ART[id] ? dressing(id, level) : ''), 'vl-art');
}
export const ART_IDS = Object.freeze(Object.keys(ART));
export const PLOT_ART = Object.freeze(Object.keys(PLOT));
