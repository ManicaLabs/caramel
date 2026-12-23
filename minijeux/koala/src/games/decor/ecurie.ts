// Poney, poulain et licorne articulés (courbes du compagnon, tournés vers la droite, sabots sur y = 74), et la pie.
import { at, blush, eyes, hinge, INK, oval, shape, shine, type Ctx, type Mood } from './encre';

export interface Coat { body: string; far: string; belly: string; inner: string; hoof: string; mane: [string, string, string]; horn?: boolean; blanket?: string }
export const PONY: Coat = { body: '#d08d45', far: '#ab6d33', belly: '#f3d8ab', inner: '#eeb092', hoof: '#5e3a22', mane: ['#7a4a24', '#925c30', '#7a4a24'], blanket: '#ff86b3' };
export const FOAL: Coat = { body: '#f0c78e', far: '#d3a266', belly: '#fff1d8', inner: '#f7bfa8', hoof: '#8a5a38', mane: ['#b8733c', '#cf8c52', '#b8733c'] };
export const UNICORN: Coat = { body: '#fdf8ff', far: '#ddd0f0', belly: '#ffe9f4', inner: '#ffc4dd', hoof: '#f6c344', mane: ['#f9a8d4', '#c4b5fd', '#93c5fd'], horn: true };

const BODY = 'M27.4,47.4C31,43.2 40,43 47.5,43.2C51,43.3 52.6,38.2 55.5,33L64.5,37C66.4,41.6 66.6,46.6 64.8,51C62.8,58.4 58,62.6 50,63C42,63.4 35,63.4 30.6,62.2C24.4,59.8 23.4,51.4 27.4,47.4Z';
const SNOUT = 'M70.4,31.6C66.2,30.6 65.2,35 65.4,37.6C65.8,42.4 69.6,44.2 75,44.2C80.6,44.2 84.6,41.2 84.6,37C84.6,32.6 80.6,29.8 75.4,29.8C73.4,29.8 71.8,30.4 70.4,31.6Z';

/** Patte à deux segments ; p : phase du pas, k : ampleur, tuck : repliée en vol (0 à 1). */
function leg(ctx: Ctx, x: number, p: number, k: number, hind: boolean, tuck: number, coat: string, hoof: string) {
  const a = (Math.sin(p) * 0.62 * k) * (1 - tuck) + (hind ? -0.75 : 0.95) * tuck;
  const bend = Math.max(0, Math.cos(p)) * 1.15 * k * (1 - tuck) + (hind ? 0.5 : 1.7) * tuck;
  const b = a - bend;
  const [kx, ky] = [x + Math.sin(a) * 9, 55 + Math.cos(a) * 9];
  const [fx, fy] = [kx + Math.sin(b) * 7, ky + Math.cos(b) * 7];
  const [gx, gy] = [kx + Math.sin(b) * 8, ky + Math.cos(b) * 8];
  const f = (v: number) => v.toFixed(1);
  const d = `M${x},54L${f(kx)},${f(ky)}L${f(fx)},${f(fy)}`;
  shape(ctx, d, null, 9.4);
  shape(ctx, `M${f(fx)},${f(fy)}L${f(gx)},${f(gy)}`, null, 10);
  shape(ctx, d, null, 5, coat);
  shape(ctx, `M${f(fx)},${f(fy)}L${f(gx)},${f(gy)}`, null, 5.4, hoof);
}

export interface Pace { phase: number; run: number; tuck?: number; mood?: Mood; time: number; wind?: number }
export function drawEquine(ctx: Ctx, c: Coat, { phase, run, tuck = 0, mood = 'open', time, wind = 0 }: Pace) {
  const [m1, m2, m3] = c.mane;
  const wave = Math.sin(phase * 0.5 + 1) * 0.12;
  // au galop, les deux avants puis les deux arrières ; au trot, les diagonales
  const g = c.horn ? 0.7 : Math.PI;
  const h = c.horn ? 2.6 : Math.PI;
  leg(ctx, 32.4, phase + g + h, run, true, tuck, c.far, c.hoof);
  leg(ctx, 52, phase + g, run, false, tuck, c.far, c.hoof);
  hinge(ctx, 27, 49, wind * 0.75 + wave, () => {
    hinge(ctx, 17, 58, wave * 2 + wind * 0.25, () => {
      shape(ctx, 'M16.8,57.5C13,61.5 12.4,67 15,71.2C16.3,69.6 17.6,68.6 19.2,68.4C19.3,70.4 20.3,71.7 22,72.4C22.6,66.5 22.4,61 20.8,57Z', m2, 2.3);
      if (c.horn) shape(ctx, 'M19.6,59.4C17.8,62.6 17.6,66.4 19.4,69.4C19.8,67.8 20.6,66.8 21.6,66.4C21.2,63.8 20.6,61.4 19.6,59.4Z', m3, 1.2);
    });
    shape(ctx, 'M27.5,47.5C21,44.5 14.5,48 13.5,55.5C13,59.5 14.2,62.5 16.5,64.5C18,59.8 21,56.2 26.5,54.2Z', m1, 2.3);
    shape(ctx, 'M24.2,49.6C19.8,49.8 17.2,52.8 16.6,57', null, 1.8, m2);
  });
  shape(ctx, BODY, c.body);
  shape(ctx, 'M25,53C26,59 28,61.8 31,62.4C38,63.6 44,63.4 50,63C55,62.6 59,60 61.6,56C54,60 34,60.6 25,53Z', c.far);
  oval(ctx, 45, 58.6, 9, 2.5, c.belly);
  shine(ctx, 36, 46.6, 6, 1.6, -4);
  if (c.horn) shape(ctx, 'M32,51.2l.9,2 2.2.2-1.7,1.4.5,2.1-1.9-1.1-1.9,1.1.5-2.1-1.7-1.4 2.2-.2z', '#f9a8d4', 0.9);
  if (c.blanket) {
    shape(ctx, 'M35.6,43.6C40,43 45,43 49.4,43.2C51,48 50.8,53 49.6,57.4Q42.4,59.4 35.8,57.4C34.4,52.6 34.4,48 35.6,43.6Z', c.blanket, 2);
    shape(ctx, 'M36.2,54.6Q42.6,56.6 49.8,54.6', null, 1.6, '#ffe27a');
    shape(ctx, 'M42.6,45.8l1.3,2.7 3,.3-2.2,2 .6,2.9-2.7-1.5-2.7,1.5.6-2.9-2.2-2 3-.3z', '#ffe27a', 1);
  }
  shape(ctx, BODY, null, 2.3);
  leg(ctx, 37.4, phase + h, run, true, tuck, c.body, c.hoof);
  leg(ctx, 57.2, phase, run, false, tuck, c.body, c.hoof);
  hinge(ctx, 58.5, 42, Math.sin(phase + 0.6) * 0.06 * run - tuck * 0.12, () => {
    const ear = Math.sin(time * 2.1) * 0.05 - wind * 0.3;
    hinge(ctx, 58, 22, ear, () => { shape(ctx, 'M54.6,23.5C52.6,18.4 53.4,13.6 56.2,10.6C60,12.6 62.4,16.8 61.6,22.4Z', c.body, 2.3); shape(ctx, 'M56.6,21C55.7,17.6 56,15.2 57.1,13.7C58.8,15.2 59.7,17.4 59.6,20.4Z', c.inner); });
    hinge(ctx, 68, 21, ear, () => { shape(ctx, 'M64.4,21.6C64.6,16.6 66.6,12.6 69.8,10.4C72,13.6 72.2,17.6 71,22Z', c.body, 2.3); shape(ctx, 'M66.4,20.2C66.7,17 67.8,14.8 69.3,13.4C70.3,15.6 70.3,18 69.6,20.4Z', c.inner); });
    hinge(ctx, 57, 22, wave * 0.9 + wind * 0.4, () => {
      shape(ctx, 'M57.4,19.4C51.4,19.4 47.2,23.6 47.8,29C44.6,31.2 43.6,35.2 45.2,38.4C42.6,40.6 41.8,44.6 43.4,47.6C44.2,49 45.8,49.4 46.8,48.6C46,47.4 46.2,45.8 47.4,44.8C50.4,42.6 51.8,39.8 52,37.2C54.8,35 56.4,31.6 56.8,28.4Z', m1, 2.3);
      shape(ctx, 'M57.8,22.8C54,23.2 51.6,26.2 51.8,29.6C49.6,31.6 48.8,34.8 49.8,37.6C48.2,39.4 47.8,42.2 49,44.6C49.6,45.6 50.8,45.8 51.4,45.2C50.8,44.2 51,43 51.8,42.2C53.6,40.6 54.4,38.6 54.4,36.6C56.4,34.6 57.4,32 57.8,29.4Z', m2, c.horn ? 2 : 1);
      if (c.horn) shape(ctx, 'M58.6,26.6C56.4,27.4 55.2,29.6 55.4,32C54,33.6 53.6,36 54.4,38.2C53.4,39.6 53.4,41.6 54.4,43.2C55,44 56,44 56.4,43.4C55.9,42.6 56.1,41.6 56.8,41C58,39.6 58.4,37.8 58.2,36.2C59.6,34.4 60,32 59.8,29.8Z', m3, 2);
    });
    oval(ctx, 63.5, 29.5, 12.6, 12.6, c.body, 2.3);
    if (!c.horn) shape(ctx, 'M56,37.8C58,40.6 61.4,42 65.6,41.8L65.4,38C62,39.6 58.6,39.4 56,37.8Z', c.far);
    shape(ctx, SNOUT, c.belly);
    shape(ctx, 'M68.2,41.6C70.2,43.6 72.4,44.2 75,44.2C80.6,44.2 84.6,41.2 84.6,37C84.6,32.6 80.6,29.8 76.2,29.8', null, 2.3);
    shine(ctx, 73, 32.4, 3, 1.2, -6, 0.6);
    if (c.horn) {
      shape(ctx, 'M62.4,17.4L68.4,-3L69.4,17.8Z', '#f6c344', 1.8);
      shape(ctx, 'M63.8,13.4L69,11.4M65.2,8.6L69,7M66.6,4L68.7,3', null, 1.3, '#d99a1e');
    } else if (c === FOAL) shape(ctx, 'M67,21.4l1,2.2 2.4.2-1.8,1.6.5,2.3-2.1-1.2-2.1,1.2.5-2.3-1.8-1.6 2.4-.2z', '#fff');
    shape(ctx, 'M54.4,22.4C55.4,15 63.6,12.4 69.8,15.6C73.6,17.6 74.4,21.6 72.4,24.8C71.4,22.6 69.6,21.4 67.4,21.4C67.4,24 65.4,26.2 62.4,26.6C63.4,24.8 63.2,22.8 61.8,21.8C60,24.2 57.2,24.6 54.4,22.4Z', m1, 2.3);
    shape(ctx, 'M57.6,20.6C59.6,17.4 63.6,16 67.4,17C64.6,17.8 62.4,19.6 61.6,22.2C60.4,21.4 59,21 57.6,20.6Z', m2);
    if (c.horn) shape(ctx, 'M64.4,20.6C66.4,18.8 69.4,18.6 71.6,20.2C70.2,20.2 68.8,20.6 67.6,21.4C66.6,20.8 65.6,20.6 64.4,20.6Z', m3);
    if (c.blanket) for (let i = 0; i < 5; i++) at(ctx, 55.4, 20.4, 1, 1, i * 1.257, () => oval(ctx, 0, -3, 2.1, 2.6, i % 2 ? '#fff' : '#ffd1e3', 0.9));
    if (c.blanket) oval(ctx, 55.4, 20.4, 1.8, 1.8, '#ffd84a', 0.9);
    blush(ctx, 56, 34, 1);
    blush(ctx, 65.4, 33.2, 0.6);
    eyes(ctx, [[59.4, 28.8, 1.06], [68.6, 28.2, 0.94]], mood, time);
    oval(ctx, 78.6, 35.4, 1, 1.35, INK, 0, 0.3);
    oval(ctx, 82.2, 35.2, 0.8, 1.1, INK, 0, 0.25);
    if (mood === 'happy') shape(ctx, 'M73.6,38.8Q77.4,41 81.4,38.8Q80,43 77,42.6Q74.4,42.2 73.6,38.8Z', '#8c3b30', 1.3);
    else shape(ctx, 'M74.6,39.6Q77.6,41.8 81,39.6', null, 1.5);
  });
}

/** Pie (ou corbeau d'ombre) en vol. */
export function drawMagpie(ctx: Ctx, x: number, y: number, vx: number, time: number, c = '#3b4463', c2 = '#5a6690', belly = '#fbfaff') {
  const beat = Math.sin(time * 13);
  const wing = (col: string, a: number) => at(ctx, 1, -2, 1, 1, -0.2 + a * 0.75, () => {
    shape(ctx, 'M5,2C2,-9 -7,-17 -20,-19C-19,-15.6 -20.6,-14 -23,-13C-20,-11 -20,-8.6 -21.4,-6.4C-17,-6 -15.6,-3.6 -15.6,-1C-11,-2.6 -6,1.4 -3,5Z', col, 2.1);
    shape(ctx, 'M-1,-3C-4,-8 -9,-12 -15,-14.4M-3,-0.4C-6,-4 -10,-7 -14,-8.4', null, 1.5, belly);
  });
  at(ctx, x, y - beat * 1.6, vx >= 0 ? 1.05 : -1.05, 1.05, 0, () => {
    wing(c, -beat * 0.8 + 0.15);
    shape(ctx, 'M-9,0L-28,-5L-25,0L-29,4L-9,5Z', c2, 2.1);
    shape(ctx, 'M-12,2C-10,-8 2,-10 10,-6C15,-3 14,5 8,8C0,11 -10,9 -12,2Z', c, 2.2);
    shape(ctx, 'M-8,5.4C-4,3 6,3 11,5C7,9.6 -4,10.4 -8,5.4Z', belly);
    oval(ctx, 11, -7, 8.6, 8.2, c, 2.2);
    shape(ctx, 'M18,-9.4C22,-9.6 26,-7.6 28,-4.6C24,-3.6 20,-3.4 17.6,-4.4Z', '#ffb63d', 1.8);
    shape(ctx, 'M5,-13Q3,-18 -1,-19Q4,-20 7.6,-15.6Q8,-19 11,-20.4Q12,-17 10.4,-14.6Z', c, 1.8);
    oval(ctx, 13, -8, 3.6, 4, '#fff');
    eyes(ctx, [[13.4, -8, 0.8]], 'open', time);
    blush(ctx, 8.4, -3.6, 0.6);
    wing(c2, beat);
  });
}
