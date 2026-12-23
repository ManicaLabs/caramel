// Plein écran sur téléphone : une caméra rapprochée suit l'animal, au lieu de rapetisser tout le terrain.
import type { NonKoalaAnimalId } from './engineMap';
import { byId } from './more';
import { ARCADE_H, ARCADE_W } from './types';

/** Bords de l'écran pris par le bandeau et les touches, en pixels CSS. */
export interface Insets { top: number; right: number; bottom: number; left: number }
/** Repère du terrain à l'écran : écran = origine + terrain × échelle. */
export interface View { s: number; ox: number; oy: number }

export interface Framing {
  /** Partie du terrain qui sert au jeu : [gauche, haut, droite, bas]. */
  area?: [number, number, number, number];
  /** Largeur et hauteur de terrain à garder visibles ; sans elles, toute la zone reste visible. */
  see?: [number, number];
  /** Point suivi ; l'animal par défaut. */
  focus?: (x: number, y: number) => [number, number];
}

const WHOLE: [number, number, number, number] = [0, 0, ARCADE_W, ARCADE_H];
// jeux qui défilent : l'animal reste à gauche, on garde la vue devant lui
const RUNNER: Framing = { area: [50, 0, ARCADE_W, ARCADE_H], see: [440, 420], focus: (_x, y) => [0, y] };

const FRAMING: Record<NonKoalaAnimalId, Framing> = {
  chat: { see: [430, 400] },
  chien: { see: [430, 400] },
  // les lionceaux à protéger sont au centre
  lion: { see: [460, 420], focus: (x, y) => [x * 0.65 + 126, y * 0.65 + 112] },
  cheval: { ...RUNNER, focus: (_x, y) => [0, Math.min(360, y + 100)] },
  // il plonge et bondit : on garde la surface et les anneaux en vue
  dauphin: { ...RUNNER, see: [440, 520], focus: (_x, y) => [0, y * 0.5 + 165] },
  licorne: RUNNER,
  // les obstacles arrivent d'en haut
  pingouin: { see: [440, 460], focus: (x) => [x, 330] },
  dragon: { see: [440, 460], focus: (x, y) => [x, y - 60] },
  capybara: { see: [430, 440], focus: (x) => [x, 360] },
  chouette: { see: [430, 400] },
  baleine: { see: [430, 400] },
  poney: { area: [112, 30, 608, 524] },
  perroquet: { area: [84, 40, 636, 430] },
  ours: { area: [108, 60, 612, 590] },
  poussin: { area: [60, 70, 660, 592] },
  ...byId((g) => g.framing),
};

/** Téléphone debout : le sol passe sous les commandes transparentes ; au-delà, l'animal serait caché. */
export const UNDER_CONTROLS = 52;

const MAX_CLOSE_UP = 0.95;
const BOSS_SEE = 600;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Place [lo, hi] sur un axe : centré s'il tient dans la place libre, sinon calé sur le point suivi sans vide aux bords. */
function place(lo: number, hi: number, focus: number, s: number, from: number, to: number): number {
  if ((hi - lo) * s <= to - from) return (from + to) / 2 - ((lo + hi) / 2) * s;
  return clamp((from + to) / 2 - focus * s, to - hi * s, from - lo * s);
}

export function computeView(id: NonKoalaAnimalId, state: unknown, w: number, h: number, pad: Insets): View {
  const f = FRAMING[id];
  const st = state as { x?: number; y?: number; boss?: { x?: number; y?: number; hp: number } | null };
  const [x0, y0, x1, y1] = f.area ?? WHOLE;
  const freeW = Math.max(80, w - pad.left - pad.right);
  const freeH = Math.max(80, h - pad.top - pad.bottom);
  const px = st.x ?? ARCADE_W / 2;
  const py = st.y ?? ARCADE_H / 2;
  let [fx, fy] = f.focus ? f.focus(px, py) : [px, py];
  let [seeW, seeH] = f.see ?? [x1 - x0, y1 - y0];
  // boss en vie : on recule un peu, et on regarde entre lui et l'animal
  if (f.see && st.boss && st.boss.hp > 0) {
    seeW = BOSS_SEE;
    seeH = BOSS_SEE;
    if (st.boss.y !== undefined) fy = (fy + clamp(st.boss.y, 0, ARCADE_H)) / 2;
    if (fx > 0 && st.boss.x !== undefined) fx = (fx + clamp(st.boss.x, 0, ARCADE_W)) / 2;
  }
  const whole = Math.min(freeW / (x1 - x0), freeH / (y1 - y0));
  const s = Math.max(whole, Math.min(freeW / seeW, freeH / seeH, MAX_CLOSE_UP));
  return {
    s,
    ox: place(x0, x1, fx, s, pad.left, w - pad.right),
    oy: place(y0, y1, fy, s, pad.top, h - pad.bottom),
  };
}

/** Glisse vers la vue visée ; l'échelle, plus lente, ne donne pas d'à-coup à l'arrivée d'un boss. */
export function easeView(from: View | null, to: View, dt: number): View {
  if (!from) return to;
  const k = 1 - Math.exp(-dt * 7);
  return { s: from.s + (to.s - from.s) * k, ox: from.ox + (to.ox - from.ox) * k, oy: from.oy + (to.oy - from.oy) * k };
}

type Side = 'top' | 'bottom' | 'left' | 'right';
const SOFT_STEPS = 8;
/** Bandes du reflet : 28 taches le long du bord, 14 en s'éloignant ; puis agrandies une fois pour toutes. */
const ALONG = 28;
const AWAY = 14;
const GROW = 6;

/** Prolonge le décor hors du terrain par son reflet flou, lissé dans le temps : au bord, les couleurs se rejoignent. */
export function createSurround() {
  const strips = new Map<Side, [HTMLCanvasElement, HTMLCanvasElement]>();
  const mist = document.createElement('canvas');
  mist.width = mist.height = AWAY;
  const m = mist.getContext('2d');
  let tick = 0;
  const paint = (ctx: CanvasRenderingContext2D, side: Side, src: number[], dst: number[], soft: number) => {
    if (dst[2] < 1 || dst[3] < 1 || src[2] < 1 || src[3] < 1) return;
    const flat = side === 'top' || side === 'bottom';
    const far = side === 'top' || side === 'left';
    let pair = strips.get(side);
    const fresh = !pair;
    if (!pair) {
      pair = [document.createElement('canvas'), document.createElement('canvas')];
      pair.forEach((c, i) => {
        c.width = (flat ? ALONG : AWAY) * (i ? GROW : 1);
        c.height = (flat ? AWAY : ALONG) * (i ? GROW : 1);
      });
      strips.set(side, pair);
    }
    const [c, big] = pair;
    const g = c.getContext('2d');
    const bg = big.getContext('2d');
    if (!g || !bg) return;
    // relire le canevas coûte cher aux petits téléphones : une image sur dix suffit
    if (fresh || tick % 10 === 0) {
      g.imageSmoothingQuality = 'medium';
      g.globalAlpha = fresh ? 1 : 0.3;
      g.setTransform(flat ? 1 : -1, 0, 0, flat ? -1 : 1, flat ? 0 : c.width, flat ? c.height : 0);
      g.drawImage(ctx.canvas, src[0], src[1], src[2], src[3], 0, 0, c.width, c.height);
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (fresh) {
        // la réduction déborde un peu sur le vide voisin : on rend la bande opaque, sinon la couture se voit
        g.globalCompositeOperation = 'destination-over';
        for (let i = 0; i < 4; i++) g.drawImage(c, 0, 0);
        g.globalCompositeOperation = 'source-over';
      }
      // de plus en plus flou en s'éloignant : une silhouette coupée par le bord ne bave pas
      if (m) {
        m.imageSmoothingQuality = 'high';
        if (flat) m.drawImage(c, 0, 0, 4, AWAY);
        else m.drawImage(c, 0, 0, AWAY, 4);
        for (let i = 1; i < AWAY; i++) {
          g.globalAlpha = Math.min(1, i / 5);
          const at = far ? AWAY - 1 - i : i;
          if (flat) g.drawImage(mist, 0, at, 4, 1, 0, at, ALONG, 1);
          else g.drawImage(mist, at, 0, 1, 4, at, 0, 1, ALONG);
        }
      }
      bg.imageSmoothingQuality = 'high';
      bg.drawImage(c, 0, 0, big.width, big.height);
    }
    ctx.drawImage(big, dst[0], dst[1], dst[2], dst[3]);
    // la couture se fond dans le terrain : le bord du reflet, étiré par bandes de plus en plus claires
    for (let i = 0; i < SOFT_STEPS; i++) {
      ctx.globalAlpha = 1 - (i + 1) / (SOFT_STEPS + 1);
      const at = far ? i * soft : -(i + 1) * soft;
      if (flat) ctx.drawImage(big, 0, far ? big.height - 1 : 0, big.width, 1, dst[0], (far ? dst[1] + dst[3] : dst[1]) + at, dst[2], soft);
      else ctx.drawImage(big, far ? big.width - 1 : 0, 0, 1, big.height, (far ? dst[0] + dst[2] : dst[0]) + at, dst[1], soft, dst[3]);
    }
    ctx.globalAlpha = 1;
    // s'assombrit en s'éloignant : on voit où s'arrête le terrain
    const [x, y, w, h] = dst;
    const shade = flat
      ? ctx.createLinearGradient(0, side === 'top' ? y + h : y, 0, side === 'top' ? y : y + h)
      : ctx.createLinearGradient(side === 'left' ? x + w : x, 0, side === 'left' ? x : x + w, 0);
    shade.addColorStop(0, 'rgba(8, 12, 16, 0)');
    shade.addColorStop(1, 'rgba(8, 12, 16, 0.45)');
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, w, h);
  };
  /** Tout est en pixels du canevas ; `ratio` = pixels du canevas par pixel CSS. */
  return (ctx: CanvasRenderingContext2D, v: View, ratio: number) => {
    tick += 1;
    const { width: W, height: H } = ctx.canvas;
    const l = clamp(Math.round(v.ox * ratio), 0, W);
    const r = clamp(Math.round((v.ox + ARCADE_W * v.s) * ratio), 0, W);
    const t = clamp(Math.round(v.oy * ratio), 0, H);
    const b = clamp(Math.round((v.oy + ARCADE_H * v.s) * ratio), 0, H);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // très peu profond : le reflet ne montre ni fruit ni animal en double
    const deep = (n: number, size: number) => Math.min(n, size * 0.03);
    const soft = Math.max(1, Math.round(2.5 * ratio));
    paint(ctx, 'top', [l, t + 1, r - l, deep(t, b - t)], [l, 0, r - l, t + 1], soft);
    paint(ctx, 'bottom', [l, b - 1 - deep(H - b, b - t), r - l, deep(H - b, b - t)], [l, b - 1, r - l, H - b + 1], soft);
    paint(ctx, 'left', [l + 1, 0, deep(l, r - l), H], [0, 0, l + 1, H], soft);
    paint(ctx, 'right', [r - 1 - deep(W - r, r - l), 0, deep(W - r, r - l), H], [r - 1, 0, W - r + 1, H], soft);
  };
}
