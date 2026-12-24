/* ============ PROFILS : création, normalisation, templating, classe (contrat §5.1) ============
   Module pur (aucun accès au DOM ni au stockage) : importable dans Node.
   normalizeProfile garantit les invariants du schéma caramel-v3 (contrat §2) : nombres finis et bornés,
   ids de monture / d'accessoires valides, un seul objet porté par emplacement, tableaux plafonnés.
   Les clés inconnues sont conservées (compatibilité ascendante : champs ajoutés par une version future). */

import { clamp, dayStr, capFirst, deepClone } from './util.js';
import { CLASSES, radarTemplate } from './axes.js';
import { currentValues } from './radar-model.js';
import { badgeOf } from './economy.js';
import { thetaFromMclm } from './levels.js';
import { MOUNTS, SHOP, PET } from '../content/companion-data.js';
import { normalizeTheme, DEFAULT_THEME } from './themes.js';
import { normDailyMin, DAILY_DEFAULT } from './playtime.js';
import { normDictee } from './dictee.js';
import { normPoems } from '../content/poems.js';
import { PLOT_IDS, BUILD_IDS, FIXED_IDS, MAX_LEVEL } from '../content/village-data.js';

export const DEFAULT_HERO = 'Léa';            /* héros par défaut de la v11 (defaultSave) */
export const DEFAULT_MOUNT_NAME = 'Caramel';
export const SESSION_MINUTES = Object.freeze([10, 15, 20]);
/* theme : thème visuel du profil (js/core/themes.js) ; id inconnu → 'caramel'.
   readAloud : lecture des consignes à voix haute (js/ui/voice.js) : 'on' = oui (défaut, pour TOUS les enfants depuis la
   2.2.2), 'off' = non (choisi par un parent, toujours gardé) ; l'ancien 'auto' (CP-CE1, jusqu'à la 2.2.1), un réglage
   absent ou inconnu → 'on' ; anciens booléens acceptés (true → 'on', false → 'off') */
export const READ_ALOUD_MODES = Object.freeze(['on', 'off']);
/* dailyMin (v2.4) : minutes de jeu par jour (js/core/playtime.js ; 0 = sans limite), 60 par défaut, réglables par un parent.
   rythme (v2.5, js/content/calendar.js) : 'ecole' = au rythme de la classe (défaut, pour TOUS les profils, existants
   compris : décision du parent du 07/10/2026) | 'avance' = un peu en avance | 'libre' = selon ses réussites (comme avant) */
export const RYTHMES = Object.freeze(['ecole', 'avance', 'libre']);
export const DEFAULT_SETTINGS = Object.freeze({ sessionMin: 15, timers: false, sound: true, motion: 'full', theme: DEFAULT_THEME, readAloud: 'on', dailyMin: DAILY_DEFAULT, rythme: 'ecole' });
/* plafonds des tableaux (contrat §2) ; freezes = gels de série cumulables au plus */
export const CAPS = Object.freeze({ history: 500, mclm: 300, snapshots: 104, freezes: 3 });
const NAME_MAX = 14;

/* ---------- petits utilitaires de normalisation ---------- */
const has = (o, k) => o !== null && o !== undefined && Object.prototype.hasOwnProperty.call(o, k);
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const WEEK_RE = /^\d{4}-W\d{2}$/;
const AXIS_RE = /^[a-z]{2}\.[a-z_]+$/;
const SHOP_BY_ID = new Map(SHOP.map(it => [it.id, it]));
const isDay = v => typeof v === 'string' && DAY_RE.test(v);
/* nombre fini (nombre ou chaîne numérique, comme la coercition implicite de la v11), sinon def */
function num(v, def) {
  const n = typeof v === 'number' ? v : (typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN);
  return Number.isFinite(n) ? n : def;
}
const int = (v, def) => Math.trunc(num(v, def));
const uniq = arr => [...new Set(arr)];

/* date du jour normalisée 'AAAA-MM-JJ' (chaîne, Date ou horodatage ; invalide → aujourd'hui) */
export function toDay(v) {
  try {
    const s = v === undefined || v === null ? dayStr() : dayStr(typeof v === 'number' ? new Date(v) : v);
    return isDay(s) ? s : dayStr();
  } catch (_) { return dayStr(); }
}

/* recopie (en profondeur) les clés inconnues de src après les clés connues de out */
function withExtras(out, src) {
  if (!isObj(src)) return out;
  for (const k of Object.keys(src)) {
    if (has(out, k) || BAD_KEYS.has(k) || src[k] === undefined) continue;
    try { out[k] = deepClone(src[k]); } catch (_) { /* valeur non clonable : ignorée */ }
  }
  return out;
}

/* ---------- prénom / nom du compagnon ---------- */
/* v11 : retire { } (jetons de template), trim, ≤ 14 caractères ; vide → fallback.
   En plus : caractères de contrôle retirés, pas d'emoji coupé en deux par la troncature. */
export function sanitizeName(v, fallback) {
  let s = String(v || '').replace(/[{}]/g, '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, NAME_MAX);
  if (/[\ud800-\udbff]$/.test(s)) s = s.slice(0, -1);
  s = s.trim();
  return s || fallback;
}

/* ---------- profil complet par défaut ---------- */
export function defaultProfile({ id = '', name, g = 'f', classe = null, today } = {}) {
  const d = toDay(today);
  const cl = normClasse(classe);
  return {
    id: typeof id === 'string' ? id : String(id ?? ''),
    name: sanitizeName(name, DEFAULT_HERO),
    g: normG(g),
    classe: cl,
    classeSince: cl ? d : '',
    created: d,
    companion: {
      type: 'pony', name: DEFAULT_MOUNT_NAME, owned: ['pony'],
      equip: { owned: [], worn: [] },
      /* last = 0 : pas encore de référence de décroissance (comme `pet.last || now` en v11) */
      pet: { faim: PET.START, forme: PET.START, joie: PET.START, last: 0, brushLast: 0, walkDay: '' },
      stage: 1,
      minutes: 0
    },
    wallet: { apples: 0, stars: {} },
    streak: { count: 0, last: '', freezes: 1, freezeWeek: '' },
    skills: {},
    evals: [],
    snapshots: [],
    leitner: {},
    history: [],
    mclm: [],
    today: null,
    legacy: null,
    settings: { ...DEFAULT_SETTINGS },
    stats: { minutes: 0, sessions: 0, items: 0 },
    medals: {}
  };
}

function normClasse(v) {
  const up = typeof v === 'string' ? v.trim().toUpperCase() : '';
  return CLASSES.includes(up) ? up : null;
}
const normG = g => (typeof g === 'string' && g.trim().toLowerCase() === 'm' ? 'm' : 'f');

/* ---------- normalisation (idempotente : normaliser deux fois ne change plus rien) ---------- */
export function normalizeProfile(p, today) {
  const d = toDay(today);
  const src = isObj(p) ? p : {};
  const classe = normClasse(src.classe);
  const out = {
    id: typeof src.id === 'string' ? src.id : '',
    name: sanitizeName(src.name, DEFAULT_HERO),
    g: normG(src.g),
    classe,
    classeSince: classe && isDay(src.classeSince) ? src.classeSince : '',
    created: isDay(src.created) ? src.created : d,
    companion: normCompanion(src.companion),
    wallet: normWallet(src.wallet),
    streak: normStreak(src.streak),
    skills: normSkills(src.skills),
    evals: normEvals(src.evals),
    snapshots: normSnapshots(src.snapshots),
    leitner: normLeitner(src.leitner, d),
    history: normHistory(src.history),
    mclm: normMclm(src.mclm),
    today: normPlan(src.today),
    legacy: normLegacy(src.legacy),
    settings: normSettings(src.settings),
    stats: normStats(src.stats)
  };
  if (has(src, 'trophies')) out.trophies = normTrophies(src.trophies);   /* facultatif (v2.1, « En famille ») */
  if (has(src, 'seen')) out.seen = normSeen(src.seen);                   /* facultatif (v2.2.1, « déjà vu ») */
  if (has(src, 'playBonus')) out.playBonus = normPlayBonus(src.playBonus); /* facultatif (v2.4) : minutes accordées en plus aujourd'hui */
  if (has(src, 'miniPlay')) out.miniPlay = normMiniPlay(src.miniPlay);   /* facultatif (v2.9.4) : temps passé dans les mini-jeux aujourd'hui */
  if (has(src, 'cal')) out.cal = normCal(src.cal);                       /* facultatif (v2.5) : reports « Pas encore appris », réglages du parent */
  if (has(src, 'village')) out.village = normVillage(src.village);       /* facultatif (v2.8) : terrains, bâtiments et niveaux du village (js/content/village-data.js) */
  if (has(src, 'poems')) out.poems = normPoems(src.poems);               /* facultatif (v2.6) : « Mes poésies », tapées par un adulte (js/content/poems.js) */
  /* médailles gagnées (v2.1) : jamais retirées ; un profil d'avant la 2.1 (champ absent) garde celles que la v2.0
     lui montrait (legacyMedals), même si la nouvelle règle ne les donnerait plus (CDC §1 : aucune perte) */
  out.medals = has(src, 'medals') ? normMedals(src.medals) : legacyMedals(out);
  /* dictée de la semaine (v2.6, facultatif, js/core/dictee.js) : 1 à 20 mots tapés par un adulte ; vide ou illisible → absent */
  if (has(src, 'dictee')) out.dictee = normDictee(src.dictee, d);
  const res = withExtras(out, src);
  if (has(res, 'dictee') && !res.dictee) delete res.dictee;
  return res;
}

/* ---------- temps de jeu et soins du jour (v2.4) ----------
   playBonus = { d, min } : minutes de jeu accordées en plus par un parent pour le jour d (js/core/playtime.js).
   companion.pet.care = { d, brush, walk } : brossages et promenades du jour d (le 1er de chaque est gratuit). */
function normPlayBonus(v) {
  const b = isObj(v) ? v : {};
  return { d: isDay(b.d) ? b.d : '', min: clamp(int(b.min, 0), 0, 600) };
}
function normMiniPlay(v) {
  const m = isObj(v) ? v : {};
  return { d: isDay(m.d) ? m.d : '', ms: clamp(num(m.ms, 0), 0, 86400000) };
}
function normCare(v) {
  const c = isObj(v) ? v : {};
  return { d: isDay(c.d) ? c.d : '', brush: clamp(int(c.brush, 0), 0, 99), walk: clamp(int(c.walk, 0), 0, 99) };
}

/* ---------- village (v2.8) ----------
   village = { plots: { <terrain t1…t6>: <bâtiment à construire> }, lvl: { <bâtiment>: 1-3 }, day: { d, sleep, play, feed } }
   Seuls les ids connus passent (un terrain inconnu, un bâtiment fixe sur un terrain ou le même bâtiment sur deux terrains
   sont écartés ; les clés dangereuses, jamais copiées) ; lvl : bâtiments fixes et bâtiments construits seulement, bornés à
   1-3 ; day = soins du jour de la cabane, de l'aire de jeux et de la cantine (usages gratuits). Absent ou illisible →
   village vide, sans erreur. */
export function normVillage(v) {
  const src = isObj(v) ? v : {};
  const plots = {};
  const placed = new Set();
  const sp = isObj(src.plots) ? src.plots : {};
  for (const t of PLOT_IDS) {
    const b = has(sp, t) ? sp[t] : null;
    if (typeof b === 'string' && BUILD_IDS.includes(b) && !placed.has(b)) { plots[t] = b; placed.add(b); }
  }
  const lvl = {};
  const sl = isObj(src.lvl) ? src.lvl : {};
  for (const id of [...FIXED_IDS, ...BUILD_IDS]) {
    if (!has(sl, id) || (!FIXED_IDS.includes(id) && !placed.has(id))) continue;
    lvl[id] = clamp(int(sl[id], 1), 1, MAX_LEVEL);
  }
  const d = isObj(src.day) ? src.day : {};
  const n = k => clamp(int(d[k], 0), 0, 99);
  return { plots, lvl, day: { d: isDay(d.d) ? d.d : '', sleep: n('sleep'), play: n('play'), feed: n('feed') } };
}

/* ---------- calendrier des notions (v2.5, js/content/calendar.js) ----------
   cal = { later: { <famille>: { d, until, n, ex, ax } }, parent: { <famille>: { s: 'vu' | 'pasvu', d } } }
   Familles '<axe>:<nom>' (y compris celles déclarées par un générateur : pas de liste fermée ici), dates valides,
   n entier 1-9, ex ≤ 80 caractères, 30 entrées au plus par liste (les plus récentes). */
const CAL_FAM_RE = /^[a-z]{2}\.[a-z_]+:[A-Za-z0-9_.-]{1,40}$/;
const CAL_MAX = 30;
function newest(entries) {
  return entries.sort((a, b) => (a[1].d < b[1].d ? 1 : a[1].d > b[1].d ? -1 : 0)).slice(0, CAL_MAX);
}
function normCal(v) {
  const c = isObj(v) ? v : {};
  const later = [], parent = [];
  if (isObj(c.later)) {
    for (const [k, e] of Object.entries(c.later)) {
      if (!CAL_FAM_RE.test(k) || BAD_KEYS.has(k) || !isObj(e) || !isDay(e.d) || !isDay(e.until)) continue;
      const o = { d: e.d, until: e.until, n: clamp(int(e.n, 1), 1, 9) };
      if (typeof e.ex === 'string' && e.ex) o.ex = e.ex.replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, 80);
      if (typeof e.ax === 'string' && AXIS_RE.test(e.ax)) o.ax = e.ax;
      later.push([k, o]);
    }
  }
  if (isObj(c.parent)) {
    for (const [k, e] of Object.entries(c.parent)) {
      if (!CAL_FAM_RE.test(k) || BAD_KEYS.has(k) || !isObj(e) || (e.s !== 'vu' && e.s !== 'pasvu')) continue;
      parent.push([k, { s: e.s, d: isDay(e.d) ? e.d : '' }]);
    }
  }
  const { later: _l, parent: _p, ...rest } = c;
  return withExtras({ later: Object.fromEntries(newest(later)), parent: Object.fromEntries(newest(parent)) }, rest);
}

/* ---------- « déjà vu » (v2.2.1) ----------
   profile.seen = { tour: true, games: { <id de jeu>: true } } : la visite guidée de l'accueil et la phrase du compagnon à
   la 1re partie de chaque jeu ne viennent qu'UNE fois par enfant. Champ facultatif : absent = rien vu (les profils
   d'avant la 2.2.1 voient la visite une fois, l'accueil ayant changé en 2.2 ; la phrase d'un jeu déjà joué, elle,
   n'est pas montrée : game-shell.js, playedBefore). Clés : 'tour' | 'game:<id>' | 'ex:<notion>' (v2.17, seen.ex : l'exemple
   résolu de cette notion a été montré, core/manche.js).
   again (facultatif) = true : un parent a demandé « Revoir la visite guidée » ; les phrases des jeux reviennent alors
   aussi pour les jeux déjà joués. */
const SEEN_ID_RE = /^[a-z][a-z0-9_-]{0,23}$/, SEEN_EX_RE = /^[a-z]{2}\.[a-z_]+:[A-Za-z0-9_.-]{1,40}$/;
function normSeen(v) {
  const s = isObj(v) ? v : {};
  const games = {};
  if (isObj(s.games)) for (const [k, x] of Object.entries(s.games)) if (SEEN_ID_RE.test(k) && x === true) games[k] = true;
  const out = { tour: s.tour === true, games };
  if (has(s, 'again')) out.again = s.again === true;
  if (has(s, 'ex')) out.ex = Object.fromEntries(Object.entries(isObj(s.ex) ? s.ex : {}).filter(([k, x]) => SEEN_EX_RE.test(k) && x === true));
  return withExtras(out, s);
}
export function hasSeen(p, key) {
  const s = isObj(p) && isObj(p.seen) ? p.seen : null;
  if (!s) return false;
  const k = String(key || '');
  if (k === 'tour') return s.tour === true;
  const m = /^(game|ex):(.+)$/.exec(k), t = m && (m[1] === 'ex' ? s.ex : s.games);
  return isObj(t) && t[m[2]] === true;
}
/* à appeler dans store.mutateProfile ; on = false oublie (« Revoir la visite guidée ») */
export function markSeen(p, key, on = true) {
  if (!isObj(p)) return p;
  const s = p.seen = normSeen(p.seen);
  const k = String(key || '');
  if (k === 'tour') { s.tour = !!on; return p; }
  const m = /^(game|ex):(.+)$/.exec(k), ex = !!m && m[1] === 'ex';
  if (m && (ex ? SEEN_EX_RE : SEEN_ID_RE).test(m[2])) {
    const t = ex ? (s.ex = s.ex || {}) : s.games;
    if (on) t[m[2]] = true; else delete t[m[2]];
  }
  return p;
}

/* ---------- médailles (Mes progrès) ----------
   profile.medals = { 'ma.faits': 'or', … } : la meilleure médaille déjà montrée par axe, jamais retirée.
   Depuis la v2.1, une nouvelle médaille ne vient que d'une compétence réellement jouée (js/ui/progres.js,
   earnedMedals) ; legacyMedals rejoue la règle de la v2.0 (badgeOf sur la valeur actuelle de chaque axe du radar
   de la classe, fiche comprise) pour les profils qui l'ont connue, à leur première normalisation en 2.1. */
export const MEDAL_TIERS = Object.freeze(['bronze', 'argent', 'or']);
export function legacyMedals(p) {
  const out = {};
  if (!isObj(p)) return out;
  const classe = p.classe || 'CM2';
  for (const subject of ['fr', 'ma']) {
    let tpl = null, values = null;
    try { tpl = radarTemplate(classe, subject); values = currentValues(p, tpl); } catch (_) { continue; }
    for (const a of (tpl && tpl.axes) || []) {
      if (has(out, a.id)) continue;
      const tier = badgeOf(values[a.id]);
      if (tier) out[a.id] = tier;
    }
  }
  return out;
}
function normMedals(m) {
  const out = {};
  if (!isObj(m)) return out;
  for (const [id, tier] of Object.entries(m)) {
    if (typeof id === 'string' && id && !BAD_KEYS.has(id) && MEDAL_TIERS.includes(tier)) out[id] = tier;
  }
  return out;
}

const gauge = v => clamp(num(v, PET.START), PET.FLOOR, PET.MAX);

/* worn : un seul objet par emplacement — on garde le dernier porté (la v11 l'ajoute en fin de liste) */
function oneBySlot(ids) {
  const seen = new Set(), keep = [];
  for (let i = ids.length - 1; i >= 0; i--) {
    const it = SHOP_BY_ID.get(ids[i]);
    if (!it || seen.has(it.slot)) continue;
    seen.add(it.slot);
    keep.unshift(ids[i]);
  }
  return keep;
}

/* ---------- la tenue de chaque animal (v2.9) : fonctions pures, à appeler dans store.mutateProfile ----------
   equip.worn = la tenue de l'animal actif (companion.type), lue partout ; equip.looks = { espèce: [ids] } = celle des autres.
   equip.owned reste commun : un objet acheté une fois peut être porté par plusieurs animaux à la fois. */
export function wornOf(c, type) {
  const e = isObj(c) && isObj(c.equip) ? c.equip : {};
  if (type === c.type) return Array.isArray(e.worn) ? e.worn : [];
  return isObj(e.looks) && has(e.looks, type) && Array.isArray(e.looks[type]) ? e.looks[type] : [];
}
/* le nom de chaque animal (v2.18), rangé comme la tenue : companion.name = le nom de l'actif, lu partout ;
   companion.names = { espèce: nom } = celui des autres. Sans nom choisi, un animal porte celui de son espèce (« Chat »). */
export function petNameOf(c, type) {
  const own = !isObj(c) ? '' : type === c.type ? c.name : isObj(c.names) && has(c.names, type) ? c.names[type] : '';
  return String(own || '').trim() || (has(MOUNTS, type) ? MOUNTS[type].label : '');
}
function keepName(c, type, name) {
  const names = isObj(c.names) ? c.names : {};
  if (name && name !== MOUNTS[type].label) names[type] = name; else delete names[type];
  if (Object.keys(names).length) c.names = names; else delete c.names;
}
/* nomme un animal possédé (vide : il reprend le nom de son espèce) → son nom, null s'il n'est pas à l'enfant */
export function renamePet(c, type, value) {
  if (!isObj(c) || !has(MOUNTS, type) || !Array.isArray(c.owned) || !c.owned.includes(type)) return null;
  const name = sanitizeName(value, MOUNTS[type].label);
  if (type === c.type) c.name = name; else keepName(c, type, name);
  return name;
}
/* change l'animal actif : l'ancien range son nom et sa tenue, le nouveau reprend les siens (ou rien) */
export function switchActive(c, t) {
  if (!isObj(c) || !has(MOUNTS, t) || t === c.type) return false;
  const name = petNameOf(c, t);
  if (has(MOUNTS, c.type)) keepName(c, c.type, c.name);
  keepName(c, t, '');
  c.name = name;
  const e = c.equip = isObj(c.equip) ? c.equip : { owned: [], worn: [] };
  const looks = isObj(e.looks) ? e.looks : {};
  const worn = Array.isArray(e.worn) ? e.worn : [];
  if (has(MOUNTS, c.type)) { if (worn.length) looks[c.type] = worn; else delete looks[c.type]; }
  e.worn = has(looks, t) && Array.isArray(looks[t]) ? looks[t] : [];
  delete looks[t];
  if (Object.keys(looks).length) e.looks = looks; else delete e.looks;
  c.type = t;
  return true;
}
/* porte (ou retire, si déjà porté) un objet possédé sur un animal possédé ; un seul objet par emplacement.
   → { ok, on: l'objet est porté maintenant, replaced: id de l'objet remplacé | null } */
export function wearOn(c, type, id) {
  const it = SHOP_BY_ID.get(id);
  const e = isObj(c) && isObj(c.equip) ? c.equip : null;
  if (!it || !e || !has(MOUNTS, type) || !Array.isArray(c.owned) || !c.owned.includes(type) || !Array.isArray(e.owned) || !e.owned.includes(id)) return { ok: false, on: false, replaced: null };
  const cur = wornOf(c, type).slice();
  let replaced = null, next;
  if (cur.includes(id)) next = cur.filter(x => x !== id);
  else {
    replaced = cur.find(x => { const o = SHOP_BY_ID.get(x); return o && o.slot === it.slot; }) || null;
    next = cur.filter(x => { const o = SHOP_BY_ID.get(x); return o && o.slot !== it.slot; }).concat(id);
  }
  if (type === c.type) e.worn = next;
  else {
    const looks = isObj(e.looks) ? e.looks : {};
    if (next.length) looks[type] = next; else delete looks[type];
    if (Object.keys(looks).length) e.looks = looks; else delete e.looks;
  }
  return { ok: true, on: next.includes(id), replaced };
}

function normCompanion(c) {
  c = isObj(c) ? c : {};
  const type = has(MOUNTS, c.type) ? c.type : 'pony';
  const owned = uniq((Array.isArray(c.owned) ? c.owned : []).filter(t => typeof t === 'string' && has(MOUNTS, t)));
  if (!owned.includes('pony')) owned.unshift('pony');
  if (!owned.includes(type)) owned.push(type);
  const e = isObj(c.equip) ? c.equip : {};
  const eqOwned = uniq((Array.isArray(e.owned) ? e.owned : []).filter(id => SHOP_BY_ID.has(id)));
  const worn = oneBySlot((Array.isArray(e.worn) ? e.worn : []).filter(id => eqOwned.includes(id)));
  /* v2.9 : la tenue de chaque animal qui n'est PAS l'actif (celle de l'actif reste equip.worn) ; absente si personne n'est habillé */
  const looks = {};
  if (isObj(e.looks)) {
    for (const [t, ids] of Object.entries(e.looks)) {
      if (BAD_KEYS.has(t) || !has(MOUNTS, t) || t === type || !owned.includes(t) || !Array.isArray(ids)) continue;
      const l = oneBySlot(ids.filter(id => eqOwned.includes(id)));
      if (l.length) looks[t] = l;
    }
  }
  const equip = withExtras({ owned: eqOwned, worn, ...(Object.keys(looks).length ? { looks } : {}) }, e);
  if (!Object.keys(looks).length) delete equip.looks;
  /* v2.18 : le nom des animaux qui ne sont PAS l'actif ; absent si aucun n'en a reçu */
  const names = {};
  if (isObj(c.names)) {
    for (const [t, n] of Object.entries(c.names)) {
      if (BAD_KEYS.has(t) || !has(MOUNTS, t) || t === type || !owned.includes(t) || typeof n !== 'string') continue;
      const s = sanitizeName(n, '');
      if (s && s !== MOUNTS[t].label) names[t] = s;
    }
  }
  const named = Object.keys(names).length > 0;
  const pet = isObj(c.pet) ? c.pet : {};
  const out = withExtras({
    type,
    name: sanitizeName(c.name, DEFAULT_MOUNT_NAME),
    ...(named ? { names } : {}),
    owned,
    equip,
    pet: withExtras({
      faim: gauge(pet.faim), forme: gauge(pet.forme), joie: gauge(pet.joie),
      last: Math.max(0, num(pet.last, 0)),
      brushLast: Math.max(0, num(pet.brushLast, 0)),
      walkDay: isDay(pet.walkDay) ? pet.walkDay : '',
      /* v2.4 : soins du jour (brossage et promenade : le 1er gratuit, les suivants en pommes) — facultatif */
      ...(has(pet, 'care') ? { care: normCare(pet.care) } : {})
    }, pet),
    stage: clamp(int(c.stage, 1), 1, 3),
    minutes: Math.max(0, num(c.minutes, 0))
  }, c);
  if (!named) delete out.names;
  return out;
}

function normWallet(w) {
  w = isObj(w) ? w : {};
  const stars = {};
  if (isObj(w.stars)) {
    for (const [k, v] of Object.entries(w.stars)) {
      if (!k || BAD_KEYS.has(k)) continue;
      stars[k] = clamp(int(v, 0), 0, 3);        /* ids d'histoires conservés tels quels */
    }
  }
  return withExtras({ apples: Math.max(0, int(w.apples, 0)), stars }, w);
}

function normStreak(s) {
  s = isObj(s) ? s : {};
  return withExtras({
    count: Math.max(0, int(s.count, 0)),
    last: isDay(s.last) ? s.last : '',
    freezes: clamp(int(s.freezes, 1), 0, CAPS.freezes),
    freezeWeek: typeof s.freezeWeek === 'string' && WEEK_RE.test(s.freezeWeek) ? s.freezeWeek : ''
  }, s);
}

/* θ illisible → axe retiré (il redevient « non observé », valeur par défaut du moteur adaptatif) */
function normSkills(sk) {
  const out = {};
  if (!isObj(sk)) return out;
  for (const [k, v] of Object.entries(sk)) {
    if (!AXIS_RE.test(k) || !isObj(v)) continue;
    const t = num(v.t, NaN);
    if (!Number.isFinite(t)) continue;
    out[k] = withExtras({
      t: clamp(t, 0, 3),
      n: Math.max(0, int(v.n, 0)),
      last: isDay(v.last) ? v.last : '',
      trend: clamp(num(v.trend, 0), -3, 3),
      src: typeof v.src === 'string' && v.src ? v.src : 'defaut'
    }, v);
  }
  return out;
}

/* { axe: θ } : valeurs finies bornées 0-3 (allowNull : null = absence à l'évaluation) */
function thetaMap(m, allowNull) {
  const out = {};
  if (!isObj(m)) return out;
  for (const [k, v] of Object.entries(m)) {
    if (!AXIS_RE.test(k)) continue;
    if (v === null) { if (allowNull) out[k] = null; continue; }
    const n = num(v, NaN);
    if (Number.isFinite(n)) out[k] = clamp(n, 0, 3);
  }
  return out;
}

function normEvals(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.filter(isObj).map(e => withExtras({
    src: typeof e.src === 'string' && e.src ? e.src : 'reperes',
    date: typeof e.date === 'string' ? e.date : '',
    classe: normClasse(e.classe),
    fr: thetaMap(e.fr, true),
    ma: thetaMap(e.ma, true),
    added: isDay(e.added) ? e.added : '',
    precision: typeof e.precision === 'string' ? e.precision : ''
  }, e));
}

function normSnapshots(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.filter(x => isObj(x) && typeof x.w === 'string' && x.w)
    .slice(-CAPS.snapshots)
    .map(x => withExtras({ w: x.w, d: isDay(x.d) ? x.d : '', s: thetaMap(x.s, false) }, x));
}

/* échéance illisible → aujourd'hui (la clé redevient due) */
function normLeitner(obj, d) {
  const out = {};
  if (!isObj(obj)) return out;
  for (const [k, v] of Object.entries(obj)) {
    if (!k || BAD_KEYS.has(k) || !isObj(v)) continue;
    out[k] = withExtras({
      b: clamp(int(v.b, 1), 1, 5),
      due: isDay(v.due) ? v.due : d,
      seen: Math.max(0, int(v.seen, 0)),
      ok: Math.max(0, int(v.ok, 0)),
      last: isDay(v.last) ? v.last : ''
    }, v);
  }
  return out;
}

/* historique : on garde les 500 dernières manches ; th (θ après la manche) borné ou retiré */
function normHistory(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.filter(isObj).slice(-CAPS.history).map(e => {
    const o = deepClone(e);
    if (has(o, 'th')) {
      const th = num(o.th, NaN);
      if (Number.isFinite(th)) o.th = clamp(th, 0, 3); else delete o.th;
    }
    return o;
  });
}

/* MCLM : entrées sans valeur lisible retirées, 300 dernières conservées */
function normMclm(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.filter(e => isObj(e) && Number.isFinite(num(e.v, NaN)))
    .slice(-CAPS.mclm)
    .map(e => ({ ...deepClone(e), v: Math.max(0, num(e.v, 0)) }));
}

/* plan de la balade du jour (structure gérée par session.js) : conservé s'il est lisible */
function normPlan(t) {
  return isObj(t) && typeof t.d === 'string' && Array.isArray(t.blocks) ? deepClone(t) : null;
}

function normLegacy(l) {
  if (!isObj(l)) return null;
  const m = num(l.mclm, NaN);
  return withExtras({
    from: typeof l.from === 'string' ? l.from : '',
    mclm: Number.isFinite(m) && m > 0 ? m : null,
    stars: Math.max(0, int(l.stars, 0))
  }, l);
}

function normReadAloud(v) {
  return v === 'off' || v === false ? 'off' : DEFAULT_SETTINGS.readAloud;
}
function normSettings(s) {
  s = isObj(s) ? s : {};
  const m = num(s.sessionMin, NaN);
  return withExtras({
    sessionMin: SESSION_MINUTES.includes(m) ? m : DEFAULT_SETTINGS.sessionMin,
    timers: typeof s.timers === 'boolean' ? s.timers : DEFAULT_SETTINGS.timers,
    sound: typeof s.sound === 'boolean' ? s.sound : DEFAULT_SETTINGS.sound,
    motion: s.motion === 'soft' ? 'soft' : 'full',
    theme: normalizeTheme(s.theme),
    readAloud: normReadAloud(s.readAloud),
    dailyMin: normDailyMin(s.dailyMin),
    rythme: RYTHMES.includes(s.rythme) ? s.rythme : DEFAULT_SETTINGS.rythme
  }, s);
}

function normStats(s) {
  s = isObj(s) ? s : {};
  const out = {
    minutes: Math.max(0, num(s.minutes, 0)),
    sessions: Math.max(0, int(s.sessions, 0)),
    items: Math.max(0, int(s.items, 0))
  };
  /* compteur de la semaine (economy.bumpWeek) : facultatif ; semaine illisible → retiré (il repartira de zéro) */
  const { week, ...rest } = s;
  if (isObj(week) && typeof week.w === 'string' && WEEK_RE.test(week.w)) {
    out.week = withExtras({
      w: week.w,
      minutes: Math.max(0, num(week.minutes, 0)),
      apples: Math.max(0, int(week.apples, 0)),
      items: Math.max(0, int(week.items, 0))
    }, week);
  }
  return withExtras(out, rest);
}

/* trophées (economy.addTrophy) : { k, d, w, … } lisibles seulement ; on garde les plus récents */
const TROPHIES_CAP = 300;
function normTrophies(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.filter(t => isObj(t) && typeof t.k === 'string' && t.k && isDay(t.d))
    .slice(-TROPHIES_CAP)
    .map(t => {
      const o = deepClone(t);
      if (typeof o.w !== 'string' || !WEEK_RE.test(o.w)) delete o.w;
      return o;
    });
}

/* ---------- templating héros / monture (dictionnaire v11 EXACT) ----------
   Jetons : {P} héros · {N} compagnon · {leM}/{LeM}/{sonM}/{SonM}/{duM} · {ilM}/{IlM}
   {El}/{el}/{fiere} (genre du héros) · {contentM}{surprisM}{legerM}{rassureM}{fascineM} (genre de la monture)
   v2 : {ils}{Ils}{eux}{tousD}{assisD}{premiersD}{herosD} (duo héros + monture) · {pleinM}{toutM}{douxM} (monture) */
export function tplMap(profile) {
  const p = isObj(profile) ? profile : {};
  const c = isObj(p.companion) ? p.companion : {};
  const m = has(MOUNTS, c.type) ? MOUNTS[c.type] : MOUNTS.pony;
  const mf = m.g === 'f';                                  /* genre de la monture (licorne = féminin) */
  const hf = (p.g === undefined ? 'f' : p.g) === 'f';      /* genre du héros */
  /* v2.5 : élision devant une voyelle (« l’ours », « de l’ours », « son ours ») ; h : au cas par cas,
     muet pour « hippopotame » */
  const el = /^([aeiouyàâäéèêëîïôöûùü]|hippo)/i.test(m.noun), sp = el ? '' : ' ';
  const le = el ? 'l’' : mf ? 'la' : 'le', son = mf && !el ? 'sa' : 'son', du = el ? 'de l’' : mf ? 'de la' : 'du';
  const df = hf && mf;                                     /* duo entièrement féminin */
  return {
    P: typeof p.name === 'string' ? p.name : DEFAULT_HERO,
    N: typeof c.name === 'string' ? c.name : DEFAULT_MOUNT_NAME,
    El: hf ? 'Elle' : 'Il', el: hf ? 'elle' : 'il', fiere: hf ? 'fière' : 'fier',
    leM: le + sp + m.noun,  LeM: capFirst(le) + sp + m.noun,
    sonM: son + ' ' + m.noun, SonM: capFirst(son) + ' ' + m.noun,
    duM: du + sp + m.noun,
    IlM: mf ? 'Elle' : 'Il', ilM: mf ? 'elle' : 'il',
    contentM: mf ? 'contente' : 'content',
    surprisM: mf ? 'surprise' : 'surpris',
    legerM:   mf ? 'légère'   : 'léger',
    rassureM: mf ? 'rassurée' : 'rassuré',
    fascineM: mf ? 'fascinée' : 'fasciné',
    /* v2 : accords du DUO héros + monture (féminin seulement si les deux le sont : une fille et sa licorne)… */
    ils: df ? 'elles' : 'ils', Ils: df ? 'Elles' : 'Ils', eux: df ? 'elles' : 'eux',
    tousD: df ? 'toutes' : 'tous', assisD: df ? 'assises' : 'assis',
    premiersD: df ? 'premières' : 'premiers', herosD: df ? 'héroïnes' : 'héros',
    /* …et de la monture seule */
    pleinM: mf ? 'pleine' : 'plein', toutM: mf ? 'toute' : 'tout', douxM: mf ? 'douce' : 'doux'
  };
}
/* remplace {jeton} via tplMap ; jeton inconnu laissé tel quel */
export function fillTemplate(str, profile) {
  const map = tplMap(profile);
  return String(str ?? '').replace(/\{(\w+)\}/g, (all, k) => (has(map, k) ? map[k] : all));
}

/* ---------- classe ---------- */
/* fluence déjà observée ? (lecture en v2, évaluation importée…) ; l'estimation v11 seule ne compte pas */
function fluenceObserved(p) {
  if (Array.isArray(p.mclm) && p.mclm.length) return true;
  const sk = isObj(p.skills) ? p.skills['fr.fluence'] : null;
  if (!isObj(sk)) return false;
  const n = num(sk.n, 0);
  return sk.src === 'v11' ? n > 1 : n > 0;
}

/* choisit la classe (mutation en place, renvoie le profil).
   Si une estimation de fluence v11 attend la classe (legacy.mclm) et qu'aucune lecture n'a encore été
   observée → θ initial de fr.fluence (n = 1, src 'v11'). Recalculé si la classe est corrigée ensuite. */
export function setClasse(profile, classe, today) {
  const cl = normClasse(classe);
  if (!isObj(profile) || !cl) return profile;
  const d = toDay(today);
  const changed = profile.classe !== cl;
  profile.classe = cl;
  if (changed || !isDay(profile.classeSince)) profile.classeSince = d;
  if (changed) profile.today = null;          /* plan de balade calculé pour l'ancienne classe */
  if (changed && has(profile, 'cal')) delete profile.cal;   /* v2.5 : reports et réglages par notion valent pour une année */
  const mclm = isObj(profile.legacy) ? num(profile.legacy.mclm, NaN) : NaN;
  if (Number.isFinite(mclm) && mclm > 0 && !fluenceObserved(profile)) {
    if (!isObj(profile.skills)) profile.skills = {};
    profile.skills['fr.fluence'] = { t: thetaFromMclm(mclm, cl, d), n: 1, last: '', trend: 0, src: 'v11' };
  }
  return profile;
}

/* classe suivante ; CM2 (ou inconnue) → null */
export function nextClasse(classe) {
  const i = CLASSES.indexOf(classe);
  return i >= 0 && i < CLASSES.length - 1 ? CLASSES[i + 1] : null;
}

/* bouton « Je passe en … ! » : du 1er juillet au 30 septembre, si la classe a été choisie
   avant le 1er juillet de l'année en cours (sinon elle vient d'être choisie pour la rentrée) */
export function offerNextClasse(profile, today) {
  if (!isObj(profile)) return null;
  const next = nextClasse(profile.classe);
  if (!next) return null;
  const d = toDay(today);
  const month = Number(d.slice(5, 7));
  if (month < 7 || month > 9) return null;
  const since = isDay(profile.classeSince) ? profile.classeSince : '';
  return since < d.slice(0, 4) + '-07-01' ? next : null;
}

/* prochain id libre : 'p' + (plus grand numéro existant + 1) */
export function newProfileId(data) {
  const profiles = data && isObj(data.profiles) ? data.profiles : {};
  let max = 0;
  for (const k of Object.keys(profiles)) {
    const m = /^p(\d+)$/.exec(k);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return 'p' + (max + 1);
}
