/* ============ LA BIBLIOTHÈQUE DE LA FAMILLE (dictées et poésies) — module pur ============
   Demande des familles : faire plusieurs dictées et en garder, avoir des dictées déjà prêtes ; pareil pour les poésies.
   Décision du parent : UNE bibliothèque commune à la famille (sur l'appareil) ; pour chaque enfant, on choisit ce qu'il
   travaille. Aucun accès au DOM ni au stockage (testé sous Node : tests/library.test.mjs) ; l'espace parents
   (js/ui/library-parents.js, dictee-parents.js, poems-parents.js) appelle ces fonctions dans store.mutate / mutateProfile.

   data.library (facultatif, absent = vide) = {
     dictees: [{ id: 'ld…', title, words: [{ w, s? }], d }],          (la plus récente en tête)
     poems:   [{ id: 'lp…', title, author?, text, created }]          (la plus récente en tête)
   } — au plus LIB_MAX de chaque. Frontière de confiance : normLibrary passe par normalizeData (js/core/migrate.js), donc
   par le chargement et l'import de sauvegardes. Les contenus fournis par Caramel (js/content/library-fr.js, ids « bd-… » /
   « bp-… ») ne sont jamais stockés ici : ils s'attribuent comme un élément de la famille, et « Copier pour modifier »
   en fait une copie familiale.

   Attribuer = COPIER dans le profil, avec src = id de l'élément :
   - profile.dictee = { words, d, src } (une seule liste par enfant : la nouvelle remplace l'ancienne) ;
   - profile.poems : une copie (même src : jamais deux fois), progression propre à l'enfant.
   Supprimer un élément de la bibliothèque ne touche pas aux copies des enfants. */

import { normDictee, MAX_WORDS } from './dictee.js';
import { dayStr } from './util.js';
import { normPoem, normPoems, newPoemId, poemsOf, poemLayout, cleanPoemText, cleanLabel, firstVerse, POEMS_MAX, TITLE_MAX, AUTHOR_MAX } from '../content/poems.js';

export const LIB_MAX = 60;
const ID_RE = { d: /^ld[a-z0-9]{1,16}$/, p: /^lp[a-z0-9]{1,16}$/ };
const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const isDay = v => typeof v === 'string' && DAY_RE.test(v);
const today0 = () => dayStr();

/* « Dictée du 13 décembre » : titre par défaut */
export function defaultTitle(d) {
  const m = isDay(d) ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(d) : null;
  if (!m) return 'Dictée';
  const n = Number(m[3]);
  return 'Dictée du ' + (n === 1 ? '1er' : n) + ' ' + (MONTHS[Number(m[2]) - 1] || '');
}

/* ---------- identifiants ---------- */
function hash36(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
export function newLibId(kind, list = [], now = Date.now(), rnd = Math.random) {
  const pre = kind === 'p' ? 'lp' : 'ld';
  const used = new Set((Array.isArray(list) ? list : []).map(x => x && x.id));
  let id;
  do { id = pre + Math.floor(now).toString(36).slice(-8) + Math.floor(rnd() * 1296).toString(36).padStart(2, '0'); now++; }
  while (used.has(id));
  return id;
}
/* id valide et unique, sinon recalculé (hachage du contenu, puis suffixe) */
function uniqueId(kind, v, seed, ids) {
  let id = typeof v === 'string' && ID_RE[kind].test(v) ? v : (kind === 'p' ? 'lp' : 'ld') + hash36(seed).slice(0, 12);
  for (let k = 2; ids.has(id); k++) id = id.slice(0, 15) + k.toString(36);
  ids.add(id);
  return id;
}

/* ---------- normalisation ---------- */
export function normLibDictee(v, ids = new Set()) {
  if (!isObj(v)) return null;
  const nd = normDictee({ words: v.words, d: v.d }, isDay(v.d) ? v.d : today0());
  if (!nd) return null;
  return {
    id: uniqueId('d', v.id, JSON.stringify(nd.words), ids),
    title: cleanLabel(v.title, TITLE_MAX) || defaultTitle(nd.d),
    words: nd.words,
    d: nd.d
  };
}
export function normLibPoem(v, ids = new Set()) {
  if (!isObj(v) || typeof v.text !== 'string') return null;
  const text = cleanPoemText(v.text);
  if (!poemLayout(text).n) return null;
  const out = {
    id: uniqueId('p', v.id, text, ids),
    title: cleanLabel(v.title, TITLE_MAX) || firstVerse(text) || 'Ma poésie',
    text,
    created: isDay(v.created) ? v.created : ''
  };
  const au = cleanLabel(v.author, AUTHOR_MAX);
  if (au) out.author = au;
  return out;
}
/* → { dictees, poems } toujours valide : au plus LIB_MAX de chaque, ids uniques, éléments illisibles ignorés */
export function normLibrary(v) {
  const src = isObj(v) ? v : {};
  const out = { dictees: [], poems: [] };
  const idsD = new Set(), idsP = new Set();
  for (const x of Array.isArray(src.dictees) ? src.dictees : []) {
    if (out.dictees.length >= LIB_MAX) break;
    const e = normLibDictee(x, idsD);
    if (e) out.dictees.push(e);
  }
  for (const x of Array.isArray(src.poems) ? src.poems : []) {
    if (out.poems.length >= LIB_MAX) break;
    const e = normLibPoem(x, idsP);
    if (e) out.poems.push(e);
  }
  return out;
}
/* la bibliothèque des données, créée (et normalisée) si besoin — à appeler dans store.mutate */
export function ensureLibrary(data) {
  if (!isObj(data)) return { dictees: [], poems: [] };
  if (!isObj(data.library) || !Array.isArray(data.library.dictees) || !Array.isArray(data.library.poems)) data.library = normLibrary(data.library);
  return data.library;
}
/* lecture seule (jamais d'écriture) */
export const libraryOf = data => normLibrary(isObj(data) ? data.library : null);

/* ---------- ajouter, modifier, supprimer ---------- */
const KEY = { d: 'dictees', p: 'poems' };
export const findItem = (lib, kind, id) => (isObj(lib) && Array.isArray(lib[KEY[kind]]) ? lib[KEY[kind]].find(x => x && x.id === id) : null) || null;
/* → { ok, item } | { ok: false, reason: 'full' | 'invalid' } ; la plus récente en tête */
export function addDictee(lib, { title, words, d } = {}, now = Date.now()) {
  if (lib.dictees.length >= LIB_MAX) return { ok: false, reason: 'full' };
  const item = normLibDictee({ id: newLibId('d', lib.dictees, now), title, words, d: isDay(d) ? d : today0() });
  if (!item) return { ok: false, reason: 'invalid' };
  lib.dictees.unshift(item);
  return { ok: true, item };
}
export function addPoem(lib, { title, author, text, created } = {}, now = Date.now()) {
  if (lib.poems.length >= LIB_MAX) return { ok: false, reason: 'full' };
  const item = normLibPoem({ id: newLibId('p', lib.poems, now), title, author, text, created: isDay(created) ? created : today0() });
  if (!item) return { ok: false, reason: 'invalid' };
  lib.poems.unshift(item);
  return { ok: true, item };
}
/* remplace le contenu d'un élément (même id, même place) → { ok, item } | { ok: false, reason } */
export function updateDictee(lib, id, { title, words, d } = {}) {
  const i = lib.dictees.findIndex(x => x.id === id);
  if (i < 0) return { ok: false, reason: 'missing' };
  const item = normLibDictee({ id, title, words, d: isDay(d) ? d : today0() });
  if (!item) return { ok: false, reason: 'invalid' };
  lib.dictees[i] = item;
  return { ok: true, item };
}
export function updatePoem(lib, id, { title, author, text } = {}) {
  const i = lib.poems.findIndex(x => x.id === id);
  if (i < 0) return { ok: false, reason: 'missing' };
  const item = normLibPoem({ id, title, author, text, created: lib.poems[i].created });
  if (!item) return { ok: false, reason: 'invalid' };
  lib.poems[i] = item;
  return { ok: true, item };
}
/* kind : 'd' (dictées) | 'p' (poésies) → vrai si supprimé. Les copies des enfants ne bougent pas. */
export function removeItem(lib, kind, id) {
  const list = lib[KEY[kind]];
  const i = Array.isArray(list) ? list.findIndex(x => x.id === id) : -1;
  if (i < 0) return false;
  list.splice(i, 1);
  return true;
}
/* « Copier pour modifier » un élément fourni par Caramel (ou de la famille) → copie familiale */
export const copyDictee = (lib, item, now) => addDictee(lib, { title: item.title, words: item.words, d: today0() }, now);
export const copyPoem = (lib, item, now) => addPoem(lib, { title: item.title, author: item.author, text: item.text, created: today0() }, now);

/* ---------- attribuer à un enfant (à appeler dans store.mutateProfile) ---------- */
/* la liste de la semaine devient celle de l'élément (champs inconnus du haut perdus : c'est une autre liste) → vrai si écrite */
export function assignDictee(profile, item, today = today0()) {
  if (!isObj(profile) || !isObj(item)) return false;
  const d = normDictee({ words: item.words, d: today }, today);
  if (!d) return false;
  d.src = String(item.id);
  profile.dictee = d;
  return true;
}
/* ajoute une COPIE (progression à zéro) en tête → { ok } | { ok: false, reason: 'dup' | 'full' | 'invalid' } ;
   déjà là (même src) : rien ne change, la progression est gardée */
export function assignPoem(profile, item, today = today0(), now = Date.now()) {
  if (!isObj(profile) || !isObj(item)) return { ok: false, reason: 'invalid' };
  const list = poemsOf(profile);
  if (list.some(p => p.src === item.id)) return { ok: false, reason: 'dup' };
  if (list.length >= POEMS_MAX) return { ok: false, reason: 'full' };
  const copy = normPoem({ id: newPoemId(list, now), title: item.title, author: item.author, text: item.text,
    created: today, stage: 1, best: 0, runs: 0, src: String(item.id) });
  if (!copy) return { ok: false, reason: 'invalid' };
  profile.poems = normPoems([copy, ...list]);
  return { ok: true };
}
/* retire la poésie du profil (la bibliothèque n'est pas touchée) → vrai si retirée */
export function unassignPoem(profile, poemId) {
  const list = poemsOf(profile);
  if (!list.some(p => p.id === poemId)) return false;
  profile.poems = list.filter(p => p.id !== poemId);
  if (!profile.poems.length) delete profile.poems;
  return true;
}
/* la poésie de la famille a été modifiée : met à jour les copies de TOUS les enfants (titre, auteur, texte), progression
   gardée ; si le texte change, l'étape revient à 1 (et les mots à revérifier) → nombre de copies touchées */
export function syncPoemCopies(data, item) {
  let n = 0;
  if (!isObj(data) || !isObj(data.profiles) || !isObj(item)) return 0;
  for (const prof of Object.values(data.profiles)) {
    for (const p of poemsOf(prof)) {
      if (p.src !== item.id) continue;
      p.title = item.title;
      if (item.author) p.author = item.author; else delete p.author;
      if (p.text !== item.text) {
        p.text = item.text;
        p.stage = 1; p.best = 0;
        delete p.done; delete p.lex; delete p.oov;
      }
      n++;
    }
  }
  return n;
}

/* ---------- reprise de l'existant ----------
   La liste de la semaine et les poésies d'un profil qui n'ont pas de src (saisies avant la bibliothèque, ou modifiées à
   la main) entrent une fois dans la bibliothèque (dédoublonnées par contenu) et reçoivent leur src.
   À appeler dans store.mutate ; → nombre de profils ou éléments touchés (0 : rien n'a bougé) */
const dKey = words => words.map(e => e.w.toLocaleLowerCase('fr') + '|' + (e.s || '')).join('\n');
export function adoptExisting(data) {
  if (!isObj(data) || !isObj(data.profiles)) return 0;
  let lib = null, n = 0;
  const L = () => lib || (lib = ensureLibrary(data));
  for (const prof of Object.values(data.profiles)) {
    if (!isObj(prof)) continue;
    const dic = isObj(prof.dictee) ? normDictee(prof.dictee) : null;
    if (dic && typeof prof.dictee.src !== 'string') {
      const k = dKey(dic.words);
      let it = L().dictees.find(x => dKey(x.words) === k);
      if (!it) { const r = addDictee(L(), { title: '', words: dic.words, d: dic.d }); it = r.ok ? r.item : null; }
      if (it) { prof.dictee.src = it.id; n++; }
    }
    for (const p of poemsOf(prof)) {
      if (typeof p.src === 'string' || !p.text) continue;
      let it = L().poems.find(x => x.text === p.text);
      if (!it) { const r = addPoem(L(), { title: p.title, author: p.author, text: p.text, created: p.created }); it = r.ok ? r.item : null; }
      if (it) { p.src = it.id; n++; }
    }
  }
  return n;
}
/* y a-t-il quelque chose à reprendre ? (lecture seule : évite un commit inutile) */
export function needsAdopt(data) {
  if (!isObj(data) || !isObj(data.profiles)) return false;
  for (const prof of Object.values(data.profiles)) {
    if (!isObj(prof)) continue;
    if (isObj(prof.dictee) && Array.isArray(prof.dictee.words) && prof.dictee.words.length && typeof prof.dictee.src !== 'string') return true;
    if (poemsOf(prof).some(p => typeof p.src !== 'string' && p.text)) return true;
  }
  return false;
}

/* ---------- contenus fournis par Caramel (js/content/library-fr.js, passés en paramètre : module pur) ---------- */
export const CLASS_ORDER = ['CP', 'CE1', 'CE2', 'CM1', 'CM2'];
/* éléments d'une classe (ou de toutes : classe vide), dans l'ordre CP → CM2 puis celui du fichier */
export function builtinFor(list, classe) {
  const arr = Array.isArray(list) ? list.filter(x => isObj(x) && typeof x.id === 'string') : [];
  const rank = x => { const i = CLASS_ORDER.indexOf(x.classe); return i < 0 ? 99 : i; };
  return arr.filter(x => !classe || x.classe === classe).map((x, i) => [x, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(a => a[0]);
}
/* nombre de mots à afficher pour une dictée (« 8 mots ») */
export const wordCount = item => (isObj(item) && Array.isArray(item.words) ? Math.min(item.words.length, MAX_WORDS) : 0);
