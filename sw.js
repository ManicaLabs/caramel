/* ============ CARAMEL 2 · SERVICE WORKER (contrat §8.4, CDC §13.4) ============
   - Cache versionné caramel-<VERSION>, pré-rempli avec ASSETS (liste générée : node tools/precache.mjs).
   - install (v2.20) : seuls les fichiers changés sont téléchargés ; ceux de la version d'avant (ou d'une installation
     coupée en route) dont l'empreinte est la même sont repris. La page suit l'avancée (message PROGRESS) sur l'écran de
     chargement : js/core/update.js. skipWaiting() immédiat SEULEMENT si le cache v11 'caramel-shell-v1' existe
     (la v11 n'a pas de bandeau de mise à jour : on bascule tout de suite) ; sinon la nouvelle version attend
     le message SKIP_WAITING de la page (écran de chargement, appli en arrière-plan ou bandeau « Nouvelle version »).
   - activate : supprime les caches caramel-* obsolètes — JAMAIS 'vosk-model-v1' (modèle de 42 Mo, v2.2.4), 'vosk-lib-v1'
     ni 'caramel-voix-v1' (voix enregistrée du compagnon, v2.2.2) ; 'piper-tts-v1' (voix fluide, ≈ 45 Mo : modèle
     models/piper/, onnxruntime-web et piper-phonemize de jsDelivr, rempli par la page : js/core/piper-tts.js) ne commence
     pas par « caramel- » : jamais touché. Ni le modèle ni le moteur ne sont dans le précache (seuls les petits modules
     js/core/piper-*.js et voice-fluid.js le sont, comme tout js/).
   - fetch : GET de même origine hors /models/ (le modèle a son propre cache) ; navigation vers l'appli →
     index.html du cache, puis réseau ; (v2.2.4) navigation vers les pages publiques pages/*.html (confidentialité,
     aide, mentions légales, licences : précachées) → cache d'abord, puis réseau, pour les lire hors ligne ; autres
     pages (bancs d'essai…) : réseau ; autres ressources : cache d'abord, puis réseau ;
     vosk.js (jsDelivr) gardé dans 'vosk-lib-v1' pour la lecture hors ligne ;
     clips de la voix (audio/voix/*.mp3?v=<empreinte>, ≈ 1,8 Mo, HORS précache) : cache dédié 'caramel-voix-v1',
     rempli à la première écoute (et en tâche de fond par la page, js/core/voice-clips.js) ; hors ligne, un clip
     absent répond 503 et la page passe à la voix du téléphone.
   - Rappels quotidiens (periodicsync 'caramel-daily', enregistré par js/core/notifs.js) et notificationclick. */

/* ASSETS:START */
const VERSION = '2.26.0';
const ASSETS = {
  'index.html': 'ee2996782d312d66',
  'manifest.webmanifest': 'a04e19e114a5b0de',
  'favicon-32.png': 'c1c0da5ec78765d6',
  'icon-192.png': '5fe589d49344336a',
  'icon.svg': '299810533fbb9440',
  'fonts/andika-400.woff2': 'dd6bb7266c94cd2f',
  'fonts/andika-700.woff2': '61c90acb5f966627',
  'fonts/fredoka-500.woff2': '8d1b82d3b3338ee1',
  'fonts/fredoka-600.woff2': '65fad5ed82ed5179',
  'fonts/fredoka-700.woff2': '1d0e9fcce1e4e7d2',
  'css/base.css': 'db78e2b75fcec96b',
  'css/games/boite.css': 'f5d3ca76967446bc',
  'css/games/cameleon.css': '491c969e3f8bbe62',
  'css/games/carnet.css': '79d805e83ae6a79c',
  'css/games/cerfs.css': 'fcabd3ef35d7b8d5',
  'css/games/cloture.css': 'f953e90804daa2d1',
  'css/games/course.css': '1e0e4dbd898b90f7',
  'css/games/detective.css': 'b39faf1dbdb6499b',
  'css/games/dictee.css': '5369bc3fa19f16dc',
  'css/games/envolees.css': '03982282c3d361e4',
  'css/games/epicerie.css': '6b36bb8dbdcba8b3',
  'css/games/exercice.css': 'cc92b81b528a5767',
  'css/games/formes.css': 'be9cb6a02e26465c',
  'css/games/horloge.css': '3d342d3e46be90fa',
  'css/games/jardin.css': '1b6ec288bbc77e3a',
  'css/games/marche.css': 'd79b06fc0b6353a8',
  'css/games/mesures.css': '566ba8fff3fa4dc4',
  'css/games/missions.css': '8eb85855ebddb2ee',
  'css/games/operations.css': '05c6ebaa158fa1cb',
  'css/games/orchestre.css': '24edf122620339da',
  'css/games/pommes.css': '5ae057ce9d3b0724',
  'css/games/radio.css': '938250c90cb40114',
  'css/games/riviere.css': 'a30445901ea5650f',
  'css/games/tables.css': '1769f965690d7361',
  'css/games/train.css': '6a2138b23c68c2b5',
  'css/motion.css': '72d40f8eef3789d0',
  'css/themes.css': '44be88694ed0eada',
  'css/ui/backup.css': '78657a14eeabfafe',
  'css/ui/balade.css': 'f1c7374dd60fa66e',
  'css/ui/battle.css': '838857a9e1504df1',
  'css/ui/companion.css': '13422d2478ddc6b6',
  'css/ui/duel.css': '121d810df83933f7',
  'css/ui/famille.css': 'b4b5f626b3206a9b',
  'css/ui/game.css': 'ce7db1d6f67f8441',
  'css/ui/home.css': 'c781f270175e219b',
  'css/ui/import.css': '97a5da96c451a8d8',
  'css/ui/install.css': '9dde0c93d8a84397',
  'css/ui/kit.css': '22f390063fe5568d',
  'css/ui/mount.css': '40346beed02ba94e',
  'css/ui/move.css': 'd5dd36314cb8601c',
  'css/ui/onboarding.css': 'f1470b75411a4065',
  'css/ui/parents.css': '8a82f7fcd86eab83',
  'css/ui/preload.css': '3f79dc3995a7f130',
  'css/ui/profiles.css': 'f28c9428862fc3bd',
  'css/ui/progres.css': '041a0054822b02b7',
  'css/ui/radar.css': '528927c47732c41d',
  'css/ui/shell.css': '85f0e619472cfcf1',
  'css/ui/village.css': '7125b610a512b99c',
  'css/ui/voice-answer.css': '6f37c910e76e31c2',
  'js/content/calendar.js': '47617a6de90653fa',
  'js/content/companion-data.js': '599aa3ed9a219765',
  'js/content/cries.js': '08dbfbb83a669b47',
  'js/content/fr/accord-gn.js': '2e65812467feb7ba',
  'js/content/fr/classes.js': '0888d3d7b4eef507',
  'js/content/fr/comp-ecrit.js': 'cf3db251825f3295',
  'js/content/fr/comp-oral.js': 'f15dab51a9af833e',
  'js/content/fr/conjug.js': '5dd1ec35ca911d22',
  'js/content/fr/constituants.js': '70da9d12b796cbab',
  'js/content/fr/dictee.js': '5394325a0bad7ed9',
  'js/content/fr/mots-1.js': '47a449e8c94ac63f',
  'js/content/fr/mots-2.js': '9437e6a5f432ce6f',
  'js/content/fr/mots-3.js': '7636ec2c0bbd530a',
  'js/content/fr/ortho.js': 'af155dcb0f2c5095',
  'js/content/fr/paires.js': 'efc6ad0b9b95a4fc',
  'js/content/fr/paroles.js': '363d8132c74eca8d',
  'js/content/fr/phrases.js': '9c580bf6f7115f54',
  'js/content/fr/sons.js': '60862f26d4ff772a',
  'js/content/fr/textes-1.js': 'a9eae74ccc082248',
  'js/content/fr/textes-2.js': 'ff2f07f306583554',
  'js/content/fr/textes-3.js': 'b8a2397a7412b0b0',
  'js/content/fr/verbs.js': 'f356113b08055f98',
  'js/content/fr/vocab-2.js': '17d07bbeaab5ab29',
  'js/content/fr/vocab.js': 'fedfad56f31c97fc',
  'js/content/index.js': 'c7b165ab45959c77',
  'js/content/library-fr.js': '2d9fb1b1172d3a5a',
  'js/content/maths/denombrer.js': 'be6bdf6633547da2',
  'js/content/maths/donnees.js': '7d65fd283f295f31',
  'js/content/maths/faits.js': '7c8ec5783c66f57f',
  'js/content/maths/geo-figures.js': 'c113f2825f8bb2bd',
  'js/content/maths/geo.js': '2b1e416e8c85ac49',
  'js/content/maths/ligne.js': '75cf1e27b8483325',
  'js/content/maths/mesures.js': '040f2171cedbcc0b',
  'js/content/maths/monnaie.js': '01ad25f7614f8ed6',
  'js/content/maths/nombres.js': '5fde93d8121137f1',
  'js/content/maths/operations.js': 'e123f2b29e7ffc3d',
  'js/content/maths/problemes.js': '1554a6e8464ed40f',
  'js/content/maths/procedures.js': 'ceb178b12e5235f1',
  'js/content/maths/repres.js': '7e37867005ac913d',
  'js/content/maths/temps.js': 'c2f6aa9fd030d9ad',
  'js/content/poems.js': '8d8253f90b039579',
  'js/content/stories/cm2.js': '134ed777e249495f',
  'js/content/stories/index.js': '9702c560bd2580ff',
  'js/content/stories/legacy.js': '7bd273d680d8a1ed',
  'js/content/stories/questions.js': '56ff9d249e132be8',
  'js/content/village-data.js': 'f450b4bb879e8f15',
  'js/content/voice-lines.js': 'ce3aebd3842fd355',
  'js/content/voice-manifest.js': 'a0babfe9e109161e',
  'js/core/adaptive.js': 'f6bf2859f0de2aa5',
  'js/core/audio.js': '583b0c2bfc93e93a',
  'js/core/axes.js': '26979e69044ea09b',
  'js/core/battle-voice.js': '019416c0ca5d39b9',
  'js/core/care.js': '711d9ea436919b94',
  'js/core/debuglog.js': '5e424d9f98e86c95',
  'js/core/dictee.js': 'daa57d2d222c5253',
  'js/core/duel.js': 'fa365c580f4226c6',
  'js/core/economy.js': '9f3a823586598282',
  'js/core/family.js': '5ec89085fdd7dd14',
  'js/core/install.js': 'e013bb5c0bc22817',
  'js/core/leitner.js': '5679e0ffbe130cff',
  'js/core/levels.js': '266bee83370dcc41',
  'js/core/lexicon.js': 'eb575357b4b5e956',
  'js/core/library.js': 'a0b9a760cbe2726c',
  'js/core/manche.js': '6651163f4ec65dea',
  'js/core/mic-worklet.js': 'b764b064c4ce36c5',
  'js/core/migrate.js': '78daedd244d703d5',
  'js/core/mini-time.js': '80fb18bde47ee926',
  'js/core/motion.js': '658e15e0e8c6300f',
  'js/core/move.js': '4ecd2091a0d3503c',
  'js/core/notifs.js': '003d732b75336c45',
  'js/core/numbers-fr.js': '50cdf2efeac11c02',
  'js/core/piper-engine.js': '5f5d85a6f018f71f',
  'js/core/piper-tts.js': '4f799678687eb2d9',
  'js/core/piper-worker.js': 'a640798a9badea98',
  'js/core/playtime.js': '73fa66bfe289b2dc',
  'js/core/preload.js': '6a15f89e8a78a744',
  'js/core/profiles.js': '8a98112a6e351f7e',
  'js/core/radar-model.js': '6592a38a19191287',
  'js/core/rng.js': '4804889a55f3cb86',
  'js/core/session.js': '0ca623bd51e45e46',
  'js/core/speech.js': 'a270d0dad77500d9',
  'js/core/store.js': '8254dab4b0ceb702',
  'js/core/themes.js': '76064bce5221b45f',
  'js/core/tts.js': '16262ea07980a49b',
  'js/core/update.js': 'acecdf0a473cabdf',
  'js/core/util.js': 'cd5fd7b38895611a',
  'js/core/village.js': '09ede32ba1271043',
  'js/core/voice-choice.js': '7a665cb3c5b6d256',
  'js/core/voice-clips.js': '1b372978eee02853',
  'js/core/voice-fluid.js': '1c050eca35a03099',
  'js/games/boite.js': 'cf472b20e14ec13d',
  'js/games/cameleon.js': 'a81ce1e8a4b39b38',
  'js/games/carnet.js': '533fff9a0aca35fe',
  'js/games/cerfs.js': 'c085709e67e5c2ed',
  'js/games/cloture-logic.js': 'a24247e03ebfbcd0',
  'js/games/cloture.js': '6d5bdd4ad18a738f',
  'js/games/course-engine.js': 'a3eadd06fe423b52',
  'js/games/course.js': '2258ef4ed84136d5',
  'js/games/detective.js': '02ee230e70900256',
  'js/games/dictee.js': 'a2b0776cadb6f5b0',
  'js/games/envolees.js': '19444353a5e7e994',
  'js/games/epicerie.js': '987f5caa99e855fe',
  'js/games/exercice.js': '8feadba80997bc67',
  'js/games/formes.js': '0a2696bd79970985',
  'js/games/horloge.js': '1017afbf4a5034ae',
  'js/games/index.js': '0db127a13d57d53d',
  'js/games/jardin.js': '8c05f4e96b669959',
  'js/games/marche.js': '87866dd05f1e195b',
  'js/games/mesures.js': '058be885f4a3a09b',
  'js/games/missions-logic.js': '06b8b7fa751c5d07',
  'js/games/missions.js': 'ac4ce122d6727d8e',
  'js/games/operations-logic.js': '6b943a2333ca5702',
  'js/games/operations.js': 'ba2620863de35e65',
  'js/games/orchestre-logic.js': '6d915edbc06dee11',
  'js/games/orchestre-voice.js': '362dd71b93a863f1',
  'js/games/orchestre.js': '4af3714999277213',
  'js/games/pommes-logic.js': '5fed4d09f1d706c3',
  'js/games/pommes.js': 'fb51e157f02f1653',
  'js/games/radio.js': 'a9c158571fded620',
  'js/games/riviere.js': 'c118b37a758b451e',
  'js/games/scene.js': '4a736b52bbbbecb0',
  'js/games/tables-logic.js': '5bd3d42a2d2791c6',
  'js/games/tables.js': 'ac94b16e29b0e0ad',
  'js/games/train.js': '61881eb6e7d54989',
  'js/main.js': '445a0af9fc12a7fa',
  'js/router.js': 'b820001b50a440e7',
  'js/ui/accessories.js': '48f7b154f87760f7',
  'js/ui/backup.js': '8325272706d7a789',
  'js/ui/balade.js': '42de726d2c037971',
  'js/ui/battle.js': '60fa077f73832145',
  'js/ui/companion-life.js': 'f7370da4f9cede7e',
  'js/ui/companion.js': '299a06ff522b6160',
  'js/ui/diag.js': 'ea3ffc5a4f024931',
  'js/ui/dictee-parents.js': 'f72475fe170bd663',
  'js/ui/duel.js': '21576ea207dd16cd',
  'js/ui/famille.js': 'c73b4f5d6fc65dc2',
  'js/ui/game-art.js': 'e4ea620d5db43181',
  'js/ui/game-ctx.js': '1fe3ca5c6c5fda7d',
  'js/ui/game-header.js': 'db889d6f39edf349',
  'js/ui/game-shell.js': 'eccf5e639cbd9122',
  'js/ui/home.js': 'b301e2962ac344ad',
  'js/ui/import-eval.js': '0a174acb93c17e4e',
  'js/ui/install.js': 'efcf6755b59caee0',
  'js/ui/kit.js': '9b6ec2f7d11b2964',
  'js/ui/library-parents.js': '46c72a179d1f8e51',
  'js/ui/mount-svg.js': '176dc022f422cb63',
  'js/ui/move.js': 'ed6d267c5804a9a9',
  'js/ui/onboarding.js': '9fa50840c87ce6d5',
  'js/ui/parents.js': 'fe7771a771afe036',
  'js/ui/play-limit.js': '850abc8d15589bf1',
  'js/ui/poems-parents.js': 'fd051487a8e96eae',
  'js/ui/preload.js': 'c3ee8b9063240fc1',
  'js/ui/profiles.js': '0354c0871efa8729',
  'js/ui/progres.js': 'b9832712bc302019',
  'js/ui/radar-detect-worker.js': '65151411fe2c629a',
  'js/ui/radar-detect.js': '6aec653110ff136c',
  'js/ui/radar.js': 'f185c5dad74d23c7',
  'js/ui/sound-toggle.js': '54359264974dd993',
  'js/ui/species/croc.js': '177a95332ee2242c',
  'js/ui/species/flamingo.js': '9709bfea76127e68',
  'js/ui/species/giraffe.js': 'eb16f3bd6766af1c',
  'js/ui/species/guinea.js': 'f9565f77452920e6',
  'js/ui/species/hippo.js': 'b7b5c3b01595469d',
  'js/ui/species/kangaroo.js': 'ba5810fab72872f1',
  'js/ui/species/panda.js': '816455ac60f4919c',
  'js/ui/species/rabbit.js': '246eb39475f24841',
  'js/ui/species/redpanda.js': '657dfcb55ce1ae2f',
  'js/ui/species/snake.js': '373f96939e7aba34',
  'js/ui/species/tiger.js': '9e511f7324a6c3c7',
  'js/ui/species/wolf.js': '0befb147c67f86be',
  'js/ui/theme-picker.js': 'f76a445827847510',
  'js/ui/village-art.js': '5d9ff798c07e31d9',
  'js/ui/village-land.js': '9052c0b13c9a993e',
  'js/ui/village-plan.js': 'd829c6fdf22205e6',
  'js/ui/village-sheets.js': 'aec27f52784016a5',
  'js/ui/village.js': 'cb5bef9bdb7bee42',
  'js/ui/voice-answer.js': '9f8ebb6fb9a27d4d',
  'js/ui/voice-fluid.js': '29b157e557a39638',
  'js/ui/voice.js': '78bc74bc68f9b08f',
  'js/ui/wipe.js': '58e61e3aa3f650cb',
  'pages/aide.html': 'f03ae46fb4d774b6',
  'pages/confidentialite.html': '6bd4a25cad11ea27',
  'pages/licences.html': 'a0cd6fe8332b2ab3',
  'pages/mentions-legales.html': '19f1aaead7e8fac7',
  'pages/pages.css': 'aeffaad7612869ae',
  'pages/pages.js': '4345d0385c96d82c'
};
/* ASSETS:END */

const CACHE = 'caramel-' + VERSION;
const LEGACY_CACHE = 'caramel-shell-v1';     /* cache de la v11 */
const MODEL_CACHE = 'vosk-model-v1';         /* modèle Vosk, rempli par la page (js/core/speech.js) */
const LIB_CACHE = 'vosk-lib-v1';             /* bibliothèque vosk-browser */
const VOICE_CACHE = 'caramel-voix-v1';       /* voix enregistrée du compagnon (clips MP3 versionnés par ?v=) */
const KEEP = [MODEL_CACHE, LIB_CACHE, VOICE_CACHE];   /* jamais supprimés, quelle que soit la version */
const VOSK_LIB = 'https://cdn.jsdelivr.net/npm/vosk-browser@0.0.8/dist/vosk.js';
const SHELL_URL = new URL('index.html', self.location).href;

const MSGS = [
  'Ton compagnon s’ennuie sans toi 🐴 Une petite balade\u202f?',
  'Ta balade du jour t’attend 🌟 Quelques minutes suffisent\u202f!',
  'Zip le papillon s’entraîne déjà… 🦋 Tu viens lire avec lui\u202f?',
  'Cinq minutes ensemble, et ton compagnon est tout content 🍎',
  'Une histoire, quelques tables, et hop\u202f! On y va\u202f? 🎻',
  'Tes pommes 🍎 et tes étoiles ⭐ t’attendent au ranch\u202f!',
  'Un petit jeu au ranch aujourd’hui\u202f? Ton compagnon t’attend 🎁'
];

const isObsolete = key => key.startsWith('caramel-') && key !== CACHE && !KEEP.includes(key);

/* même empreinte que tools/precache.mjs (mark) */
async function mark(res) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', await res.arrayBuffer()));
  return Array.from(d.slice(0, 8), b => b.toString(16).padStart(2, '0')).join('');
}
/* fichier inchangé dans un cache déjà là → rangé dans celui de cette version ; faux : à télécharger */
async function reuse(cache, olds, url, want) {
  for (const old of olds) {
    try {
      const hit = await old.match(url);
      if (!hit || await mark(hit.clone()) !== want) continue;
      if (old !== cache) await cache.put(url, hit);
      return true;
    } catch (_) {}
  }
  return false;
}
/* part : de 0 à 1 (les fichiers repris comptent pour .3, les téléchargements pour .7) */
async function tellPages(part) {
  try {
    for (const c of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) c.postMessage({ type: 'PROGRESS', part });
  } catch (_) {}
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const olds = await Promise.all((await caches.keys()).filter(isObsolete).map(k => caches.open(k)));
    const cache = await caches.open(CACHE), all = Object.entries(ASSETS), todo = [];
    let seen = 0, done = 0;
    await Promise.all(all.map(async ([name, want]) => {
      const url = new URL(name, self.location).href;
      if (!await reuse(cache, [cache, ...olds], url, want)) todo.push([url, want]);
      if (++seen % 20 === 0) tellPages(.3 * seen / all.length);
    }));
    await Promise.all(todo.map(async ([url, want]) => {
      /* cache: 'reload' et ?v= : jamais une copie périmée, ni du navigateur (max-age 10 min) ni du réseau de GitHub Pages */
      const res = await fetch(new Request(url + '?v=' + want, { cache: 'reload' }));
      if (!res.ok) throw new TypeError('précache : ' + url);
      await cache.put(url, res);
      tellPages(.3 + .7 * ++done / todo.length);
    }));
    if (await caches.has(LEGACY_CACHE)) await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(isObsolete).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

/* la coquille de l'appli : la racine de la portée ou index.html (pas les autres pages, ex. bancs d'essai) */
function isShell(url) {
  const base = new URL(self.registration.scope).pathname;
  return url.pathname === base || url.pathname === base + 'index.html';
}

/* v2.2.4 : pages publiques de pages/ (précachées : lisibles hors ligne depuis l'espace parents) */
function isInfoPage(url) {
  const base = new URL(self.registration.scope).pathname;
  return url.pathname.startsWith(base + 'pages/') && url.pathname.endsWith('.html');
}

async function shell(req) {
  try {
    const hit = await (await caches.open(CACHE)).match(SHELL_URL);
    if (hit) return hit;
  } catch (_) {}
  try { return await fetch(req); } catch (_) {}
  return new Response('<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>Caramel</title><p style="font-family:system-ui,sans-serif;text-align:center;margin:30vh 20px 0;color:#5b3a29;font-size:1.2rem">' +
    '🐴 Caramel n’arrive pas à se charger hors ligne. Reconnecte-toi, puis réessaie.</p></html>',
  { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

/* v2.9.4 : mini-jeux des animaux (jeux/koala/, environ 1 Mo, hors ASSETS pour ne pas retarder l'installation) : gardés à
   l'ouverture suivante de l'appli, en arrière-plan, pour jouer sans internet. La page est la même pour tous les jeux
   (?game=…) : gardée sans ses paramètres, et en dernier (page présente = tout est là). */
const MINI_URL = new URL('jeux/koala/index.html', self.location).href;
const isMiniPage = url => url.origin + url.pathname === MINI_URL;
let keepingMini = null;
function keepMiniGames() {
  if (!keepingMini) keepingMini = (async () => {
    const cache = await caches.open(CACHE);
    if (await cache.match(MINI_URL)) return;
    const get = async u => { const r = await fetch(u, { cache: 'reload' }); if (!r.ok) throw new Error(u); return r; };
    const page = await get(MINI_URL);
    const seen = new Set(), todo = [await page.clone().text()];
    while (todo.length) {
      for (const [name] of todo.pop().matchAll(/[\w-]+-[\w-]{8}\.(?:js|css|woff2|webp)\b/g)) {
        if (seen.has(name)) continue;
        seen.add(name);
        const u = new URL('assets/' + name, MINI_URL).href;
        const res = await get(u);
        if (/\.(js|css)$/.test(name)) todo.push(await res.clone().text());
        await cache.put(u, res);
      }
    }
    await cache.put(MINI_URL, page);
  })().catch(() => { keepingMini = null; });               /* hors ligne ou fichier absent : on réessaie à la prochaine ouverture */
  return keepingMini;
}
async function miniPage() {
  try { const hit = await (await caches.open(CACHE)).match(MINI_URL); if (hit) return hit; } catch (_) {}
  return fetch(MINI_URL);
}

async function fromCache(e) {
  const req = e.request;
  let cache = null;
  try {
    cache = await caches.open(CACHE);
    const hit = await cache.match(req);
    if (hit) return hit;
  } catch (_) {}
  const res = await fetch(req);
  if (cache && res && res.ok && res.type === 'basic') e.waitUntil(cache.put(req, res.clone()).catch(() => {}));
  return res;
}

/* clip de la voix : cache dédié d'abord (l'URL porte l'empreinte du texte : une nouvelle version est un autre clip),
   puis réseau ; seule une réponse complète (200) est gardée ; hors ligne → 503 (la page prend la voix du téléphone) */
async function voiceClip(e) {
  const req = e.request;
  let cache = null;
  try {
    cache = await caches.open(VOICE_CACHE);
    const hit = await cache.match(req);
    if (hit) return hit;
  } catch (_) {}
  try {
    const res = await fetch(req);
    if (cache && res && res.status === 200 && res.type === 'basic') e.waitUntil(cache.put(req, res.clone()).catch(() => {}));
    return res;
  } catch (_) {
    return new Response('', { status: 503, statusText: 'hors ligne' });
  }
}

async function voskLib(e) {
  let cache = null;
  try {
    cache = await caches.open(LIB_CACHE);
    const hit = await cache.match(VOSK_LIB);
    if (hit) return hit;
  } catch (_) {}
  try {
    /* requête CORS (jsDelivr l'autorise) : on connaît le vrai statut avant de mettre en cache */
    const res = await fetch(VOSK_LIB, { mode: 'cors', credentials: 'omit' });
    if (cache && res.ok) e.waitUntil(cache.put(VOSK_LIB, res.clone()).catch(() => {}));
    return res;
  } catch (_) {
    return fetch(e.request);
  }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (_) { return; }
  if (url.href === VOSK_LIB) { e.respondWith(voskLib(e)); return; }
  if (url.origin !== location.origin) return;
  if (url.pathname.includes('/models/')) return; /* le gros modele a deja son propre cache */
  if (url.pathname.includes('/audio/voix/')) { e.respondWith(voiceClip(e)); return; }
  if (req.mode === 'navigate') {
    if (isShell(url)) { e.respondWith(shell(req)); e.waitUntil(keepMiniGames()); }
    else if (isMiniPage(url)) e.respondWith(miniPage());
    else if (isInfoPage(url)) e.respondWith(fromCache(e));
    return;
  }
  e.respondWith(fromCache(e));
});

self.addEventListener('periodicsync', e => {
  if (e.tag === 'caramel-daily') {
    e.waitUntil(self.registration.showNotification('Caramel 🐴', {
      body: MSGS[new Date().getDate() % MSGS.length],
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      tag: 'caramel-daily'
    }));
  }
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if ('focus' in c) return c.focus(); }
    return clients.openWindow('./');
  }));
});
