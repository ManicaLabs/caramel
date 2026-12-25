/* ============ DÉROULÉ COMMUN DES JEUX D'EXERCICES (v2.15) ============
   Un exercice par écran, une action à la fois (CDC §1 principe 7). Un jeu ne fournit que sa SCÈNE (décor, dessin de la
   question, petites vies) ; le reste est ici, pareil partout :
     - la consigne, écrite et dite, puis la réponse ;
     - juste : la scène réagit, 🍎 vers le compteur, l'exercice suivant arrive tout seul (toucher l'écran = tout de suite) ;
     - 1re erreur : secousse douce, indice, nouvel essai (🌱 « Pas encore appris » quand la coquille le propose) ;
     - 2e erreur : la réponse montrée et expliquée → « J’ai compris ✓ » ;
     - notion jamais vue (ctx.exemple) : « Regarde l’exemple. », une autre question résolue sous ses yeux → « À moi ! » ;
     - joker 💡 : l'indice avant de répondre ; item.assist (filet de sécurité) : l'indice d'emblée et un choix de moins.
   defineGame({ id, title, icon, axes, css }, createScene) → module de jeu (contrat §7).
   Réponse, selon item.ui :
     'choix'            grille de boutons (scene.label(choix, c) en change le dessin)
     'wagon', 'phrase'  toucher un morceau de la scène (api.onSlot(rang)) ; answer = le rang
     'tuiles'           toucher data.tuiles dans l'ordre : elles remplissent les cases de la scène (c.placed : rang de tuile ou null)
     'pave'             taper un nombre ; scene.box(el, c) → true si la scène prend chez elle la case de la réponse
     'geste'            manipuler la scène (colorier, préparer, toucher plusieurs mots) : scene.valeur(c) → la réponse ('' ou null : rien à
                        vérifier), envoyée par « C'est prêt ✓ » ; sans scene.valeur(c), la scène l'envoie elle-même : api.repond(v).
                        scene.pose?(c) → un nœud au-dessus du bouton (ce qu'on peut prendre). Rien ne bouge si !api.actif()
   createScene(api) → { el, target? (ce qui fête la réussite), show(c), done(c), fill?(c, rang), hint?(c), miss?(c, réponse), label?(choix, c),
       cols?(c) → colonnes de la grille, rich?(texte) → nœuds de la consigne, box?(el, c), opts?() → options du générateur,
       intro?(c, consigne) → Promise | null (à écouter AVANT la question ; consigne(texte) écrit celle de ce moment), leave?() → ms, destroy?() }
     api = { ctx, F, say, hush, reduced, later, onSlot, replay, actif, repond } ; done(c) : la bonne réponse est en place (trouvée ou montrée)
   c = { item, choices, placed, tries, hinted, muet (aucune voix possible), nommer (les choix sont lus), grid, pave, pret (bouton ✓),
         suite (la vraie question, quand celle-ci n'est qu'un exemple : elle ne compte pas),
         state: 'intro' | 'ask' | 'done' | 'learn' }
   Phrases dites (item.say, hintSay, explainSay, rightSay) : chaîne = consigne (selon le réglage « Lire les consignes ») ;
   { t, c: true } = le contenu de l'exercice, dit dès que les sons sont activés. Sans hintSay, explainSay ni say : hint, explain et
   prompt sont dits tels quels (banques de la v2.16). */

import { h, clear, frTypo, parseNum } from '../core/util.js';
import { GAME_BY_ID, axesOf } from './index.js';

const NEXT_MIN_MS = 1500, NEXT_MAX_MS = 8000;   /* juste → suivant : la phrase dite, ni trop tôt ni trop tard */
const BACK_MS = 650;                            /* tuiles mal placées : visibles, puis rendues */
const CHECK_MS = 260, REVEAL_MS = 420, FINALE_MS = 700;
const RATTRAPE = 'Cette fois, tu l’as !';                    /* notion manquée plus tôt dans la partie (item.retour) */
const EXEMPLE = 'Regarde l’exemple.', EXEMPLE_MS = 1400;      /* la question seule, puis sa réponse apparaît */
const NEW_MS = 400;                             /* question tout juste arrivée : un toucher vise encore l'écran d'avant */
const READ_MS = 22, SHORT = 90;                 /* juste : temps de lecture par signe ; au-delà de 90 signes, la 1re phrase suffit */
const EARLY = ['CP', 'CE1'];                    /* petits lecteurs : la phrase de la réussite est dite aussi */
const list = x => (Array.isArray(x) ? x : x ? [x] : []);
/* à brancher sur « touchmove » là où l'on glisse (touch-action: none) : sans cela, Chrome avale un toucher donné moins de 300 ms après un glisser */
export const sansElan = e => e.preventDefault();
/* « On peut dire : « C’est le chat qui dort. » Le sujet… » → la 1re phrase, guillemet fermant compris ; un « ? » cité en route ne l'arrête pas */
export const firstSentence = s => (/^(?:«[^»]*»|[^«])*?(?:[.!?…]|«[^»]*[.!?…]\s*»)(?=\s+[\p{Lu}\d«]|\s*$)/su.exec(s) || [s])[0];
/* colonnes de la grille : n choix, le plus long de len signes */
export const colsOf = (n, len) => (len > 22 ? 1 : n === 3 ? (len > 7 ? 1 : 3) : len > 6 || (n === 4 && len > 3) ? 2 : n);

/* « faut-il », « a-t-elle » : jamais coupés en fin de ligne (« cent-soixante-quatorze », si) */
const entiers = n => (typeof n === 'string' ? n.split(/(\S+-(?:t-)?(?:ils?|elles?|on|ce|tu|nous|vous)(?![\p{L}-])\S*)/u).map((x, i) => (i % 2 ? h('span', { class: 'ex-entier' }, x) : x)) : n);

export function defineGame(meta, createScene) {
  let inst = null;
  const unmount = () => { if (inst) inst.destroy(); inst = null; };
  return {
    ...meta, css: ['css/games/exercice.css'].concat(meta.css || []),
    async mount(root, ctx) { unmount(); inst = createExercice(root, ctx, meta.id, createScene); await inst.start(); },
    unmount
  };
}

function createExercice(root, ctx, id, createScene) {
  let alive = true, ended = false, cur = null, grid = null, nextT = 0, tok = 0, turn = 0;
  const types = {};                                    /* par compétence : les deux derniers types de question */
  const timers = new Set(), M = ctx.motion;
  const safe = (fn, ...a) => { try { return fn(...a); } catch (e) { console.error(id, e); return null; } };
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (alive) safe(fn); }, Math.max(0, ms)); timers.add(t); return t; };
  const cancel = t => { clearTimeout(t); timers.delete(t); return 0; };
  const now = () => performance.now();
  const reduced = () => !!M.reduced();
  const F = s => frTypo(ctx.fill(String(s ?? '')));
  const sound = name => safe(() => ctx.audio[name]());

  /* ---------- voix ---------- */
  const talks = () => { try { return !!ctx.voice.contentOn; } catch (_) { return false; } };
  const textOf = list => F(list.map(x => (typeof x === 'string' ? x : x.t)).join(' '));
  /* line : ce que 🔁 relira (toujours la question en cours) */
  function say(list, line = list) {
    const on = ctx.voice.on, t = textOf((list || []).filter(x => on || x.c));
    return t ? Promise.resolve(safe(() => ctx.voice.say(t, { content: true, line: textOf(line) }))).catch(() => false) : Promise.resolve(false);
  }
  const hush = () => { tok++; safe(() => ctx.voice.hush()); };
  /* la question ; si elle cite déjà toutes les réponses et qu'on va les lire une par une, la consigne suffit */
  const askOf = c => {
    const { say: q, prompt: p } = c.item;
    return list(!q || (c.nommer && typeof q === 'string' && c.choices.every(x => q.includes(x.label))) ? p : q);
  };
  const dit = ch => { const t = String(ch.dit || ch.label); return { t: t.charAt(0).toUpperCase() + t.slice(1) + '.', c: true }; };
  const ligne = c => (c.nommer ? [...askOf(c), ...c.choices.map(dit)] : askOf(c));      /* 🔁 : la question, et les réponses si la voix les lit */
  /* la question (ou l'aide), puis chaque réponse, une par une (images à comparer, réponses qu'un CP ne lit pas encore) */
  async function ask(c, phrases = askOf(c)) {
    hush();
    const my = tok;
    if (!(await say(phrases, ligne(c))) || my !== tok || !c.nommer) return;
    for (const ch of c.choices) {
      const b = grid && grid.button(ch.value);
      if (b) b.classList.add('is-saying');
      const ok = await say([dit(ch)], ligne(c));
      if (b) b.classList.remove('is-saying');
      if (!ok || my !== tok) return;
    }
  }

  /* ---------- écran ---------- */
  const prompt = h('h2', { class: 'ex-ask' });
  const help = h('div', { class: 'ex-help' });
  const pad = h('div', { class: 'ex-pad' });
  /* la question attend un geste : ni sur un écran tout neuf (double appui), ni une fois la réponse partie */
  const actif = () => !!cur && cur.state === 'ask' && !cur.lock && now() - cur.t0 >= NEW_MS;
  const scene = createScene({ ctx, F, say, hush, reduced, later, onSlot, actif, repond: v => { if (cur) answer(cur, v); }, replay: () => { if (cur && cur.state === 'ask') { sound('tap'); ask(cur); } } });
  const box = h('div', { class: 'ex ex-' + id }, h('div', { class: 'ex-main' }, prompt, scene.el), h('div', { class: 'ex-side' }, help, pad));
  root.appendChild(box);
  function bubble(content, kind, icon) {
    clear(help).appendChild(ctx.kit.bubble(h('span', null, [].concat(content).flatMap(entiers)), kind, { icon }));
    return help.firstChild;
  }

  /* ---------- un exercice ---------- */
  function next() {
    if (!alive || ended) return;
    hush();
    nextT = cancel(nextT);
    if (cur && cur.pave) cur.pave.destroy();
    if (cur && cur.suite) { pose(cur.suite); return; }
    /* partie libre : les compétences du jeu dans cette classe, à tour de rôle ; balade : celle du jour (ctx.axis) */
    const axes = ctx.mode === 'balade' ? [] : axesOf(GAME_BY_ID[id], ctx.classe), muet = !talks();
    const axe = axes.length > 1 ? axes[turn++ % axes.length] : undefined, [t1, t2] = types[axe] || [];
    const opts = { ...((scene.opts && scene.opts()) || {}), ...(muet ? { muet } : {}), ...(t1 && t1 === t2 ? { lasse: t1 } : {}) };      /* jamais trois fois de suite le même, si un autre existe */
    const item = safe(() => ctx.nextItem(axe, opts));
    if (!item) { finish(); return; }
    types[axe] = [item.kind, t1];
    const montre = !scene.intro && ctx.exemple && safe(() => ctx.exemple(item));
    if (montre) pose(montre, item); else pose(item);
  }
  function pose(item, suite = null) {
    const muet = !talks();
    let choices = item.choices || null;
    if (item.assist && choices && choices.length > 2) {
      const drop = choices.findIndex(x => x.value !== item.answer);
      choices = choices.filter((x, i) => i !== drop);
    }
    /* un CP ne lit pas encore les réponses (ni un CE1 celles d'un texte entendu) : la voix les lit */
    const nommer = item.nommer ?? (item.ui === 'choix' && choices.some(x => /\p{L}{2}/u.test(x.dit || x.label))
      && (ctx.classe === 'CP' || (item.axis === 'fr.comp_oral' && ctx.classe === 'CE1')));
    const c = cur = { item, suite, choices, placed: item.ui === 'tuiles' ? item.answer.map(() => null) : null, tiles: null, grid: null, pave: null,
      tries: 0, hinted: !!item.assist, hintOn: false, muet, nommer, state: 'intro', lock: false, t0: now() };
    clear(help); clear(pad); grid = null;
    box.classList.remove('is-learn', 'is-fait');
    box.classList.toggle('is-pave', item.ui === 'pave');
    box.classList.toggle('is-geste', item.ui === 'geste');
    const first = scene.intro && safe(() => scene.intro(c, t => { prompt.textContent = F(t); }));
    if (!first) { begin(c); return; }
    Promise.resolve(first).then(() => { if (alive && cur === c && c.state === 'intro') begin(c); });
  }
  function begin(c) {
    const it = c.item;
    c.state = c.suite ? 'learn' : 'ask';
    c.t0 = now();
    clear(prompt).append(...[].concat(scene.rich ? scene.rich(F(it.prompt)) : F(it.prompt)).flatMap(entiers));
    safe(() => scene.show(c));
    input(c);
    ctx.announce((c.suite ? EXEMPLE + ' ' : '') + F(it.prompt));
    if (c.suite) { bubble(EXEMPLE, 'hint', '👀'); later(() => { if (cur === c) { fige(c); learn(c); } }, EXEMPLE_MS); return; }
    if (it.assist) hint(c, 'assist'); else ask(c);
  }
  function input(c) {
    const it = c.item;
    let btns = [];
    if (it.ui === 'choix') {
      const n = c.choices.length, len = Math.max(...c.choices.map(x => (x.mot ? 6 : String(x.label).length)));
      const cols = (scene.cols && scene.cols(c)) || colsOf(n, len);
      grid = ctx.kit.choiceGrid(c.choices.map(x => ({ label: (scene.label && scene.label(x, c)) || String(x.label), value: x.value })), { onPick: v => answer(c, v), cols });
      c.grid = grid;
      grid.el.classList.add('ex-choices');
      if (len <= 3) grid.el.classList.add('is-short');
      if (len > 22 || (cols === 1 && n > 3)) grid.el.classList.add('is-lines');
      pad.appendChild(grid.el);
      btns = grid.buttons;
    } else if (it.ui === 'tuiles') {
      btns = c.tiles = it.data.tuiles.map((t, i) => h('button', { type: 'button', class: 'ex-tile', on: { click: () => onTile(c, i) } }, (scene.tuile && scene.tuile(t)) || t));
      pad.appendChild(h('div', { class: ['ex-tiles', it.data.tuiles.some(t => t.length > 8) && 'is-longues'], role: 'group', 'aria-label': 'Tuiles' }, btns));
    } else if (it.ui === 'pave') {
      c.pave = ctx.kit.keypad({ decimal: !!it.data.decimal, maxLen: Math.max(5, String(it.answer).length + 2), onSubmit: v => answer(c, parseNum(v)) });
      if (scene.box) safe(() => scene.box(c.pave.answer, c));      /* la case de la réponse, dans la scène */
      pad.appendChild(c.pave.el);
    } else if (it.ui === 'geste') {
      const prendre = scene.pose && safe(() => scene.pose(c));
      if (prendre) pad.appendChild(prendre);
      if (scene.valeur && safe(() => scene.valeur(c)) !== undefined) {
        c.pret = h('button', { type: 'button', class: 'btn big block ex-ok ex-pret', on: { click: () => verifie(c) } }, 'C’est prêt ✓');
        pad.appendChild(c.pret);
      }
    }
    if (btns.length && !reduced()) safe(() => M.stagger(btns, b => M.enter(b, { from: 'scale', dur: 260 }), 40));
  }
  /* « C'est prêt ✓ » : rien de fait, ou rien de changé depuis l'erreur → petite secousse, pas une réponse */
  function verifie(c) {
    const v = safe(() => scene.valeur(c)) ?? '';
    if (v === '' || v === c.faux) { safe(() => M.shake(c.pret, { dist: 4, dur: 300 })); return; }
    c.faux = v;
    answer(c, v);
  }
  function answer(c, v) {
    if (cur !== c || c.state !== 'ask' || c.lock) return;
    hush();
    if (String(v) === String(c.item.answer)) right(c, v); else wrong(c, v);
  }
  /* une case de la scène touchée : c'est la réponse, ou une tuile à reprendre */
  function onSlot(i) {
    const c = cur;
    if (!c || c.state !== 'ask' || c.lock) return;
    if (c.item.ui === 'wagon' || c.item.ui === 'phrase') { answer(c, i); return; }
    if (c.placed && c.placed[i] !== null && c.placed[i] !== undefined) { sound('tap'); giveBack(c, i); scene.fill(c); }
  }
  function giveBack(c, i) {
    const b = c.tiles[c.placed[i]];
    b.classList.remove('is-used'); b.disabled = false;
    c.placed[i] = null;
  }
  function onTile(c, i) {
    const k = c.placed.indexOf(null);
    if (cur !== c || c.state !== 'ask' || c.lock || k < 0 || c.placed.includes(i)) return;
    hush();
    sound('tap');
    c.placed[k] = i;
    const b = c.tiles[i], clavier = b.matches(':focus-visible');
    b.classList.add('is-used'); b.disabled = true;
    if (clavier) c.tiles.find(t => !t.disabled)?.focus();      /* une tuile éteinte perd le focus du clavier */
    scene.fill(c, k);
    const tuiles = c.item.data.tuiles;
    if (c.placed.includes(null)) {
      const son = c.item.data.dits && c.item.data.dits[tuiles[i]];
      if (son) say([{ t: son + '.', c: true }], askOf(c));
      return;
    }
    c.lock = true;                                       /* toutes les cases sont pleines : la réponse part toute seule */
    later(() => {
      c.lock = false;
      if (c.placed.every((j, s) => tuiles[j] === c.item.answer[s])) right(c); else wrong(c);
    }, CHECK_MS);
  }

  /* ---------- juste ---------- */
  function right(c, v) {
    c.state = 'done';
    c.tDone = now();
    const it = c.item, hinted = c.hinted || c.tries > 0;
    const fb = safe(() => ctx.report(it, { correct: true, hinted, ms: Math.round(now() - c.t0), tries: c.tries + 1 })) || {};
    if (grid) { grid.mark(v, 'right'); grid.disable(); grid.dimOthers(v); }
    if (c.pave) { c.pave.setState('right'); c.pave.disable(); }
    box.classList.add('is-fait');
    safe(() => scene.done(c));
    const from = [grid && grid.button(v), c.pave && c.pave.answer, scene.target].find(x => x && x.isConnected) || scene.el;
    safe(() => ctx.kit.celebrateRight(from, fb.ignored ? 0 : fb.streak | 0));
    if (ctx.applesEl && !reduced()) safe(() => M.flyTo(from, ctx.applesEl, { emoji: '🍎', size: 26, dur: 600, arc: 0.3 }));
    const msg = it.retour && !hinted ? RATTRAPE : ctx.kit.cheer(hinted ? 'helped' : 'right'), txt = it.rightSay || it.explain.length <= SHORT ? it.explain : firstSentence(it.explain);
    bubble([msg + ' ', h('b', null, entiers(F(txt)))], 'good', '🌟');
    ctx.announce(msg + ' ' + F(txt));
    const t0 = now(), my = ++tok, min = NEXT_MIN_MS + (it.rightSay ? 0 : READ_MS * txt.length);
    nextT = later(() => go(c), NEXT_MAX_MS);
    say(it.rightSay || (EARLY.includes(ctx.classe) ? [txt] : []), askOf(c)).then(() => {
      if (my !== tok || cur !== c) return;
      nextT = cancel(nextT);
      nextT = later(() => go(c), Math.max(300, min - (now() - t0)));
    });
  }
  function go(c) {
    if (cur !== c || c.leaving) return;
    c.leaving = true;
    hush();
    nextT = cancel(nextT);
    later(next, (!reduced() && scene.leave && safe(() => scene.leave())) || 0);
  }
  /* double appui pour passer à la suite : le second tombe sur la question qui vient d'arriver, il ne compte pas */
  box.addEventListener('click', e => { if (cur && now() - cur.t0 < NEW_MS) e.stopPropagation(); }, true);
  /* enfant pressé : toucher l'écran après une bonne réponse passe tout de suite à la suite */
  box.addEventListener('click', () => { if (cur && cur.state === 'done' && now() - cur.tDone > 600) go(cur); });

  /* ---------- faux ---------- */
  function wrong(c, v) {
    c.tries++;
    c.hinted = true;
    if (grid) grid.mark(v, 'wrong');
    else if (c.pave) c.pave.setState('wrong');
    else if (!c.placed && scene.miss) { scene.miss(c, v); if (c.pret) c.faux = safe(() => scene.valeur(c)); }      /* ce que la scène a retiré elle-même ne compte pas comme un changement */
    safe(() => ctx.kit.gentleWrong((grid && grid.button(v)) || (c.pave && c.pave.answer) || scene.el));
    if (c.tries === 1) {
      if (c.placed) {
        /* les tuiles bien placées restent, les autres reviennent */
        c.lock = true;
        later(() => {
          c.placed.forEach((j, s) => { if (c.item.data.tuiles[j] !== c.item.answer[s]) giveBack(c, s); });
          c.lock = false;
          scene.fill(c);
        }, BACK_MS);
      }
      hint(c, 'retry');
      return;
    }
    c.state = 'learn';
    fige(c);
    later(() => { if (cur === c) learn(c); }, REVEAL_MS);
  }
  function fige(c) {
    if (grid) grid.disable();
    if (c.pave) c.pave.disable();
    if (c.pret) c.pret.disabled = true;
  }
  function hint(c, why) {
    const it = c.item, head = why === 'retry' ? ctx.kit.cheer('retry') : why === 'assist' ? 'Petit coup de pouce !' : '';
    c.hintOn = c.hinted = true;
    bubble([head ? F(head) + ' ' : null, F(it.hint)], 'hint', '💡');
    /* pas après une histoire : l'exercice de remplacement en rejouerait une entière */
    const pill = why === 'retry' && !scene.intro && safe(() => ctx.later(it, { onSkip: res => skip(c, res) }));
    if (pill) help.appendChild(h('div', { class: 'ex-later' }, pill));
    if (scene.hint) safe(() => scene.hint(c));
    ctx.announce(F(it.hint));
    const phrases = [...(why === 'assist' ? askOf(c) : []), ...(head ? [head] : []), ...list(it.hintSay || it.hint)];
    if (why === 'retry') { hush(); say(phrases, ligne(c)); } else ask(c, phrases);      /* après une erreur, les réponses ont déjà été lues */
  }
  /* pas encore appris en classe : la coquille repousse la notion, un autre exercice le remplace */
  function skip(c, res) {
    if (cur !== c || c.state !== 'ask') return;
    c.state = 'learn';
    fige(c);
    bubble(F(res && res.line), 'good', '🌱');
    Promise.resolve(res && res.done).then(() => { if (alive && cur === c) next(); });
  }
  function learn(c) {
    const it = c.item, head = c.suite ? EXEMPLE : ctx.kit.cheer('learn');
    box.classList.add('is-learn');
    if (grid) { grid.reveal(it.answer); grid.dimOthers(it.answer); }
    else if (c.pave) { c.pave.set(it.answer); c.pave.setState('right'); c.pave.el.querySelector('.kit-keys').remove(); }
    else clear(pad);
    safe(() => scene.done(c));
    bubble([F(head) + ' ', h('b', null, entiers(F(it.explain)))], 'hint', c.suite ? '👀' : '💡');
    const ok = h('button', { type: 'button', class: 'btn big block ex-ok', on: { click: () => {
      if (cur !== c || c.leaving) return;
      if (!c.suite) safe(() => ctx.report(it, { correct: false, hinted: true, ms: Math.round(now() - c.t0), tries: 2 }));
      sound('tap');
      go(c);
    } } }, c.suite ? 'À moi !' : 'J’ai compris ✓');
    pad.appendChild(ok);
    ctx.announce(F(it.explain));
    hush();
    say([head, ...(c.suite ? askOf(c) : []), ...list(it.explainSay || it.explain)], askOf(c));
    safe(() => ok.focus({ preventScroll: true }));
  }
  safe(() => ctx.onJoker(() => {
    if (!alive || !cur || cur.state !== 'ask' || cur.lock || cur.hintOn) return false;
    hint(cur, 'joker');
    return true;
  }));

  /* ---------- cycle de vie ---------- */
  function finish() {
    if (ended) return;
    ended = true;
    cur = null;
    later(() => ctx.end(), FINALE_MS);
  }
  async function start() {
    await new Promise(res => requestAnimationFrame(() => res()));
    next();
  }
  function destroy() {
    alive = false;
    hush();
    if (cur && cur.pave) cur.pave.destroy();
    for (const t of timers) clearTimeout(t);
    safe(() => ctx.onJoker(() => false));
    if (scene.destroy) safe(() => scene.destroy());
    box.remove();
  }
  return { start, destroy };
}
