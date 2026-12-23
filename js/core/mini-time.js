/* ============ TEMPS PASSÉ DANS LES MINI-JEUX (v2.9.4, décision du parent du 22/12/2026 : compté dans l'heure du jour) ============
   Les mini-jeux sont une autre page (jeux/koala/) : elle n'écrit jamais dans les données de Caramel, qu'une page gardée en
   mémoire par le navigateur pourrait écraser. Elle note son temps de jeu dans MINI_TIME_KEY + <id du profil>
   ({ d: jour, ms }, minijeux/koala/src/games/caramel.ts) ; au retour dans Caramel, collectMiniTime le range dans
   profile.miniPlay = { d, ms } (compté par js/core/playtime.js) et efface la note.
   v2.10 : même chemin pour la joie gagnée en jouant (MINI_JOY_KEY + id : un nombre de points), versée au compagnon.
   v2.14 : ses étoiles (MINI_STARS_KEY + id, minijeux/koala/src/games/progression.ts) sont seulement lues, pour le menu des jeux. */
import { dayStr } from './util.js';
import { cheer } from './care.js';

export const MINI_TIME_KEY = 'caramel-mini-temps:';
export const MINI_JOY_KEY = 'caramel-mini-joie:';
export const MINI_STARS_KEY = 'caramel_animal_progression_v1:';

/* → minutes rangées (tous les enfants) ; une note illisible ou d'un autre jour est jetée */
export function collectMiniTime(store, storage = globalThis.localStorage, today = dayStr()) {
  let total = 0;
  for (const { id } of store.listProfiles()) {
    try {
      const joy = Number(storage.getItem(MINI_JOY_KEY + id));
      if (joy > 0) {
        storage.removeItem(MINI_JOY_KEY + id);
        store.mutateProfile(p => { cheer(p, Math.min(100, joy)); }, id);
      }
    } catch (_) { /* stockage refusé : la joie attendra */ }
    let note = null;
    try {
      const raw = storage.getItem(MINI_TIME_KEY + id);
      if (raw === null) continue;
      storage.removeItem(MINI_TIME_KEY + id);
      note = JSON.parse(raw);
    } catch (_) { continue; }
    const ms = note && note.d === today ? Number(note.ms) : 0;
    if (!(ms > 0) || !Number.isFinite(ms)) continue;
    store.mutateProfile(p => {
      const had = p.miniPlay && p.miniPlay.d === today ? Number(p.miniPlay.ms) || 0 : 0;
      p.miniPlay = { d: today, ms: had + ms };
    }, id);
    total += ms / 60000;
  }
  return total;
}

/* étoiles gagnées par un enfant → { <id du jeu> : total de ses niveaux } ; une note absente ou abîmée ne compte pas */
export function miniStars(id, storage) {
  const out = {};
  const n = v => Math.min(3, Math.max(0, Math.floor(Number(v)) || 0));
  try {
    const note = JSON.parse((storage || globalThis.localStorage).getItem(MINI_STARS_KEY + id));
    for (const [game, r] of Object.entries(note.animals)) {
      if (!r) continue;
      out[game] = Math.max(n(r.stars), (Array.isArray(r.levelStars) ? r.levelStars : []).reduce((sum, v) => sum + n(v), 0));
    }
  } catch (_) { /* pas encore joué, ou stockage refusé */ }
  return out;
}
