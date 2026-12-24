/* ============ VILLAGE : LES FEUILLES (Construire, bâtiment, Améliorer) — v2.8 ============
   Trois feuilles (kit.sheet : focus piégé, Échap, retour Android, focus rendu à la fermeture) :
     openBuildSheet    « Construire » : de grosses cartes, une par bâtiment possible (dessin, nom, une phrase, prix, bouton) ;
                       s'il manque des pommes, le bouton le dit (« Il te manque 40 🍎 ») ;
     openBuildingSheet un bâtiment de soins : son niveau, ce qu'il fait, UN gros bouton (la cantine : les trois aliments de
                       l'espèce), et en second plan « ⬆️ Améliorer » ;
     openUpgradeSheet  « Améliorer » : le dessin du niveau suivant, ce qu'il apporte, le prix.
   Aucune écriture ici : tout passe par les fonctions de `ctx` (village.js : store.mutateProfile + village.js du noyau).
   ctx = { profile(), say(texte) (bulle), speak(texte) (voix), petName(), build(terrain, id), care(kind), feed(idAliment), upgrade(id), openUpgrade(id), motionOff() }
   Les textes sont dits à voix haute à l'ouverture (lecture activée) : un CP n'a rien à déchiffrer. */

import { h, clear, frTypo, dayStr } from '../core/util.js';
import * as kit from './kit.js';
import * as audio from '../core/audio.js';
import * as motion from '../core/motion.js';
import { buildingSVG } from './village-art.js';
import { BUILDINGS, MAX_LEVEL, levelOf } from '../content/village-data.js';
import { buildable, buildOffer, upgradeOffer } from '../core/village.js';
import { careOffer, foodOffer } from '../core/care.js';
import { MOUNTS, foodsOf } from '../content/companion-data.js';
import { missingText, dressOf } from './village-plan.js';
import { wornWord, removedWord, setAvatar, accIcon, partTabs } from './companion.js';
import { SHOP } from '../content/companion-data.js';
import { wornOf } from '../core/profiles.js';

const NB = ' ';
const price = n => n + NB + '🍎';
const stars = n => '⭐'.repeat(Math.max(0, n));

/* le dessin d'un bâtiment dans une carte (le même SVG que sur le plateau, couleurs du bâtiment) */
function art(id, level = 1) {
  return h('span', { class: 'vl-card-art', 'data-b': id, 'aria-hidden': 'true', html: buildingSVG(id, level) });
}
const purse = p => h('p', { class: 'vl-purse' }, h('span', { 'aria-hidden': 'true' }, '🍎'), ' ', h('b', null, String((p.wallet && p.wallet.apples) | 0)),
  h('span', { class: 'sr-only' }, ' pommes dans ton trésor'));

/* ---------- Construire ---------- */
export function openBuildSheet(ctx, plotId) {
  const p = ctx.profile();
  if (!p) return null;
  const list = h('ul', { class: 'vl-cards' });
  const ids = buildable(p);
  const intro = frTypo('Choisis ce que tu construis !');
  for (const id of ids) {
    const B = BUILDINGS[id];
    const o = buildOffer(p, plotId, id);
    const ok = o.ok;
    const go = h('button', {
      type: 'button', class: 'btn vl-card-go' + (ok ? '' : ' is-short'), 'aria-disabled': ok ? null : 'true',
      'aria-label': ok ? 'Construire ' + B.name + ', ' + B.price + ' pommes' : B.name + ' : ' + missingText(o.missing).replace('🍎', 'pommes')
    }, ok ? 'Construire' : missingText(o.missing));
    go.addEventListener('click', () => {
      const q = ctx.profile();
      const now = buildOffer(q, plotId, id);
      if (!now.ok) {
        audio.beep(180, 0.1, 0.06);
        if (!ctx.motionOff()) motion.shake(go, { dist: 4 });
        if (now.why === 'short') ctx.say(missingText(now.missing) + frTypo('. Tu les gagnes en jouant !'));
        return;
      }
      if (ctx.build(plotId, id)) sheet.close('action');
    });
    const listen = h('button', { type: 'button', class: 'vl-card-listen', 'aria-label': 'Écouter : ' + B.name + '. ' + B.what }, '🔊');
    listen.addEventListener('click', () => { ctx.speak(frTypo(B.name + '. ' + B.what + ' ' + price(B.price) + '.')); });
    list.appendChild(h('li', { class: 'vl-card', 'data-b': id },
      art(id),
      h('div', { class: 'vl-card-main' },
        h('h3', { class: 'vl-card-name' }, frTypo(B.name)),
        h('p', { class: 'vl-card-what' }, frTypo(B.what)),
        h('p', { class: 'vl-card-price', 'aria-hidden': 'true' }, price(B.price))),
      listen, go));
  }
  const content = h('div', { class: 'vl-sheet' }, purse(p), ids.length ? list
    : h('p', { class: 'vl-note' }, frTypo('Tu as tout construit ! Bravo ! 🎉')));
  const sheet = kit.sheet({ title: frTypo('Construire'), content, label: 'Construire un bâtiment' });
  ctx.speak(ids.length ? intro : frTypo('Tu as tout construit ! Bravo !'));
  return sheet;
}

/* ---------- un bâtiment de soins ---------- */
export function openBuildingSheet(ctx, id, { onUpgrade } = {}) {
  const p = ctx.profile();
  const B = BUILDINGS[id];
  if (!p || !B || B.fixed) return null;
  const lv = levelOf(p, id);
  const head = h('div', { class: 'vl-bhead' }, art(id, lv),
    h('div', { class: 'vl-card-main' },
      h('p', { class: 'vl-lvl' }, stars(lv), h('span', { class: 'sr-only' }, ' niveau ' + lv + ' sur ' + MAX_LEVEL), h('span', { 'aria-hidden': 'true' }, ' Niveau ' + lv)),
      h('p', { class: 'vl-card-what' }, frTypo(B.what)),
      h('p', { class: 'vl-card-bonus' }, frTypo(B.lines[lv - 1]))));
  const body = h('div', { class: 'vl-sheet' }, purse(p), head);
  let main = null;
  if (id === 'cantine') {
    const grid = h('div', { class: 'vl-foods', role: 'group', 'aria-label': 'Choisis à manger' });
    for (const f of foodsOf(p.companion.type)) {
      const o = foodOffer(p, f.id);
      const fit = o.why !== 'full' && o.why !== 'big';
      const afford = o.why !== 'short';
      const sub = !fit ? 'plus tard' : o.free ? 'gratuit' : price(f.price);
      const b = h('button', {
        type: 'button', class: 'vl-food' + (fit && afford ? '' : ' is-off'), 'aria-disabled': fit && afford ? null : 'true',
        'aria-label': f.name + ', ' + (o.free ? 'gratuit' : f.price + ' pommes') + (!fit ? ' : pas maintenant' : afford ? '' : ' : pas assez de pommes')
      }, h('span', { class: 'vl-food-ico', 'aria-hidden': 'true' }, f.e), h('span', { class: 'vl-food-name' }, f.name), h('span', { class: 'vl-food-sub' }, sub));
      b.addEventListener('click', () => {
        const q = ctx.profile();
        const now = foodOffer(q, f.id);
        if (!now.ok) {
          audio.beep(180, 0.1, 0.06);
          if (!ctx.motionOff()) motion.shake(b, { dist: 4 });
          ctx.say(now.why === 'short' ? missingText(now.missing) + frTypo('. Tu les gagnes en jouant !') : frTypo(B.full));
          return;
        }
        if (ctx.feed(f.id)) sheet.close('action');
      });
      grid.appendChild(b);
    }
    main = grid;
  } else if (B.kind) {
    const o = careOffer(p, B.kind, dayStr());
    const b = h('button', { type: 'button', class: 'btn big block vl-do' + (o.ok ? '' : ' is-off'), 'aria-disabled': o.ok ? null : 'true' });
    const label = o.ok ? B.em + NB + B.act : o.why === 'short' ? missingText(o.missing) : frTypo('Pas besoin maintenant');
    b.append(h('span', null, label), o.ok ? h('span', { class: 'vl-do-price' }, o.free ? 'gratuit' : price(o.price)) : null);
    b.setAttribute('aria-label', o.ok ? B.act + ', ' + (o.free ? 'gratuit' : o.price + ' pommes') : label);
    b.addEventListener('click', () => {
      const now = careOffer(ctx.profile(), B.kind, dayStr());
      if (!now.ok) {
        audio.beep(180, 0.1, 0.06);
        if (!ctx.motionOff()) motion.shake(b, { dist: 4 });
        ctx.say(now.why === 'short' ? missingText(now.missing) + frTypo('. Tu les gagnes en jouant !') : frTypo(B.full));
        return;
      }
      if (ctx.care(B.kind)) sheet.close('action');
    });
    main = b;
    if (!o.ok && o.why === 'full') main = h('div', null, b, h('p', { class: 'vl-note' }, frTypo(B.full)));
  }
  if (main) body.appendChild(main);
  if (lv < MAX_LEVEL) {
    const up = h('button', { type: 'button', class: 'btn ghost vl-up-btn', 'aria-label': 'Améliorer ' + B.name }, '⬆️ Améliorer');
    up.addEventListener('click', () => { sheet.close('action'); if (typeof onUpgrade === 'function') onUpgrade(id); });
    body.appendChild(up);
  } else body.appendChild(h('p', { class: 'vl-note' }, '⭐ ' + frTypo('Niveau maximum !')));
  const sheet = kit.sheet({ title: frTypo(B.name), content: body, label: B.name });
  ctx.speak(frTypo(B.name + '. ' + B.what));
  return sheet;
}

/* ---------- Améliorer (tout bâtiment, fixe ou construit) ---------- */
export function openUpgradeSheet(ctx, id) {
  const p = ctx.profile();
  const B = BUILDINGS[id];
  if (!p || !B) return null;
  const o = upgradeOffer(p, id);
  const lv = o.level;
  const name = id === 'maison' ? frTypo('La maison de ' + ctx.petName()) : frTypo(B.name);
  const body = h('div', { class: 'vl-sheet' }, purse(p));
  if (o.why === 'max') {
    body.append(h('div', { class: 'vl-bhead' }, art(id, lv),
      h('div', { class: 'vl-card-main' }, h('p', { class: 'vl-lvl' }, stars(lv), h('span', { class: 'sr-only' }, ' niveau maximum')),
        h('p', { class: 'vl-card-bonus' }, frTypo(B.lines[lv - 1]) || frTypo('Il est au top ! ✨')))),
    h('p', { class: 'vl-note' }, '⭐ ' + frTypo('Niveau maximum !')));
  } else {
    const next = o.next;
    const go = h('button', {
      type: 'button', class: 'btn big block vl-do' + (o.ok ? '' : ' is-short'), 'aria-disabled': o.ok ? null : 'true',
      'aria-label': o.ok ? 'Améliorer ' + name + ', ' + o.price + ' pommes' : name + ' : ' + missingText(o.missing).replace('🍎', 'pommes')
    }, h('span', null, o.ok ? '⬆️ Améliorer' : missingText(o.missing)), o.ok ? h('span', { class: 'vl-do-price' }, price(o.price)) : null);
    go.addEventListener('click', () => {
      const now = upgradeOffer(ctx.profile(), id);
      if (!now.ok) {
        audio.beep(180, 0.1, 0.06);
        if (!ctx.motionOff()) motion.shake(go, { dist: 4 });
        if (now.why === 'short') ctx.say(missingText(now.missing) + frTypo('. Tu les gagnes en jouant !'));
        return;
      }
      if (ctx.upgrade(id)) sheet.close('action');
    });
    body.append(h('div', { class: 'vl-bhead' }, art(id, next),
      h('div', { class: 'vl-card-main' },
        h('p', { class: 'vl-lvl' }, stars(next), h('span', { class: 'sr-only' }, ' niveau ' + next), h('span', { 'aria-hidden': 'true' }, ' Niveau ' + next)),
        h('p', { class: 'vl-card-bonus' }, frTypo(B.lines[next - 1])))), go);
  }
  const sheet = kit.sheet({ title: frTypo('Améliorer : ' + name), content: body, label: 'Améliorer ' + name });
  ctx.speak(o.why === 'max' ? frTypo(name + ' est au niveau maximum !') : frTypo('Améliorer ' + name + '. ' + B.lines[o.next - 1]));
  return sheet;
}

/* ---------- Le nom d'un animal (v2.18) : l'animal en grand, son nom à écrire ----------
   name = le nom que l'enfant lui a déjà donné ('' : aucun) ; ctx.rename(type, texte) l'enregistre et le fête */
export function openNameSheet(ctx, type, name = '') {
  const p = ctx.profile();
  if (!p || !p.companion.owned.includes(type)) return null;
  const m = MOUNTS[type], title = frTypo('Comment s’appelle ' + (m.g === 'f' ? 'ta ' : 'ton ') + m.noun + ' ?');
  const pic = h('div', { class: 'vl-dress-pic is-name', 'aria-hidden': 'true' });
  setAvatar(pic, ctx.avatar(type), { live: !ctx.motionOff() });
  const input = h('input', { class: 'input vl-name-in', type: 'text', maxlength: '14', value: name, placeholder: 'Écris son nom', 'aria-label': 'Son nom',
    autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'done' });
  const save = () => { ctx.rename(type, input.value); };
  const sheet = kit.sheet({ title, content: h('div', { class: 'vl-sheet vl-dress' }, pic, input), label: 'Son nom', actions: [{ label: '✓ C’est son nom !', onClick: save }] });
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); save(); sheet.close('action'); } });
  try { input.focus({ preventScroll: true }); input.select(); } catch (_) {}
  ctx.speak(title);
  return sheet;
}

/* ---------- La tenue d'un animal (v2.9) : l'animal en grand, les habits possédés à toucher (mettre / retirer) ----------
   Sans habit : une phrase et un bouton vers la boutique. ctx.dress = { type, name } ; ctx.wear(type, id) → { ok, on } ;
   ctx.avatar(type) → SVG de l'animal avec SA tenue ; ctx.openShop() */
export function openDressSheet(ctx, type, name = '') {
  const p = ctx.profile();
  if (!p || !p.companion.owned.includes(type)) return null;
  const who = dressOf(type, name);
  const title = frTypo('La tenue ' + who);
  const owned = SHOP.filter(it => p.companion.equip.owned.includes(it.id));
  const pic = h('div', { class: 'vl-dress-pic', 'aria-hidden': 'true' });
  const draw = () => setAvatar(pic, ctx.avatar(type), { live: !ctx.motionOff() });
  draw();
  const status = h('p', { class: 'vl-dress-say', role: 'status' });
  const body = h('div', { class: 'vl-sheet vl-dress' }, pic, status);
  let sheet = null;
  if (!owned.length) {
    status.textContent = frTypo('Tu n’as pas encore d’habits : va en choisir à la boutique !');
    const shop = h('button', { type: 'button', class: 'btn big block vl-do' }, '🛍️ Aller à la boutique');
    shop.addEventListener('click', () => { sheet.close('action'); ctx.openShop(); });
    body.appendChild(shop);
  } else {
    status.textContent = frTypo('Touche un habit pour l’essayer.');
    const grid = h('div', { class: 'vl-wears', id: 'vl-wears', role: 'group', 'aria-label': frTypo('Les habits ' + who) });
    const tiles = new Map();
    const paint = () => {
      const now = wornOf(ctx.profile().companion, type);
      for (const [id, [b, sub]] of tiles) {
        const on = now.includes(id);
        b.setAttribute('aria-pressed', String(on));
        b.classList.toggle('is-on', on);
        sub.textContent = on ? wornWord(id) + ' ✓' : 'à mettre';
      }
    };
    const tile = it => {
      const sub = h('span', { class: 'vl-wear-sub' });
      const b = h('button', { type: 'button', class: 'vl-wear', 'aria-pressed': 'false', 'aria-label': it.name },
        h('span', { class: 'vl-wear-ico', 'aria-hidden': 'true' }, accIcon(it.id, 52)), h('span', { class: 'vl-wear-name', 'aria-hidden': 'true' }, it.name), sub);
      b.addEventListener('click', () => {
        const r = ctx.wear(type, it.id);
        if (!r || !r.ok) return;
        audio.beep(760, 0.08, 0.1);
        paint(); draw();
        if (!ctx.motionOff()) { try { motion.pop(pic, { scale: 1.08, dur: 320 }); } catch (_) {} }
        status.textContent = frTypo(it.name + ' ' + (r.on ? wornWord(it.id) + ' ✨' : removedWord(it.id) + '.'));
      });
      tiles.set(it.id, [b, sub]);
      grid.appendChild(b);
    };
    /* plus de neuf habits : rangés par partie du corps, comme à la boutique (l'animal reste à l'écran) */
    const parts = owned.length > 9 ? partTabs(owned, grid.id, () => fill()) : null;
    const fill = () => { clear(grid); tiles.clear(); (parts ? parts.items() : owned).forEach(tile); paint(); };
    fill();
    if (parts) body.appendChild(parts.el);
    body.appendChild(grid);
  }
  sheet = kit.sheet({ title, content: body, label: 'La tenue', actions: [{ label: '✓ J’ai fini', kind: 'ghost' }] });
  ctx.speak(frTypo(owned.length ? title + '. Touche un habit pour l’essayer.' : title + '. Tu n’as pas encore d’habits.'));
  return sheet;
}
