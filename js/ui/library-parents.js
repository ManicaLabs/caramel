/* ============ ESPACE PARENTS : la bibliothèque de la famille (feuille commune aux dictées et aux poésies) ============
   Une bibliothèque commune à la famille (data.library, js/core/library.js) ; pour chaque enfant, l'adulte choisit ce qu'il
   travaille. Ce module ne sait rien des dictées ni des poésies : il dessine la feuille « Mes … » (celles de la famille,
   la plus récente en tête) puis « Prêtes à l'emploi » (js/content/library-fr.js, filtrées sur la classe de l'enfant, avec
   « Voir les autres classes »). Chaque carte (dictee-parents.js, poems-parents.js) fournit ses lignes (rowFor).
   Accessibilité : vraies listes, titres de section, boutons nommés, résultat annoncé dans une zone role=status, focus
   rendu au bouton qui a agi après un redessin. Vouvoiement. Styles : css/ui/parents.css (.pa-lib*). */

import { h, clear, frTypo } from '../core/util.js';
import * as store from '../core/store.js';
import * as kit from './kit.js';
import * as audio from '../core/audio.js';
import { adoptExisting, needsAdopt, builtinFor, CLASS_ORDER } from '../core/library.js';
import { BUILTIN_DICTEES, BUILTIN_POEMS } from '../content/library-fr.js';

const arr = v => (Array.isArray(v) ? v : []);
/* contenus fournis par Caramel : 'd' dictées, 'p' poésies */
export const builtins = { d: arr(BUILTIN_DICTEES), p: arr(BUILTIN_POEMS) };
export const builtinItem = (kind, id) => builtins[kind].find(x => x && x.id === id) || null;

/* reprise de l'existant : les listes et poésies déjà tapées entrent dans la bibliothèque (une fois, sans écriture si rien à reprendre) */
export function adopt() {
  try { if (needsAdopt(store.getData())) store.mutate(d => adoptExisting(d)); } catch (e) { console.error('bibliothèque (reprise)', e); }
}

/* une ligne de la feuille : lead (bouton ▶ éventuel), titre, ligne d'infos, aperçu, boutons / étiquette */
export function libRow({ lead = null, title, meta = '', pre = '', acts = [] }) {
  return h('li', { class: 'pa-lib-item' + (lead ? ' has-lead' : '') },
    lead,
    h('div', { class: 'pa-lib-main' },
      h('span', { class: 'pa-lib-title' }, title),
      meta ? h('span', { class: 'pa-lib-meta' }, frTypo(meta)) : null,
      pre ? h('span', { class: 'pa-lib-pre' }, frTypo(pre)) : null),
    h('div', { class: 'pa-lib-acts' }, ...acts.filter(Boolean)));
}
export const libBtn = (label, fk, onClick, { white = true, emoji = '', label: aria = '' } = {}) => {
  const b = h('button', { type: 'button', class: 'btn small' + (white ? ' white' : ''), 'data-fk': fk, 'aria-label': aria || null },
    emoji ? h('span', { 'aria-hidden': 'true' }, emoji + ' ') : null, label);
  b.addEventListener('click', onClick);
  return b;
};
/* étiquette « déjà fait » : focalisable (le focus y revient après l'action qui l'a fait apparaître) */
export const libTag = (text, fk = null) => h('span', { class: 'pa-lib-tag', tabindex: '-1', 'data-fk': fk }, frTypo('✓ ' + text));

/* la feuille.
   { title, noun ('dictées'), intro, classe (de l'enfant, ou null), mine() → éléments de la famille, builtin → éléments fournis,
     emptyMine, rowFor(item, isBuiltin, ctx) → <li>, onClose }
   ctx = { redraw(focusSelector?), say(texte annoncé), close() → Promise } */
export function openLibrary({ title, noun, intro, classe, mine, builtin, emptyMine, rowFor, onClose }) {
  const uid = 'pa-lib-' + Math.random().toString(36).slice(2, 7);
  let all = !classe;                                   /* toutes les classes ? (sinon : celle de l'enfant) */
  const box = h('div', { class: 'pa-lib' });
  const status = h('p', { class: 'pa-lib-status', role: 'status' });
  const sh = kit.sheet({ title, content: box, actions: [{ label: 'Fermer', kind: 'white' }], onClose });
  const ctx = {
    say: t => { status.textContent = ''; setTimeout(() => { status.textContent = frTypo(t); }, 30); },
    close: () => sh.close('action'),
    redraw: focus => draw(focus)
  };
  function section(id, text, sub) {
    return h('h3', { class: 'pa-lib-h', id: uid + id, tabindex: '-1' }, text, sub ? h('span', { class: 'pa-lib-sub' }, ' ' + sub) : null);
  }
  function draw(focus = null, first = false) {
    clear(box);
    const mineList = arr(mine());
    const ready = builtinFor(builtin, all ? '' : classe);
    box.append(h('p', { class: 'pa-note' }, frTypo(intro)), status);
    box.append(section('-a', 'Mes ' + noun, mineList.length ? '(' + mineList.length + ')' : ''));
    if (mineList.length) box.append(h('ul', { class: 'pa-lib-list', 'aria-labelledby': uid + '-a' }, mineList.map(it => rowFor(it, false, ctx))));
    else box.append(h('p', { class: 'pa-help' }, frTypo(emptyMine)));
    box.append(section('-b', 'Prêtes à l’emploi', all ? '(toutes les classes)' : '(' + classe + ')'));
    if (!ready.length) box.append(h('p', { class: 'pa-help' }, frTypo(all ? 'Rien de prêt pour l’instant.' : 'Rien de prêt pour le ' + classe + ' : voyez les autres classes.')));
    else if (!all) box.append(h('ul', { class: 'pa-lib-list', 'aria-labelledby': uid + '-b' }, ready.map(it => rowFor(it, true, ctx))));
    else {
      for (const c of CLASS_ORDER) {
        const part = ready.filter(x => x.classe === c);
        if (!part.length) continue;
        box.append(h('h4', { class: 'pa-lib-class', id: uid + '-c' + c }, c),
          h('ul', { class: 'pa-lib-list', 'aria-labelledby': uid + '-c' + c }, part.map(it => rowFor(it, true, ctx))));
      }
    }
    if (classe) {
      const more = h('button', { type: 'button', class: 'btn small white pa-lib-more', 'data-fk': 'lib-more', 'aria-expanded': all ? 'true' : 'false' },
        all ? 'Voir seulement le ' + classe : 'Voir les autres classes');
      more.addEventListener('click', () => { audio.tap(); all = !all; draw('[data-fk="lib-more"]'); });
      box.append(more);
    }
    if (first) return;
    const el = focus ? box.querySelector(focus) : null;
    const target = el || box.querySelector('.pa-lib-h');
    if (target) { try { target.focus({ preventScroll: !el }); } catch (_) {} }
  }
  draw(null, true);
  return { sheet: sh, ...ctx };
}
