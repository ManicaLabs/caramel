/* ============ ESPACE PARENTS : « 📝 La dictée de la semaine » (v2.6, décisions du parent du 07/10/2026) ============
   Par enfant : l'adulte TAPE la liste de mots de la semaine (souvent recopiée à la main par l'enfant dans son cahier) —
   un mot par ligne ou séparés par des virgules, 1 à 20 mots, phrase facultative après « : » —, la modifie, la vide ;
   « ▶ » fait entendre un mot comme il sera dicté (« mot… phrase… mot », lentement) ; la date de la liste ; les mots que
   l'enfant a marqués « À revoir » à sa dernière dictée. Le jeu : js/games/dictee.js ; la logique : js/core/dictee.js.
   Depuis la 2.7, la liste vient de la bibliothèque de la famille (js/core/library.js ; feuille js/ui/library-parents.js) :
   « Choisir une autre dictée », « Nouvelle dictée ».
   La carte se redessine elle-même (sans redessiner tout l'espace parents). Données : profile.dictee (normalisée par
   js/core/profiles.js, dans les sauvegardes du profil). Vouvoiement. Styles : css/ui/parents.css (bloc « La dictée de la
   semaine », .pa-dc*). */

import { h, clear, frTypo, dayStr, daysBetween, parseDay } from '../core/util.js';
import * as store from '../core/store.js';
import * as kit from './kit.js';
import * as audio from '../core/audio.js';
import * as voice from './voice.js';
import { fillTemplate } from '../core/profiles.js';
import { MAX_WORDS, parseList, listText, listOf, wordState, playRitual } from '../core/dictee.js';
import { LIB_MAX, ensureLibrary, libraryOf, findItem, addDictee, updateDictee, removeItem, copyDictee, assignDictee, defaultTitle } from '../core/library.js';
import { adopt, openLibrary, libRow, libBtn, libTag, builtins, builtinItem } from './library-parents.js';

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const plural = (n, one, many) => n + '\u00a0' + (n > 1 ? many : one);
const safe = fn => { try { return fn(); } catch (e) { console.error('dictée (parents)', e); return null; } };
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
/* « du mardi 7 octobre » (+ « , il y a 9 jours » au-delà d'une semaine : une nouvelle liste ?) */
function dateLabel(d, today = dayStr()) {
  if (!d) return '';
  const x = parseDay(d);
  const k = daysBetween(d, today);
  const base = (k === 0 ? 'd’aujourd’hui' : k === 1 ? 'd’hier' : 'du ' + DAYS[x.getDay()] + ' ' + (x.getDate() === 1 ? '1er' : x.getDate()) + '\u00a0' + MONTHS[x.getMonth()]);
  return k >= 7 ? base + ', il y a ' + plural(k, 'jour', 'jours') : base;
}

/* brouillon en cours, par profil (un redessin de l'espace parents ne le perd pas) :
   { text, title, target (id de la dictée de la famille modifiée, ou null : nouvelle), assign (la donner à l'enfant à
   l'enregistrement), back ('lib' : revenir à la bibliothèque après) } */
const drafts = new Map();
/* « ▶ » en cours : un seul mot à la fois */
let playing = null;

export const EXAMPLE = 'maison : Je rentre à la maison.\nun chat\nvert : Le pré est vert.\nla forêt, le loup, aujourd’hui';

/* la carte (redessinée sur place) */
export function dicteeCard(p) {
  const id = p.id;
  const card = h('div', { class: 'card pa-card pa-dc', id: 'pa-dictee' });
  adopt();                                /* la liste déjà tapée entre dans la bibliothèque de la famille (une fois) */
  const draw = (focus = null) => {
    const q = store.getProfile(id);
    if (!q || !card) return;
    clear(card);
    const N = safe(() => fillTemplate('{N}', q)) || 'Caramel';
    card.append(
      h('h3', { class: 'pa-h3', tabindex: '-1' }, h('span', { 'aria-hidden': 'true' }, '📝 '), 'La dictée de la semaine'),
      h('p', { class: 'pa-note' }, frTypo('Choisissez la dictée de ' + q.name + ', dans la bibliothèque de la famille (vos dictées et des dictées prêtes à l’emploi) ou tapez-en une nouvelle. ' + N + ' la dictera à ' + q.name
        + ' lentement, comme en classe (« le mot… une phrase… le mot »). ' + q.name + ' écrit sur une feuille, puis compare avec le mot juste et se corrige '
        + (q.g === 'm' ? 'seul' : 'seule') + '. Les mots à revoir reviennent en premier la fois suivante.')));
    const words = listOf(q);
    if (drafts.has(id)) card.appendChild(editor(q, draw));
    else card.appendChild(listView(q, words, draw));
    if (focus) {
      const el = card.querySelector(focus);
      if (el) { try { el.focus({ preventScroll: true }); } catch (_) {} }
    }
  };
  draw();
  return card;
}

/* ---------- la liste enregistrée ---------- */
function listView(q, words, draw) {
  const id = q.id;
  const today = dayStr();
  const d = isObj(q.dictee) ? q.dictee.d : '';
  const src = isObj(q.dictee) && typeof q.dictee.src === 'string' ? q.dictee.src : '';
  const from = src ? (findItem(libraryOf(store.getData()), 'd', src) || builtinItem('d', src)) : null;
  const choose = libBtn(words.length ? 'Choisir une autre dictée' : 'Choisir une dictée', 'dc-lib', () => { audio.tap(); openLib(id, draw); }, { white: false, emoji: '📚' });
  const create = libBtn('Nouvelle dictée', 'dc-new', () => {
    audio.tap();
    drafts.set(id, { text: '', title: '', target: null, assign: true, back: null });
    draw('.pa-dc-title');
  }, { emoji: '＋' });
  if (!words.length) {
    return h('div', { class: 'pa-dc-view' },
      h('p', { class: 'pa-help pa-dc-none' }, frTypo('Pas encore de dictée pour ' + q.name + '.')),
      h('div', { class: 'pa-actions' }, choose, create));
  }
  const review = words.filter(e => wordState(q, e.w, today) === 'revoir').length;
  const head = h('p', { class: 'pa-dc-head' },
    h('strong', null, frTypo(from ? '« ' + from.title + ' »' : 'Liste ' + dateLabel(d, today))),
    from ? ' · ' + frTypo('donnée ' + dateLabel(d, today)) : '',
    ' · ', plural(words.length, 'mot', 'mots'),
    review ? h('span', { class: 'pa-dc-rev-n' }, ' · ' + plural(review, 'mot', 'mots') + ' à revoir') : null);
  const list = h('ul', { class: 'pa-dc-list' }, words.map(e => {
    const st = wordState(q, e.w, today);
    const play = h('button', { type: 'button', class: 'pa-dc-play', 'aria-label': 'Écouter « ' + e.w + ' » comme dans la dictée' },
      h('span', { 'aria-hidden': 'true' }, '▶'));
    play.addEventListener('click', () => listenWord(e, play));
    return h('li', { class: 'pa-dc-item' + (st === 'revoir' ? ' is-rev' : '') },
      play,
      h('span', { class: 'pa-dc-txt' },
        h('span', { class: 'pa-dc-w', lang: 'fr' }, e.w),
        e.s ? h('span', { class: 'pa-dc-s' }, frTypo(e.s)) : null),
      st === 'revoir' ? h('span', { class: 'pa-dc-tag' }, 'à revoir') : null);
  }));
  const edit = libBtn('Modifier la liste', 'dc-edit', () => {
    audio.tap();
    const cur = store.getProfile(id);
    const fam = findItem(libraryOf(store.getData()), 'd', cur.dictee && cur.dictee.src);
    const bi = fam ? null : builtinItem('d', cur.dictee && cur.dictee.src);
    drafts.set(id, { text: listText(cur.dictee), title: fam ? fam.title : bi ? bi.title : '', target: fam ? fam.id : null, assign: true, back: null });
    draw('.pa-dc-text');
  }, { emoji: '✏️' });
  const empty = libBtn('Vider la liste', 'dc-clear', async () => {
    audio.tap();
    const ok = await kit.confirmSheet(frTypo('Vider la liste de ' + q.name + ' ? Les mots ne seront plus dictés (ce que ' + q.name + ' a déjà réussi reste dans ses progrès). La dictée reste dans la bibliothèque.'),
      { ok: 'Vider', cancel: 'Garder', icon: '🗑️' });
    if (!ok) return;
    stopListen();
    adopt();
    store.mutateProfile(x => { delete x.dictee; }, id);
    drafts.delete(id);
    saved('Liste vidée');
    draw('[data-fk="dc-lib"]');
  }, { emoji: '🗑️' });
  empty.classList.add('pa-dc-clear');
  const help = h('p', { class: 'pa-help' }, frTypo('« ▶ » : le mot tel qu’il sera dicté. '
    + (review ? '« À revoir » : ' + q.name + ' l’a marqué ainsi à la dernière dictée ; il sera dicté en premier. ' : '')
    + 'Dans la balade du jour, la dictée prend 6 à 10 mots ; dans « 🎲 Jeux », toute la liste.'));
  return h('div', { class: 'pa-dc-view' }, head, list, help, h('div', { class: 'pa-actions' }, choose, create, edit, empty));
}

/* ---------- la bibliothèque (feuille) : « Mes dictées », puis « Prêtes à l'emploi » ---------- */
function openLib(id, draw) {
  adopt();
  const q0 = store.getProfile(id);
  if (!q0) return;
  const N = q0.name;
  const fam = () => libraryOf(store.getData()).dictees;
  const edit = (it, ctx) => {                      /* une dictée de la famille s'ouvre dans l'éditeur, sans être donnée */
    drafts.set(id, { text: listText({ words: it.words }), title: it.title, target: it.id, assign: false, back: 'lib' });
    ctx.close().then(() => draw('.pa-dc-title'));
  };
  openLibrary({
    title: 'Bibliothèque de dictées',
    noun: 'dictées',
    classe: q0.classe,
    intro: 'Choisissez la dictée de ' + N + '. Elle remplace sa liste actuelle, qui reste dans « Mes dictées ».',
    emptyMine: 'Aucune dictée pour l’instant. « Nouvelle dictée » en crée une, ou choisissez-en une prête à l’emploi ci-dessous.',
    mine: fam,
    builtin: builtins.d,
    onClose: () => stopListen(),
    rowFor: (it, isB, ctx) => {
      const q = store.getProfile(id) || q0;
      const here = !!(q.dictee && q.dictee.src === it.id);
      const play = h('button', { type: 'button', class: 'pa-dc-play', 'aria-label': 'Écouter le premier mot de « ' + it.title + ' », comme dans la dictée' },
        h('span', { 'aria-hidden': 'true' }, '▶'));
      play.addEventListener('click', () => listenWord(it.words[0], play));
      const n = it.words.length;
      const pre = it.words.slice(0, 6).map(e => e.w).join(', ') + (n > 6 ? '…' : '');
      const give = here ? libTag('Dictée en cours chez ' + N)
        : libBtn('Donner à ' + N, 'give-' + it.id, () => {
          audio.tap();
          stopListen();
          const ok = store.mutateProfile(x => assignDictee(x, it, dayStr()), id);
          if (!ok) { ctx.say('Cette dictée n’a pas pu être donnée à ' + N + '.'); return; }
          drafts.delete(id);
          saved(frTypo('Dictée « ' + it.title + ' » donnée à ' + N + ' ✓'));
          ctx.close().then(() => draw('[data-fk="dc-lib"]'));
        }, { white: false, label: 'Donner à ' + N + ' : ' + it.title });
      const acts = [give];
      if (isB) {
        acts.push(libBtn('Copier pour modifier', 'copy-' + it.id, () => {
          audio.tap();
          const r = store.mutate(d => copyDictee(ensureLibrary(d), it));
          if (!r || !r.ok) { ctx.say(r && r.reason === 'full' ? 'La bibliothèque est pleine (' + LIB_MAX + ' dictées) : supprimez-en une.' : 'La copie n’a pas pu être faite.'); return; }
          edit(r.item, ctx);
        }, { label: 'Copier pour modifier : ' + it.title }));
      } else {
        acts.push(libBtn('Modifier', 'edit-' + it.id, () => { audio.tap(); edit(it, ctx); }, { label: 'Modifier : ' + it.title }));
        acts.push(libBtn('Supprimer', 'del-' + it.id, async () => {
          audio.tap();
          const ok = await kit.confirmSheet(frTypo('Supprimer « ' + it.title + ' » de la bibliothèque ? La liste que les enfants ont déjà reçue ne change pas.'),
            { ok: 'Supprimer', cancel: 'Garder', icon: '🗑️' });
          if (!ok) return;
          store.mutate(d => removeItem(ensureLibrary(d), 'd', it.id));
          ctx.say('Dictée « ' + it.title + ' » supprimée de la bibliothèque.');
          ctx.redraw();
        }, { label: 'Supprimer : ' + it.title }));
      }
      return libRow({
        lead: play, title: it.title,
        meta: plural(n, 'mot', 'mots') + (isB ? ' · ' + it.classe : ' · ' + dateLabel(it.d).split(',')[0]),
        pre, acts
      });
    }
  });
}

/* ---------- taper ou modifier une dictée ---------- */
function editor(q, draw) {
  const id = q.id;
  const dr = drafts.get(id);
  const back = () => { drafts.delete(id); draw('[data-fk="dc-lib"],[data-fk="dc-new"]'); if (dr.back === 'lib') openLib(id, draw); };
  const title = h('input', { class: 'input pa-dc-title', type: 'text', id: 'pa-dc-title-' + id, maxlength: '60', autocomplete: 'off', enterkeyhint: 'next',
    placeholder: defaultTitle(dayStr()), value: dr.title || '', 'data-fk': 'dc-title' });
  const field = h('textarea', { class: 'input pa-dc-text', id: 'pa-dc-text-' + id, rows: '7', spellcheck: 'true', autocapitalize: 'none',
    autocomplete: 'off', 'aria-describedby': 'pa-dc-help-' + id + ' pa-dc-count-' + id, placeholder: EXAMPLE, 'data-fk': 'dc-text' });
  field.value = dr.text;
  title.addEventListener('input', () => { dr.title = title.value; });
  const count = h('p', { class: 'pa-dc-count', id: 'pa-dc-count-' + id, role: 'status' });
  let fail = '';
  const paint = () => {
    const r = parseList(field.value);
    const bits = [];
    bits.push(r.words.length ? plural(r.words.length, 'mot', 'mots') + (r.words.some(e => e.s) ? ' (dont ' + plural(r.words.filter(e => e.s).length, 'phrase', 'phrases') + ')' : '') : 'Aucun mot pour l’instant');
    if (r.extra) bits.push(plural(r.extra, 'mot ignoré', 'mots ignorés') + ' : ' + MAX_WORDS + ' au plus');
    if (r.dup) bits.push(plural(r.dup, 'doublon retiré', 'doublons retirés'));
    if (fail) bits.push(fail);
    count.textContent = frTypo(bits.join(' · '));
    count.classList.toggle('is-warn', !!(r.extra || r.dup || fail));
    save.disabled = !r.words.length;
  };
  field.addEventListener('input', () => { dr.text = field.value; fail = ''; paint(); });
  const save = h('button', { type: 'button', class: 'btn small', 'data-fk': 'dc-save' }, dr.assign ? 'Enregistrer et donner à ' + q.name : 'Enregistrer dans la bibliothèque');
  save.addEventListener('click', () => {
    const r = parseList(field.value);
    if (!r.words.length) { try { field.focus(); } catch (_) {} return; }
    stopListen();
    const today = dayStr();
    const res = store.mutate(data => {
      const lib = ensureLibrary(data);
      const given = { title: title.value, words: r.words, d: today };
      const out = dr.target && findItem(lib, 'd', dr.target) ? updateDictee(lib, dr.target, given) : addDictee(lib, given);
      if (out.ok && dr.assign && data.profiles[id]) assignDictee(data.profiles[id], out.item, today);
      return out;
    });
    if (!res || !res.ok) {
      fail = res && res.reason === 'full' ? 'La bibliothèque est pleine (' + LIB_MAX + ' dictées) : supprimez-en une.' : 'La dictée n’a pas pu être enregistrée.';
      paint();
      return;
    }
    audio.tap();
    saved(frTypo(dr.assign ? 'Dictée enregistrée et donnée à ' + q.name + ' ✓ ' + plural(r.words.length, 'mot', 'mots') : 'Dictée enregistrée dans la bibliothèque ✓'));
    back();
  });
  const cancel = h('button', { type: 'button', class: 'btn small white', 'data-fk': 'dc-cancel' }, 'Annuler');
  cancel.addEventListener('click', () => { audio.tap(); back(); });
  const box = h('div', { class: 'pa-dc-form' },
    h('p', { class: 'pa-dc-mode' }, dr.target ? 'Modifier cette dictée' : 'Nouvelle dictée'),
    h('div', { class: 'field' },
      h('label', { class: 'pa-row-label', for: 'pa-dc-title-' + id }, 'Titre (facultatif)'), title),
    h('label', { class: 'pa-row-label', for: 'pa-dc-text-' + id }, 'Les mots de la dictée'),
    field,
    count,
    h('p', { class: 'pa-help', id: 'pa-dc-help-' + id }, frTypo('Un mot par ligne, ou plusieurs séparés par des virgules (' + MAX_WORDS
      + ' au plus). Écrivez-les exactement comme sur la liste (accents, majuscules). Phrase facultative après deux-points : « maison : Je rentre à la maison. » Elle aide à distinguer les mots qui se prononcent pareil (vert, verre, ver). '
      + (dr.target ? 'Les enfants qui ont déjà reçu cette dictée gardent leur liste telle quelle. ' : '') + 'La dictée est gardée dans la bibliothèque de la famille.')),
    h('div', { class: 'pa-actions' }, save, cancel));
  paint();
  return box;
}

/* ---------- « ▶ » : un mot comme dans la dictée (geste explicite : dit même si les sons de l'enfant sont coupés) ---------- */
function stopListen() {
  if (!playing) return;
  playing.stop = true;
  if (playing.btn) playing.btn.classList.remove('is-on');
  playing = null;
  voice.hush();
}
function listenWord(entry, btn) {
  const was = playing && playing.btn === btn;
  stopListen();
  if (was) return;
  const me = playing = { btn, stop: false };
  btn.classList.add('is-on');
  const alive = () => playing === me && !me.stop && btn.isConnected;
  let heard = false;
  playRitual(entry, {
    speak: (t, slow) => voice.speak(t, { force: true, slow }).then(r => { if (r) heard = true; return r; }),
    wait: ms => new Promise(r => setTimeout(r, ms)),
    alive
  }).then(() => {
    const cut = !alive();                 /* coupé : autre ▶, écran quitté */
    if (playing === me) { playing = null; btn.classList.remove('is-on'); }
    if (!heard && !cut) safe(() => kit.toast(frTypo('La voix n’a pas pu parler : voyez « ▶ Tester la voix » dans les réglages.'), 3200));
  });
}

function saved(msg) { safe(() => kit.toast(msg, 1600)); }
