/* ============ SOINS DU COMPAGNON : règles (v2.4, retours du parent du 07/10/2026) ============
   Module pur (aucun accès au navigateur), testé par tests/soins.test.mjs ; écran : js/ui/companion.js (scène de
   l'accueil) ; concours « En famille » : js/core/family.js (gaugesNow = gaugesAt, mêmes jauges que la scène).
   Retours du parent :
     « On peut nourrir Caramel à l'infini : s'il n'a plus faim, ça ne doit plus être possible. »
     « La promenade et le brossage ont un usage gratuit par jour, puis on doit utiliser des pommes. »
     « Adapter l'achat de nourriture selon l'animal. » (aliments : js/content/companion-data.js, FOODS / DIET)
   Règles :
   - Jauges (faim, forme, joie) : décroissance douce depuis pet.last, plancher PET.FLOOR, plafond PET.MAX (v11).
   - Une jauge « sert » un soin si elle est sous PET.FULL (90) ET qu'au moins la moitié du gain y entre
     (fits) : rien ne se paie pour rien. Nourrir : faim ≥ 90 → « il n'a plus faim » (tout le garde-manger) ; aliment
     trop gros pour sa faim (la tarte à 80) → « choisis plus petit ». Brossage (joie) et promenade (forme) : idem.
   - Brossage et promenade : le PREMIER du jour est gratuit, toujours permis (petit rituel quotidien, même jauge
     pleine) ; les suivants coûtent PET.BRUSH.price / PET.WALK.price 🍎, seulement s'ils servent. Compteur du jour :
     pet.care = { d, brush, walk } (remis à zéro le lendemain ; profil d'avant la 2.4 : pet.brushLast et pet.walkDay
     disent ce qui a déjà été fait aujourd'hui). Plus de délai de 4 h ni de promenade unique (v11).
   - Anti-hardcore (CDC §7.7) : les pommes ne baissent que par une dépense choisie (aliment, soin payant), jamais
     sous 0 (economy.addApples) ; un soin refusé ne coûte rien.
   API : gaugesAt(pet, now) → { faim, forme, joie } · settle(pet, now) (fige les jauges avant une modification) ·
     level(valeur) (arrondi) · fits(valeur, gain) · careToday(pet, jour) → { brush, walk } ·
     foodOffer(profil, idAliment, now, jour) → { ok, why: null | 'unknown' | 'full' | 'big' | 'short', food, price, missing, free, gain } ·
     feed(profil, idAliment, now) → idem, appliqué si ok ·
     careOffer(profil, 'brush' | 'walk' | 'sleep' | 'play', jour, now) → { ok, why: null | 'unknown' | 'unbuilt' | 'full' | 'short', kind, free, price, full, missing, count, gain } ·
     (v2.8 : sleep et play = la cabane-dodo et l'aire de jeux du village ; niveaux des bâtiments : js/content/village-data.js careBonus)
     doCare(profil, kind, jour, now) → idem, appliqué si ok.
   feed et doCare modifient le profil reçu : à appeler dans store.mutateProfile. */

import { PET, FOOD_BY_ID } from '../content/companion-data.js';
import { addApples } from './economy.js';
import { careBonus, dayCount, isBuilt, KIND_BUILDING } from '../content/village-data.js';
import { dayStr } from './util.js';

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const num = (v, def = 0) => { const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN; return Number.isFinite(n) ? n : def; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const GAUGES = ['faim', 'forme', 'joie'];

/* jauges à l'instant `now` (pet.last = 0 → pas encore de référence : valeurs enregistrées) */
export function gaugesAt(pet, now = Date.now()) {
  const p = isObj(pet) ? pet : {};
  const last = num(p.last, 0);
  const dt = last > 0 ? Math.max(0, now - last) : 0;
  const g = k => clamp(num(p[k], PET.START) - (100 * dt) / PET.DECAY[k], PET.FLOOR, PET.MAX);
  return { faim: g('faim'), forme: g('forme'), joie: g('joie') };
}
/* fige les valeurs courantes avant toute modification (pet.last = now) */
export function settle(pet, now = Date.now()) {
  if (!isObj(pet)) return pet;
  const g = gaugesAt(pet, now);
  for (const k of GAUGES) pet[k] = g[k];
  pet.last = now;
  return pet;
}
/* 💛 un moment de jeu fait monter la joie (v2.10 : partie d'apprentissage finie, mini-jeu des animaux) */
export function cheer(profile, points, now = Date.now()) {
  const pet = profile && isObj(profile.companion) ? profile.companion.pet : null;
  const n = num(points, 0);
  if (!isObj(pet) || !(n > 0)) return;
  settle(pet, now);
  pet.joie = clamp(pet.joie + n, PET.FLOOR, PET.MAX);
}
/* niveau d'une jauge tel que l'enfant le voit (arrondi : l'anneau et le nom accessible disent « 90 sur 100 ») ; sans
   l'arrondi, une faim remontée à 90 tout juste repasserait sous 90 la milliseconde suivante */
export const level = v => Math.round(num(v, PET.START));
/* un gain « sert » : jauge sous PET.FULL et au moins la moitié du gain y entre */
export function fits(value, gain) {
  const v = level(value);
  return v < PET.FULL && PET.MAX - v >= num(gain, 0) / 2;
}

/* ---------- brossage, promenade, dodo, jeu : compteur du jour ----------
   v2.8 (village) : « sleep » (cabane-dodo, +forme) et « play » (aire de jeux, +joie) ; ils exigent leur bâtiment (why :
   'unbuilt') et, eux, ne se font pas jauge pleine, même gratuits (« pas d'action quand la jauge est pleine »). Les niveaux
   des bâtiments (village-data.js careBonus) ajoutent un usage gratuit par jour (niveau 2) et des gains ×1,5 (niveau 3) ; sans
   bâtiment, la règle de base (1 gratuit) : brossage et promenade restent ceux de l'accueil. Compteurs : pet.care pour
   brush et walk, profile.village.day pour sleep, play et feed. */
const KINDS = Object.freeze({
  brush: { gauge: 'joie', gain: () => PET.BRUSH.joie, price: () => PET.BRUSH.price },
  walk: { gauge: 'forme', gain: () => PET.WALK.forme, price: () => PET.WALK.price },
  sleep: { gauge: 'forme', gain: () => PET.SLEEP.forme, price: () => PET.SLEEP.price, need: true },
  play: { gauge: 'joie', gain: () => PET.PLAY.joie, price: () => PET.PLAY.price, need: true }
});
const count = v => clamp(Math.trunc(num(v, 0)), 0, 99);
export function careToday(pet, today = dayStr()) {
  const p = isObj(pet) ? pet : {};
  const c = isObj(p.care) ? p.care : null;
  if (c && c.d === today) return { brush: count(c.brush), walk: count(c.walk) };
  /* rien de compté aujourd'hui (sauvegarde d'avant la 2.4, ou compteur d'un autre jour) : l'ancienne règle a pu
     brosser ou promener aujourd'hui même — c'était alors le soin gratuit du jour */
  const bl = num(p.brushLast, 0);
  return { brush: bl > 0 && dayStr(new Date(bl)) === today ? 1 : 0, walk: p.walkDay === today ? 1 : 0 };
}
const apples = profile => Math.max(0, Math.trunc(num(isObj(profile) && isObj(profile.wallet) ? profile.wallet.apples : 0, 0)));
const petOf = profile => (isObj(profile) && isObj(profile.companion) && isObj(profile.companion.pet) ? profile.companion.pet : null);
/* combien de fois ce soin a déjà été fait aujourd'hui */
const doneToday = (profile, kind, today) => (kind === 'brush' || kind === 'walk'
  ? careToday(petOf(profile), today)[kind] : dayCount(profile, kind, today));

export function careOffer(profile, kind, today = dayStr(), now = Date.now()) {
  const K = KINDS[kind];
  const pet = petOf(profile);
  const none = why => ({ ok: false, why, kind, free: false, price: 0, full: false, missing: 0, count: 0, gain: 0 });
  if (!K || !pet) return none('unknown');
  if (K.need && !isBuilt(profile, KIND_BUILDING[kind])) return none('unbuilt');
  const bonus = careBonus(profile, kind);
  const done = doneToday(profile, kind, today);
  const free = done < bonus.free;
  const full = !fits(gaugesAt(pet, now)[K.gauge], K.gain());
  const price = free ? 0 : K.price();
  const have = apples(profile);
  const why = K.need && full ? 'full' : free ? null : full ? 'full' : have < price ? 'short' : null;
  return { ok: !why, why, kind, free, price, full, missing: why === 'short' ? price - have : 0, count: done, gain: Math.round(K.gain() * bonus.mult), mult: bonus.mult };
}
export function doCare(profile, kind, today = dayStr(), now = Date.now()) {
  const o = careOffer(profile, kind, today, now);
  if (!o.ok) return o;
  const pet = settle(petOf(profile), now);
  if (o.price) addApples(profile, -o.price);
  if (kind === 'brush' || kind === 'walk') {
    const c = careToday(pet, today);
    c[kind] = Math.min(99, c[kind] + 1);
    pet.care = { d: today, brush: c.brush, walk: c.walk };
  } else bumpDay(profile, kind, today);
  if (kind === 'brush') {
    pet.joie = Math.min(PET.MAX, pet.joie + o.gain);
    pet.brushLast = now;                                   /* champ v11, gardé (sauvegardes, anciennes versions) */
  } else if (kind === 'walk') {
    pet.forme = Math.min(PET.MAX, pet.forme + o.gain);
    pet.joie = Math.min(PET.MAX, pet.joie + Math.round(PET.WALK.joie * o.mult));
    pet.walkDay = today;                                   /* champ v11, gardé */
  } else if (kind === 'sleep') pet.forme = Math.min(PET.MAX, pet.forme + o.gain);
  else pet.joie = Math.min(PET.MAX, pet.joie + o.gain);
  return o;
}
/* compteur du jour de village.day (sleep, play, feed) : repart de zéro le lendemain */
function bumpDay(profile, kind, today) {
  const v = isObj(profile.village) ? profile.village : (profile.village = { plots: {}, lvl: {} });
  const was = isObj(v.day) && v.day.d === today ? v.day : { d: today, sleep: 0, play: 0, feed: 0 };
  v.day = { d: today, sleep: count(was.sleep), play: count(was.play), feed: count(was.feed) };
  v.day[kind] = Math.min(99, v.day[kind] + 1);
}

/* ---------- nourrir ----------
   v2.8 : la cantine (niveau 2 : 1 repas gratuit par jour ; niveau 3 : l'aliment rassasie ×1,5). La règle « ça sert »
   (fits, big, full) se juge sur le gain de base. */
export function foodOffer(profile, foodId, now = Date.now(), today = dayStr()) {
  const f = FOOD_BY_ID[foodId] || null;
  const pet = petOf(profile);
  if (!f || !pet) return { ok: false, why: 'unknown', food: f, price: f ? f.price : 0, missing: 0, free: false, gain: 0 };
  const faim = gaugesAt(pet, now).faim;
  const bonus = careBonus(profile, 'feed');
  const free = dayCount(profile, 'feed', today) < bonus.free;
  const price = free ? 0 : f.price;
  const have = apples(profile);
  const why = level(faim) >= PET.FULL ? 'full' : !fits(faim, f.faim) ? 'big' : have < price ? 'short' : null;
  return { ok: !why, why, food: f, price, missing: why === 'short' ? price - have : 0, free, gain: Math.round(f.faim * bonus.mult), mult: bonus.mult };
}
export function feed(profile, foodId, now = Date.now(), today = dayStr()) {
  const o = foodOffer(profile, foodId, now, today);
  if (!o.ok) return o;
  const pet = settle(petOf(profile), now);
  if (o.price) addApples(profile, -o.price);
  if (careBonus(profile, 'feed').free > 0) bumpDay(profile, 'feed', today);
  pet.faim = Math.min(PET.MAX, pet.faim + o.gain);
  pet.joie = Math.min(PET.MAX, pet.joie + (o.food.joie || 0));
  return o;
}
