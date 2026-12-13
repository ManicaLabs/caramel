/* ============ VILLAGE : TERRAINS, CONSTRUCTION, AMÉLIORATION (v2.8) ============
   Module pur (aucun accès au navigateur), testé par tests/village.test.mjs. Catalogue, prix et seuils : js/content/village-data.js.
   Les pommes appartiennent au profil (jamais sous 0 : economy.addApples). build et upgrade modifient le profil reçu :
   à appeler dans store.mutateProfile.
   API : plotStates(profil) → [{ id, open, need, left, building }] · buildable(profil) → ids encore à construire ·
     buildOffer(profil, terrain, bâtiment) → { ok, why: null | 'unknown' | 'locked' | 'taken' | 'built' | 'short', price, missing } ·
     build(profil, terrain, bâtiment) → idem, appliqué si ok · upgradeOffer(profil, bâtiment) → { ok, why: null | 'unknown'
     | 'unbuilt' | 'max' | 'short', level, next, price, missing } · upgrade(profil, bâtiment) → idem, appliqué si ok. */

import { addApples } from './economy.js';
import { normVillage } from './profiles.js';
import {
  BUILDINGS, BUILD_IDS, PLOT_IDS, PLOT_MINUTES, MAX_LEVEL, isBuildId, isPlotId, plotsOf, levelOf, isBuilt, plotsOpen, upgradePrice
} from '../content/village-data.js';

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const apples = p => Math.max(0, Math.trunc(Number(isObj(p) && isObj(p.wallet) ? p.wallet.apples : 0)) || 0);
const minutesOf = p => Math.max(0, Number(isObj(p) && isObj(p.companion) ? p.companion.minutes : 0) || 0);

/* état de chaque terrain : ouvert ou non (minutes d'apprentissage), bâtiment posé, minutes qui manquent */
export function plotStates(profile) {
  const m = minutesOf(profile);
  const open = plotsOpen(m);
  const pl = plotsOf(profile);
  return PLOT_IDS.map(id => ({
    id, open: open.includes(id), need: PLOT_MINUTES[id], left: Math.max(0, Math.ceil(PLOT_MINUTES[id] - m)),
    building: Object.prototype.hasOwnProperty.call(pl, id) && isBuildId(pl[id]) ? pl[id] : null
  }));
}
/* bâtiments pas encore construits, dans l'ordre du catalogue */
export const buildable = profile => BUILD_IDS.filter(id => !isBuilt(profile, id));

export function buildOffer(profile, plotId, buildingId) {
  const B = BUILDINGS[buildingId];
  const price = B && !B.fixed ? B.price : 0;
  const no = why => ({ ok: false, why, price, missing: 0 });
  if (!isPlotId(plotId) || !isBuildId(buildingId)) return no('unknown');
  const st = plotStates(profile).find(s => s.id === plotId);
  if (!st.open) return no('locked');
  if (st.building) return no('taken');
  if (isBuilt(profile, buildingId)) return no('built');
  const have = apples(profile);
  return have < price ? { ok: false, why: 'short', price, missing: price - have } : { ok: true, why: null, price, missing: 0 };
}
export function build(profile, plotId, buildingId) {
  const o = buildOffer(profile, plotId, buildingId);
  if (!o.ok) return o;
  addApples(profile, -o.price);
  const v = profile.village = normVillage(profile.village);
  v.plots[plotId] = buildingId;
  v.lvl[buildingId] = 1;
  return o;
}

export function upgradeOffer(profile, buildingId) {
  const level = levelOf(profile, buildingId);
  const known = !!BUILDINGS[buildingId];
  const next = level + 1;
  const no = why => ({ ok: false, why, level, next: null, price: 0, missing: 0 });
  if (!known) return no('unknown');
  if (!level) return no('unbuilt');
  if (level >= MAX_LEVEL) return no('max');
  const price = upgradePrice(buildingId, next);
  const have = apples(profile);
  return have < price ? { ok: false, why: 'short', level, next, price, missing: price - have } : { ok: true, why: null, level, next, price, missing: 0 };
}
export function upgrade(profile, buildingId) {
  const o = upgradeOffer(profile, buildingId);
  if (!o.ok) return o;
  addApples(profile, -o.price);
  const v = profile.village = normVillage(profile.village);
  v.lvl[buildingId] = o.next;
  return o;
}
