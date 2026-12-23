/* ============ DÉROULÉ COMMUN DES JEUX D'EXERCICES (v2.15) ============
   Un exercice par écran, une action à la fois (CDC §1 principe 7). Un jeu ne fournit que sa SCÈNE (décor, dessin de la
   question, petites vies) ; le reste est ici, pareil partout :
     - la consigne, écrite et dite, puis la réponse ;
     - juste : la scène réagit, 🍎 vers le compteur, l'exercice suivant arrive tout seul (toucher l'écran = tout de suite) ;
     - 1re erreur : secousse douce, indice, nouvel essai (🌱 « Pas encore appris » quand la coquille le propose) ;
     - 2e erreur : la réponse montrée et expliquée → « J’ai compris ✓ » ;
     - joker 💡 : l'indice avant de répondre ; item.assist (filet de sécurité) : l'indice d'emblée et un choix de moins.
   defineGame({ id, title, icon, axes, css }, createScene) → module de jeu (contrat §7).
   Réponse, selon item.ui :
     'choix'   grille de boutons (scene.label(choix, c) en change le dessin)
     'wagon'   toucher une case de la scène (api.onSlot(rang)) ; answer = le rang
     'tuiles'  toucher data.tuiles dans l'ordre : elles remplissent les cases de la scène (c.placed : rang de tuile ou null)
   createScene(api) → { el, target? (ce qui fête la réussite), show(c), done(c), fill?(c, rang), hint?(c), miss?(c, rang), label?(choix, c), leave?() → ms, destroy?() }
     api = { ctx, F, say, reduced, later, onSlot, replay } ; done(c) : la bonne réponse est en place (trouvée ou montrée)
   c = { item, choices, placed, tries, hinted, muet (aucune voix possible), state: 'ask' | 'done' | 'learn' }
   Phrases dites (item.say, hintSay, explainSay, rightSay) : chaîne = consigne (selon le réglage « Lire les consignes ») ;
   { t, c: true } = le contenu de l'exercice, dit dès que les sons sont activés. */

import { h, clear, frTypo } from '../core/util.js';
import { GAME_BY_ID, axesOf } from './index.js';

const NEXT_MIN_MS = 1500, NEXT_MAX_MS = 8000;   /* juste → suivant : la phrase dite, ni trop tôt ni trop tard */
const BACK_MS = 650;                            /* tuiles mal placées : visibles, puis rendues */
const CHECK_MS = 260, REVEAL_MS = 420, FINALE_MS = 700;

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
  /* la question, puis le nom de chaque image à comparer (item.nommer) */
  async function ask(c) {
    hush();
    const my = tok, it = c.item;
    if (!(await say(it.say)) || my !== tok || !it.nommer) return;
    for (const ch of c.choices) {
      const b = grid && grid.button(ch.value);
      if (b) b.classList.add('is-saying');
      const ok = await say([{ t: ch.label.charAt(0).toUpperCase() + ch.label.slice(1) + '.', c: true }], it.say);
      if (b) b.classList.remove('is-saying');
      if (!ok || my !== tok) return;
    }
  }

  /* ---------- écran ---------- */
  const prompt = h('h2', { class: 'ex-ask' });
  const help = h('div', { class: 'ex-help' });
  const pad = h('div', { class: 'ex-pad' });
  const scene = createScene({ ctx, F, say, reduced, later, onSlot, replay: () => { if (cur && cur.state === 'ask') { sound('tap'); ask(cur); } } });
  const box = h('div', { class: 'ex' }, h('div', { class: 'ex-main' }, prompt, scene.el), h('div', { class: 'ex-side' }, help, pad));
  root.appendChild(box);
  function bubble(content, kind, icon) {
    clear(help).appendChild(ctx.kit.bubble(h('span', null, content), kind, { icon }));
    return help.firstChild;
  }

  /* ---------- un exercice ---------- */
  function next() {
    if (!alive || ended) return;
    hush();
    nextT = cancel(nextT);
    /* partie libre : les compétences du jeu dans cette classe, à tour de rôle ; balade : celle du jour (ctx.axis) */
    const axes = ctx.mode === 'balade' ? [] : axesOf(GAME_BY_ID[id], ctx.classe), muet = !talks();
    const item = safe(() => ctx.nextItem(axes.length > 1 ? axes[turn++ % axes.length] : undefined, muet ? { muet } : {}));
    if (!item) { finish(); return; }
    let choices = item.choices || null;
    if (item.assist && choices && choices.length > 2) {
      const drop = choices.findIndex(x => x.value !== item.answer);
      choices = choices.filter((x, i) => i !== drop);
    }
    const c = cur = { item, choices, placed: item.ui === 'tuiles' ? item.answer.map(() => null) : null, tiles: null,
      tries: 0, hinted: !!item.assist, hintOn: false, muet, state: 'ask', lock: false, t0: now() };
    clear(help); clear(pad); grid = null;
    prompt.textContent = F(item.prompt);
    safe(() => scene.show(c));
    input(c);
    ctx.announce(F(item.prompt));
    if (item.assist) hint(c, 'assist'); else ask(c);
  }
  function input(c) {
    const it = c.item;
    let btns = [];
    if (it.ui === 'choix') {
      const n = c.choices.length, len = Math.max(...c.choices.map(x => (x.mot ? 6 : String(x.label).length)));
      grid = ctx.kit.choiceGrid(c.choices.map(x => ({ label: (scene.label && scene.label(x, c)) || String(x.label), value: x.value })),
        { onPick: v => answer(c, v), cols: len > 6 || (n === 4 && len > 3) ? 2 : n });
      grid.el.classList.add('ex-choices');
      if (len <= 3) grid.el.classList.add('is-short');
      pad.appendChild(grid.el);
      btns = grid.buttons;
    } else if (it.ui === 'tuiles') {
      btns = c.tiles = it.data.tuiles.map((t, i) => h('button', { type: 'button', class: 'ex-tile', on: { click: () => onTile(c, i) } }, t));
      pad.appendChild(h('div', { class: 'ex-tiles', role: 'group', 'aria-label': 'Tuiles' }, btns));
    }
    if (btns.length && !reduced()) safe(() => M.stagger(btns, b => M.enter(b, { from: 'scale', dur: 260 }), 40));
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
    if (c.item.ui === 'wagon') { answer(c, i); return; }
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
    c.tiles[i].classList.add('is-used'); c.tiles[i].disabled = true;
    scene.fill(c, k);
    const tuiles = c.item.data.tuiles;
    if (c.placed.includes(null)) {
      const son = c.item.data.dits && c.item.data.dits[tuiles[i]];
      if (son) say([{ t: son + '.', c: true }], c.item.say);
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
    safe(() => scene.done(c));
    const from = (grid && grid.button(v)) || scene.target || scene.el;
    safe(() => ctx.kit.celebrateRight(from, fb.ignored ? 0 : fb.streak | 0));
    if (ctx.applesEl && !reduced()) safe(() => M.flyTo(from, ctx.applesEl, { emoji: '🍎', size: 26, dur: 600, arc: 0.3 }));
    const msg = ctx.kit.cheer(hinted ? 'helped' : 'right');
    bubble([msg + ' ', h('b', null, F(it.explain))], 'good', '🌟');
    ctx.announce(msg + ' ' + F(it.explain));
    const t0 = now(), my = ++tok;
    nextT = later(() => go(c), NEXT_MAX_MS);
    say(it.rightSay, it.say).then(() => {
      if (my !== tok || cur !== c) return;
      nextT = cancel(nextT);
      nextT = later(() => go(c), Math.max(300, NEXT_MIN_MS - (now() - t0)));
    });
  }
  function go(c) {
    if (cur !== c || c.leaving) return;
    c.leaving = true;
    hush();
    nextT = cancel(nextT);
    later(next, (!reduced() && scene.leave && safe(() => scene.leave())) || 0);
  }
  /* enfant pressé : toucher l'écran après une bonne réponse passe tout de suite à la suite */
  box.addEventListener('click', () => { if (cur && cur.state === 'done' && now() - cur.tDone > 600) go(cur); });

  /* ---------- faux ---------- */
  function wrong(c, v) {
    c.tries++;
    c.hinted = true;
    if (grid) grid.mark(v, 'wrong');
    else if (c.item.ui === 'wagon' && scene.miss) scene.miss(c, v);
    safe(() => ctx.kit.gentleWrong((grid && grid.button(v)) || scene.el));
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
    if (grid) grid.disable();
    later(() => { if (cur === c) learn(c); }, REVEAL_MS);
  }
  function hint(c, why) {
    const it = c.item, head = why === 'retry' ? ctx.kit.cheer('retry') : why === 'assist' ? 'Petit coup de pouce !' : '';
    c.hintOn = c.hinted = true;
    bubble([head ? F(head) + ' ' : null, F(it.hint)], 'hint', '💡');
    const pill = why === 'retry' && safe(() => ctx.later(it, { onSkip: res => skip(c, res) }));
    if (pill) help.appendChild(h('div', { class: 'ex-later' }, pill));
    if (scene.hint) safe(() => scene.hint(c));
    ctx.announce(F(it.hint));
    hush();
    say([...(why === 'assist' ? it.say : []), ...(head ? [head] : []), ...it.hintSay], it.say);
  }
  /* pas encore appris en classe : la coquille repousse la notion, un autre exercice le remplace */
  function skip(c, res) {
    if (cur !== c || c.state !== 'ask') return;
    c.state = 'learn';
    if (grid) grid.disable();
    bubble(F(res && res.line), 'good', '🌱');
    Promise.resolve(res && res.done).then(() => { if (alive && cur === c) next(); });
  }
  function learn(c) {
    const it = c.item, head = ctx.kit.cheer('learn');
    if (grid) { grid.reveal(it.answer); grid.dimOthers(it.answer); } else clear(pad);
    safe(() => scene.done(c));
    bubble([F(head) + ' ', h('b', null, F(it.explain))], 'hint', '💡');
    const ok = h('button', { type: 'button', class: 'btn big block ex-ok', on: { click: () => {
      if (cur !== c || c.leaving) return;
      safe(() => ctx.report(it, { correct: false, hinted: true, ms: Math.round(now() - c.t0), tries: 2 }));
      sound('tap');
      go(c);
    } } }, 'J’ai compris ✓');
    pad.appendChild(ok);
    ctx.announce(F(it.explain));
    hush();
    say([head, ...it.explainSay], it.say);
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
    for (const t of timers) clearTimeout(t);
    safe(() => ctx.onJoker(() => false));
    if (scene.destroy) safe(() => scene.destroy());
    box.remove();
  }
  return { start, destroy };
}
