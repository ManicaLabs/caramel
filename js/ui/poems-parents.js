/* ============ ESPACE PARENTS : « 📜 Mes poésies » (v2.6) ============
   Par enfant : l'adulte tape ou colle la poésie à apprendre (titre, auteur facultatif, texte en vers), la modifie, la
   supprime. Elle apparaît en tête de la course de lecture (js/games/course.js) : l'enfant la lit, puis l'apprend par cœur
   étape par étape (js/content/poems.js). Après chaque enregistrement, Caramel dit quels mots le micro ne connaît pas
   (lexique du modèle Vosk lu sur l'appareil : js/core/lexicon.js) et ce que ça change. Vouvoiement.
   Depuis la 2.7, les poésies viennent de la bibliothèque de la famille (js/core/library.js ; feuille js/ui/library-parents.js) :
   « Ajouter depuis la bibliothèque », « Nouvelle poésie ».
   La carte se redessine elle-même (sans redessiner tout l'espace parents). Données : profile.poems (normalisées par
   js/core/profiles.js, dans les sauvegardes du profil). Styles : css/ui/parents.css (bloc « Mes poésies », .pa-poem*). */

import { h, clear, frTypo, dayStr, daysBetween, parseDay } from '../core/util.js';
import * as store from '../core/store.js';
import * as kit from './kit.js';
import * as audio from '../core/audio.js';
import { loadLexicon, LEX_ID } from '../core/lexicon.js';
import {
  POEMS_MAX, TITLE_MAX, AUTHOR_MAX, TEXT_MAX, LINES_MAX, WORDS_MAX, STAGE_MAX, STAGES, stageOf, cleanPoemText, cleanLabel, firstVerse,
  poemLayout, normPoems, poemsOf, oovWords, progressOf
} from '../content/poems.js';
import { LIB_MAX, ensureLibrary, libraryOf, findItem, addPoem, updatePoem, removeItem, copyPoem, assignPoem, unassignPoem, syncPoemCopies } from '../core/library.js';
import { adopt, openLibrary, libRow, libBtn, libTag, builtins } from './library-parents.js';

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const de = name => (/^[aeiouyàâäéèêëîïôöùûüœh]/i.test(String(name || '')) ? 'd’' : 'de ') + name;
const plural = (n, one, many) => n + '\u00a0' + (n > 1 ? many : one);
function when(d, today = dayStr()) {
  if (!d) return '';
  const k = daysBetween(d, today);
  if (k === 0) return 'aujourd’hui';
  if (k === 1) return 'hier';
  const x = parseDay(d);
  return 'le ' + (x.getDate() === 1 ? '1er' : x.getDate()) + '\u00a0' + MONTHS[x.getMonth()];
}
const safe = fn => { try { return fn(); } catch (e) { console.error('poésies', e); return null; } };

/* vérification des mots en arrière-plan : une tentative ratée (modèle absent) n'est refaite qu'une minute plus tard */
let failedAt = 0;
const RETRY_MS = 60000;
/* mots hors lexique de chaque poésie du profil pas encore vérifiée (ou vérifiée avec un autre modèle) → true si écrit */
async function checkPoems(pid, onlyId = null) {
  const p = store.getProfile(pid);
  const todo = poemsOf(p).filter(x => (onlyId ? x.id === onlyId : x.lex !== LEX_ID));
  if (!todo.length) return { ok: true, changed: false };
  if (!onlyId && failedAt && Date.now() - failedAt < RETRY_MS) return { ok: false, changed: false };
  const lex = await loadLexicon();
  if (!lex) { failedAt = Date.now(); return { ok: false, changed: false }; }
  const has = w => lex.has(w);
  const found = new Map(todo.map(x => [x.id, oovWords(x.text, has)]));
  store.mutateProfile(q => {
    for (const x of poemsOf(q)) if (found.has(x.id)) { x.oov = found.get(x.id); x.lex = LEX_ID; }
  }, pid);
  return { ok: true, changed: true, found };
}

/* phrase pour l'adulte : ce que le micro ne connaît pas, et ce que ça change */
export function oovSentence(oov, name) {
  if (!Array.isArray(oov)) return frTypo('🎤 Les mots seront vérifiés quand le micro de Caramel sera installé sur cet appareil (il se télécharge à la première ouverture).');
  if (!oov.length) return frTypo('🎤 Le micro connaît tous les mots de cette poésie.');
  const digits = oov.some(w => /\d/.test(w));
  return frTypo('🎤 Le micro ne connaît pas ' + (oov.length > 1 ? 'ces ' + oov.length + ' mots' : 'ce mot') + ' : « ' + oov.join(' », « ')
    + ' ». Quand ' + name + (oov.length > 1 ? ' les dit' : ' le dit') + ', Caramel l’accepte sans pouvoir vraiment l’entendre (comme pour un prénom).'
    + (digits ? ' Écrivez plutôt les nombres en lettres (« trois » et non « 3 »).' : ' Si c’est une faute de frappe, corrigez-la.'));
}

/* ---------- la carte ---------- */
export function poemsCard(p) {
  const pid = p && p.id;
  const card = h('div', { class: 'card pa-card pa-poems', id: 'pa-poesies' });
  let msg = null;                                     /* { text, kind } : résultat du dernier enregistrement */
  let lib = null;                                     /* la feuille « bibliothèque » ouverte, s'il y en a une */
  adopt();                                            /* les poésies déjà tapées entrent dans la bibliothèque de la famille (une fois) */
  const focusFk = fk => { const el = card.querySelector('[data-fk="' + fk + '"]'); if (el) safe(() => el.focus({ preventScroll: true })); };
  function render() {
    const q = store.getProfile(pid);
    clear(card);
    if (!q) return;
    const list = poemsOf(q);
    card.append(
      h('h3', { class: 'pa-h3', tabindex: '-1', 'data-fk': 'sec-poesies' }, h('span', { 'aria-hidden': 'true' }, '📜 '), 'Mes poésies'),
      h('p', { class: 'pa-note' }, frTypo('Choisissez les poésies que ' + q.name + ' apprend à l’école, dans la bibliothèque de la famille (vos poésies et des poésies prêtes à l’emploi), ou tapez ou collez-en une nouvelle. ' + q.name
        + ' la lira à voix haute dans la course de lecture (le micro suit sa lecture), puis l’apprendra par cœur, étape par étape : le texte s’efface peu à peu. Sans chrono, sans étoiles : c’est un entraînement.')));
    if (list.length) card.appendChild(h('ul', { class: 'pa-poem-list' }, list.map(x => poemRow(q, x))));
    else card.appendChild(h('p', { class: 'pa-help pa-poem-empty' }, frTypo('Aucune poésie pour ' + q.name + ' pour l’instant.')));
    if (msg) card.appendChild(h('p', { class: 'pa-poem-msg' + (msg.kind ? ' is-' + msg.kind : ''), role: 'status' }, msg.text));
    const full = list.length >= POEMS_MAX;
    const act = (fk, emo, label, white, fn) => h('button', { type: 'button', class: 'btn' + (white ? ' white' : ''), disabled: full ? '' : null, 'data-fk': fk, on: { click: () => { audio.tap(); fn(); } } },
      h('span', { class: 'pa-lbl' }, h('span', { class: 'pa-lbl-emo', 'aria-hidden': 'true' }, emo + ' '), label));
    card.appendChild(h('div', { class: 'pa-actions' },
      act('poem-lib', '📚', 'Ajouter depuis la bibliothèque', false, openLib),
      act('poem-add', '＋', 'Nouvelle poésie', true, () => openEditor({ mode: 'new' }))));
    if (full) card.appendChild(h('p', { class: 'pa-help' }, frTypo(POEMS_MAX + ' poésies au plus pour ' + q.name + ' : retirez-en une pour en ajouter une autre. Elle reste dans la bibliothèque.')));
    /* poésies pas encore vérifiées (modèle du micro arrivé depuis, ou changé) : vérifiées en arrière-plan */
    if (list.some(x => x.lex !== LEX_ID)) {
      checkPoems(pid).then(r => { if (r && r.changed && card.isConnected) render(); }, () => {});
    }
  }

  function poemRow(q, x) {
    const pr = progressOf(x);
    const st = stageOf(pr.stage);
    const verses = poemLayout(x.text).verses.length;
    const step = pr.mastered
      ? frTypo('🏆 Sue par cœur' + (x.done ? ' (' + when(x.done) + ')' : '') + ' !')
      : frTypo('Étape ' + pr.stage + ' sur ' + STAGE_MAX + ' : ' + st.emoji + ' ' + st.label);
    const usage = pr.runs
      ? frTypo(plural(pr.runs, 'entraînement', 'entraînements') + (pr.last ? ', le dernier ' + when(pr.last) : ''))
      : frTypo('Pas encore lue');
    return h('li', { class: 'pa-poem' },
      h('div', { class: 'pa-poem-head' },
        h('span', { class: 'pa-poem-title' }, x.title),
        x.author ? h('span', { class: 'pa-poem-author' }, x.author) : null),
      h('p', { class: 'pa-poem-step' }, step, h('span', { class: 'pa-poem-meta' }, ' · ' + plural(verses, 'vers', 'vers') + ' · ' + usage)),
      h('ol', { class: 'pa-poem-ladder', 'aria-label': 'Étapes' }, STAGES.map(s => h('li', {
        class: 'pa-poem-rung' + (s.n <= pr.best ? ' is-done' : s.n === pr.stage && !pr.mastered ? ' is-cur' : ''),
        title: s.label, 'aria-label': s.label + (s.n <= pr.best ? ' : réussie' : s.n === pr.stage && !pr.mastered ? ' : en cours' : '')
      }, h('span', { 'aria-hidden': 'true' }, s.emoji)))),
      /* mots que le micro ne connaît pas (sauf juste après l'enregistrement : le message sous la liste le dit déjà) */
      msg && msg.id === x.id ? null : h('p', { class: 'pa-help pa-poem-oov' + (x.lex === LEX_ID && x.oov && x.oov.length ? ' is-warn' : '') },
        oovSentence(x.lex === LEX_ID ? x.oov || [] : null, q.name)),
      h('div', { class: 'pa-poem-acts' },
        h('button', { type: 'button', class: 'btn small white', 'data-fk': 'poem-edit-' + x.id, 'aria-label': 'Modifier : ' + x.title, on: { click: () => { audio.tap(); openEditor({ mode: 'child', id: x.id }); } } },
          h('span', { 'aria-hidden': 'true' }, '✏️ '), 'Modifier'),
        h('button', { type: 'button', class: 'btn small white', 'data-fk': 'poem-del-' + x.id, 'aria-label': 'Retirer : ' + x.title, on: { click: () => { audio.tap(); remove(x.id); } } },
          h('span', { 'aria-hidden': 'true' }, '➖ '), 'Retirer')));
  }

  /* retirer : la poésie quitte la liste de l'enfant (sa progression aussi), pas la bibliothèque */
  async function remove(id) {
    const q = store.getProfile(pid);
    const x = poemsOf(q).find(e => e.id === id);
    if (!x) return;
    const yes = await kit.confirmSheet(frTypo('Retirer « ' + x.title + ' » de la liste de ' + q.name + ' ? Sa progression sera perdue. La poésie reste dans la bibliothèque de la famille : vous pourrez la lui redonner.'),
      { ok: 'Retirer', cancel: 'Garder', icon: '➖' });
    if (!yes) return;
    adopt();
    store.mutateProfile(r => { unassignPoem(r, id); }, pid);
    msg = { text: frTypo('Poésie retirée de la liste de ' + q.name + '. Elle reste dans la bibliothèque.'), kind: '' };
    kit.toast('Poésie retirée');
    render();
    focusFk('poem-lib');
  }

  /* ---------- la bibliothèque (feuille) : « Mes poésies », puis « Prêtes à l'emploi » ---------- */
  function openLib() {
    adopt();
    const q0 = store.getProfile(pid);
    if (!q0) return;
    const N = q0.name;
    const family = () => libraryOf(store.getData()).poems;
    const edit = (it, ctx) => openEditor({ mode: 'lib', itemId: it.id });
    lib = openLibrary({
      title: 'Bibliothèque de poésies',
      noun: 'poésies',
      classe: q0.classe,
      intro: 'Ajoutez à la liste de ' + N + ' une poésie de la famille ou une poésie prête à l’emploi. ' + N + ' la travaille avec sa propre progression.',
      emptyMine: 'Aucune poésie pour l’instant. « Nouvelle poésie » en crée une, ou choisissez-en une prête à l’emploi ci-dessous.',
      mine: family,
      builtin: builtins.p,
      onClose: () => { lib = null; render(); focusFk('poem-lib'); },
      rowFor: (it, isB, ctx) => {
        const q = store.getProfile(pid) || q0;
        const have = poemsOf(q).some(x => x.src === it.id);
        const full = poemsOf(q).length >= POEMS_MAX;
        const fk = 'give-' + it.id;
        const verses = poemLayout(it.text).verses.length;
        const give = have ? libTag('Déjà dans la liste de ' + N, fk)
          : full ? h('span', { class: 'pa-lib-tag is-no' }, frTypo('Liste pleine (' + POEMS_MAX + ' poésies)'))
            : libBtn('Ajouter à ' + N, fk, () => {
              audio.tap();
              const r = store.mutateProfile(x => assignPoem(x, it, dayStr()), pid);
              if (r && r.ok) { msg = null; ctx.say('« ' + it.title + ' » est ajoutée à la liste de ' + N + '.'); render(); }
              else ctx.say(r && r.reason === 'full' ? 'La liste de ' + N + ' est pleine : ' + POEMS_MAX + ' poésies au plus.' : 'Cette poésie n’a pas pu être ajoutée.');
              ctx.redraw('[data-fk="' + fk + '"]');
            }, { white: false, label: 'Ajouter à ' + N + ' : ' + it.title });
        const acts = [give];
        if (isB) {
          acts.push(libBtn('Copier pour modifier', 'copy-' + it.id, () => {
            audio.tap();
            const r = store.mutate(d => copyPoem(ensureLibrary(d), it));
            if (!r || !r.ok) { ctx.say(r && r.reason === 'full' ? 'La bibliothèque est pleine (' + LIB_MAX + ' poésies) : supprimez-en une.' : 'La copie n’a pas pu être faite.'); return; }
            ctx.redraw();
            edit(r.item, ctx);
          }, { label: 'Copier pour modifier : ' + it.title }));
        } else {
          acts.push(libBtn('Modifier', 'edit-' + it.id, () => { audio.tap(); edit(it, ctx); }, { label: 'Modifier : ' + it.title }));
          acts.push(libBtn('Supprimer', 'del-' + it.id, async () => {
            audio.tap();
            const yes = await kit.confirmSheet(frTypo('Supprimer « ' + it.title + ' » de la bibliothèque ? Les poésies déjà ajoutées aux enfants restent chez eux, avec leur progression.'),
              { ok: 'Supprimer', cancel: 'Garder', icon: '🗑️' });
            if (!yes) return;
            store.mutate(d => removeItem(ensureLibrary(d), 'p', it.id));
            ctx.say('« ' + it.title + ' » est supprimée de la bibliothèque.');
            ctx.redraw();
          }, { label: 'Supprimer : ' + it.title }));
        }
        return libRow({
          title: it.title,
          meta: plural(verses, 'vers', 'vers') + (it.author ? ' · ' + it.author : '') + (isB ? ' · ' + it.classe : ''),
          pre: firstVerse(it.text, 70), acts
        });
      }
    });
  }

  /* ---------- feuille d'écriture ----------
     spec = { mode: 'new' }            nouvelle poésie : enregistrée dans la bibliothèque ET ajoutée à l'enfant ;
            { mode: 'child', id }      modifier la poésie de l'enfant : si elle vient de la bibliothèque de la famille, c'est
                                       elle qui change (copies de tous les enfants mises à jour) ; sinon (fournie par Caramel),
                                       seule la copie de l'enfant change et elle entre dans la bibliothèque ;
            { mode: 'lib', itemId }    modifier une poésie de la famille depuis la bibliothèque (copies mises à jour) */
  function openEditor(spec) {
    const q = store.getProfile(pid);
    if (!q) return;
    const mode = spec.mode;
    const old = mode === 'child' ? poemsOf(q).find(e => e.id === spec.id) : null;
    if (mode === 'child' && !old) return;
    const data0 = store.getData();
    const item = mode === 'lib' ? findItem(libraryOf(data0), 'p', spec.itemId)
      : mode === 'child' ? findItem(libraryOf(data0), 'p', old.src) : null;
    if (mode === 'lib' && !item) return;
    if (mode === 'new' && poemsOf(q).length >= POEMS_MAX) return;
    const base = old || item;
    const copies = item ? store.listProfiles().filter(pr => poemsOf(pr).some(e => e.src === item.id)).length : 0;
    const uid = 'pa-poem-' + Math.random().toString(36).slice(2, 7);
    const title = h('input', { class: 'input', type: 'text', id: uid + '-t', maxlength: String(TITLE_MAX), autocomplete: 'off', enterkeyhint: 'next',
      placeholder: 'Ex. : Le Lièvre et la Tortue', value: base ? base.title : '' });
    const author = h('input', { class: 'input', type: 'text', id: uid + '-a', maxlength: String(AUTHOR_MAX), autocomplete: 'off', enterkeyhint: 'next',
      placeholder: 'Ex. : Jean de La Fontaine', value: base && base.author ? base.author : '' });
    const text = h('textarea', { class: 'input pa-poem-text', id: uid + '-x', rows: '10', maxlength: String(TEXT_MAX + 400), spellcheck: 'true',
      autocapitalize: 'sentences', 'aria-describedby': uid + '-h ' + uid + '-e', placeholder: 'Un vers par ligne.\nUne ligne vide entre deux strophes.' });
    text.value = base ? base.text.replace(new RegExp(String.fromCharCode(0x202f), 'g'), ' ') : '';
    const err = h('p', { class: 'pa-poem-err', id: uid + '-e', role: 'alert' });
    const shared = item && (mode === 'lib' ? copies >= 1 : copies >= 2);
    const form = h('div', { class: 'pa-poem-form' },
      h('div', { class: 'field' }, h('label', { for: uid + '-t' }, 'Titre'), title),
      h('div', { class: 'field' }, h('label', { for: uid + '-a' }, 'Auteur (facultatif)'), author),
      h('div', { class: 'field' }, h('label', { for: uid + '-x' }, 'Le texte de la poésie'), text,
        h('p', { class: 'pa-help', id: uid + '-h' }, frTypo('Un vers par ligne, une ligne vide entre deux strophes ; le titre et l’auteur vont dans leurs cases. Recopiez-la exactement : '
          + q.name + ' apprendra ce texte tel quel. Écrivez les nombres en lettres. La poésie est gardée dans la bibliothèque de la famille.'
          + (shared ? ' Elle est aussi chez ' + (copies > 1 ? plural(copies, 'enfant', 'enfants') : 'un enfant') + ' : la modification s’y applique (progression gardée ; si le texte change, l’apprentissage reprend à l’étape 1).' : '')))),
      err);
    const save = () => {
      const t = cleanPoemText(text.value);
      const n = poemLayout(t).n;
      if (!n) { err.textContent = frTypo('Tapez au moins un vers.'); text.setAttribute('aria-invalid', 'true'); safe(() => text.focus()); return false; }
      /* bornes atteintes (TEXT_MAX caractères, LINES_MAX lignes, WORDS_MAX mots) : la fin a été coupée */
      const shorter = n < String(text.value).split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;
      const fields = { title: cleanLabel(title.value, TITLE_MAX) || firstVerse(t), author: cleanLabel(author.value, AUTHOR_MAX), text: t };
      const today = dayStr();
      let out;
      if (mode === 'child' && !item) {
        /* poésie fournie par Caramel (ou sans origine) modifiée : seule la copie de l'enfant change ; elle entre ensuite dans la bibliothèque */
        out = store.mutate(data => {
          const prof = data.profiles[pid];
          const cur = poemsOf(prof);
          const e = { ...old, ...fields, created: old.created || today };
          if (!fields.author) delete e.author;
          delete e.src;
          if (old.text !== t) { delete e.lex; delete e.oov; }
          prof.poems = normPoems(cur.map(x => (x.id === old.id ? e : x)));
          return { ok: true, id: old.id };
        });
        adopt();
      } else {
        out = store.mutate(data => {
          const L = ensureLibrary(data);
          if (item) {
            const r = updatePoem(L, item.id, fields);
            if (!r.ok) return r;
            syncPoemCopies(data, r.item);
            const mine = poemsOf(data.profiles[pid]).find(x => x.src === item.id);
            return { ok: true, id: mine ? mine.id : null };
          }
          const r = addPoem(L, { ...fields, created: today });
          if (!r.ok) return r;
          const a = assignPoem(data.profiles[pid], r.item, today);
          const mine = poemsOf(data.profiles[pid]).find(x => x.src === r.item.id);
          return { ok: true, id: mine ? mine.id : null, assigned: a.ok };
        });
      }
      if (!out || !out.ok) {
        err.textContent = frTypo(out && out.reason === 'full' ? 'La bibliothèque est pleine (' + LIB_MAX + ' poésies) : supprimez-en une.' : 'La poésie n’a pas pu être enregistrée.');
        return false;
      }
      audio.tap();
      const entry = out.id ? poemsOf(store.getProfile(pid)).find(x => x.id === out.id) : null;
      const cutTxt = shorter ? ' La fin a été coupée : ' + TEXT_MAX + ' caractères, ' + LINES_MAX + ' lignes et ' + WORDS_MAX + ' mots au plus.' : '';
      if (mode === 'lib' || !entry) {
        kit.toast(frTypo('Poésie enregistrée dans la bibliothèque ✓'), 2000);
        if (lib) lib.redraw();
        render();
        return true;
      }
      msg = { id: entry.id, text: frTypo('✓ « ' + entry.title + ' » est enregistrée.' + cutTxt + ' Je vérifie les mots…'), kind: '' };
      render();
      checkPoems(pid, entry.id).then(r => {
        const x = poemsOf(store.getProfile(pid)).find(e => e.id === entry.id);
        if (!x) return;
        const name = (store.getProfile(pid) || {}).name || '';
        const checked = !!(r && r.ok && x.lex === LEX_ID);
        msg = { id: x.id, text: frTypo('✓ « ' + x.title + ' » est enregistrée.' + cutTxt + ' ') + oovSentence(checked ? x.oov || [] : null, name),
          kind: !checked ? '' : x.oov && x.oov.length ? 'warn' : 'ok' };
        kit.toast('Poésie enregistrée ✓', 1800);
        if (card.isConnected) render();
      }, () => {});
      return true;
    };
    text.addEventListener('input', () => { text.removeAttribute('aria-invalid'); err.textContent = ''; });
    kit.sheet({
      title: mode === 'new' ? 'Nouvelle poésie' : 'Modifier la poésie',
      content: form,
      actions: [{ label: 'Annuler', kind: 'white' }, { label: 'Enregistrer', onClick: () => save() }]
    });
    setTimeout(() => safe(() => (base ? text : title).focus({ preventScroll: true })), 60);
  }

  render();
  return card;
}
