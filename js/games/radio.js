/* ============ RADIO FERME — fr.comp_oral (CP → CM2) (v2.16, CDC v2 §6, jeu 8) ============
   La radio raconte une histoire, jamais écrite : on l'écoute, encore une fois si l'on veut, puis viennent ses questions, une par
   écran ; un voyant s'allume à chaque réussite. 1re erreur : l'indice, puis la phrase à réécouter. 🔁 sur le poste redit l'histoire
   (après l'indice : la phrase seule).
   Aucune voix possible (sons coupés, téléphone sans voix française) : l'histoire s'affiche, à lire ; ses questions ne comptent pas
   dans le niveau d'écoute (item.measure). profile.radio : les dernières histoires entendues, évitées les jours suivants.
   Contenu : js/content/fr/comp-oral.js ; déroulé : js/games/exercice.js. */

import { h, clear } from '../core/util.js';
import { mutateProfile } from '../core/store.js';
import { defineGame } from './exercice.js';

const RETIENT = 8;                 /* histoires évitées ; un niveau en compte 8 à 12 */
const GARDE_MS = 15000;            /* une phrase qui ne finit pas : les boutons arrivent quand même */
const dejaEntendues = p => (p && Array.isArray(p.radio) ? p.radio : []);

const scene = api => {
  const { ctx, F, say, hush, later } = api;
  let texte = null, ecrit = false, tour = 0, garde = 0, voyants = [];
  const titre = h('b', { class: 'ra-titre' }), points = h('span', { class: 'ra-points', 'aria-hidden': 'true' });
  const poste = h('div', { class: 'ra-poste' }, h('span', { class: 'ra-hp', 'aria-hidden': 'true' }), h('div', { class: 'ra-ecran' }, titre, points),
    h('span', { class: 'ra-notes', 'aria-hidden': 'true' }, ['♪', '♫', '♪'].map(n => h('i', null, n))));
  const actions = h('div', { class: 'ra-actions' });
  const el = h('div', { class: 'ex-scene ra' }, h('div', { class: 'ra-mur' }, h('span', { class: 'ra-fenetre', 'aria-hidden': 'true' }), poste),
    h('div', { class: 'ra-sol' }, h('div', { class: 'ra-pet', 'aria-hidden': 'true', html: ctx.petSVG(100, 'happy') }), actions));
  const bouton = (label, cls, fn) => h('button', { type: 'button', class: 'btn ' + cls, on: { click: () => { ctx.audio.tap(); fn(); } } }, label);
  const affiche = n => { voyants = Array.from({ length: n }, () => h('i')); clear(points).append(...voyants); };

  /* dit les phrases à la suite → combien ont été dites, ou -1 (l'enfant est déjà passé à autre chose) */
  async function lis(phrases, { pas = () => {}, relire } = {}) {
    hush();
    const mon = ++tour;
    let n = 0;
    poste.classList.add('is-on');
    for (const [i, t] of phrases.entries()) {
      pas(i);
      ctx.voice.prepareAll(phrases.slice(i, i + 3).map(text => ({ text })), { waitMs: 0 });     /* voix fluide : les suivantes se calculent pendant celle-ci */
      const ok = await say([{ t, c: true }], relire);
      if (mon !== tour) return -1;
      if (!ok) break;
      n++;
    }
    poste.classList.remove('is-on');
    return n;
  }

  /* ---------- l'histoire, avant ses questions ---------- */
  function intro(c, consigne) {
    const d = c.item.data;
    if (d.text === texte) return null;
    texte = d.text;
    ecrit = c.muet;
    titre.textContent = F(d.title);
    mutateProfile(p => { p.radio = [texte, ...dejaEntendues(p).filter(x => x !== texte)].slice(0, RETIENT); });
    el.classList.add('is-intro');
    clear(actions);
    return new Promise(res => {
      const fini = () => { tour++; clearTimeout(garde); hush(); poste.classList.remove('is-on'); el.classList.remove('is-intro'); affiche(4); res(); };
      const phrases = d.sentences, tout = [/[.!?…]$/.test(d.title) ? d.title : d.title + '.', ...phrases];
      const boutons = () => {
        if (!actions.firstChild) actions.append(bouton('🔁 Encore une fois', 'white', ecoute), bouton('Les questions ▶', 'ex-passer', fini));
      };
      async function ecoute() {
        affiche(phrases.length);
        if (ctx.voice.free === 'soon') {                       /* la voix fluide démarre : l'écran le dit */
          const mon = ++tour;
          consigne('La radio s’allume…');
          await ctx.voice.prepareAll([{ text: tout[0] }], { waitMs: 15000 });
          if (mon !== tour) return;                            /* le jeu a été quitté entre-temps */
        }
        consigne('Écoute bien l’histoire.');
        const n = await lis(tout, { pas: i => {
          voyants.forEach((v, k) => { v.className = k < i - 1 ? 'is-fait' : k === i - 1 ? 'is-ici' : ''; });
          clearTimeout(garde);
          garde = later(boutons, GARDE_MS);
        } });
        if (n < 0) return;
        clearTimeout(garde);
        voyants.forEach((v, k) => { v.className = k < n - 1 ? 'is-fait' : ''; });
        /* coupée dès le titre (🔁, page cachée) : la voix marche, on peut réécouter ; aucune voix : on lit */
        if (n || (ctx.voice.contentOn && ['tts', 'fluid'].includes(ctx.voice.free))) boutons(); else { ecrit = true; lecture(); }
      }
      const lecture = () => { consigne('Lis bien l’histoire.'); feuille(d, fini); };
      if (ecrit) lecture(); else ecoute();
    });
  }
  /* l'histoire écrite, par-dessus la scène */
  function feuille(d, ferme) {
    const f = h('div', { class: 'ra-feuille' }, h('div', { class: 'ra-texte', tabindex: '0' }, h('h3', null, F(d.title)), h('p', null, F(d.sentences.join(' ')))),
      bouton('J’ai lu ✓', 'ex-passer', () => { f.remove(); ferme(); }));
    el.appendChild(f);
  }

  /* ---------- une question ---------- */
  function show(c) {
    const d = c.item.data;
    if (!ctx.voice.contentOn) ecrit = true;                /* sons coupés depuis l'histoire */
    if (ecrit) Object.assign(c.item, { measure: false, hint: c.item.hint.replace(/^Réécoute/, 'Relis') });
    else c.item.hintSay = [c.item.hint, { t: d.sentences[d.clue], c: true }];
    clear(actions).append(ecrit ? bouton('📄 Relire l’histoire', 'white', () => feuille(d, () => {}))
      : bouton('🔁 Réécouter', 'white', () => lis(c.hintOn ? [d.sentences[d.clue]] : d.sentences, { relire: [c.item.prompt] })));
  }
  return {
    el, target: poste, intro, show,
    opts: () => ({ text: texte, avoid: dejaEntendues(ctx.profile).map(id => 'fr.comp_oral:' + id + ':entendue') }),
    hint(c) {
      if (ecrit) actions.replaceChildren(h('p', { class: 'ra-phrase' }, F('« ' + c.item.data.sentences[c.item.data.clue].replace(/^« | »$/g, '') + ' »')));
      else actions.firstChild.textContent = '🔁 La phrase';
    },
    done(c) {
      const v = voyants.find(x => !x.className);
      if (v) v.className = c.state === 'done' ? 'is-fait' : 'is-passe';
      clear(actions);
      for (const f of el.querySelectorAll('.ra-feuille')) f.remove();
    },
    destroy() { tour++; clearTimeout(garde); }
  };
};

export default defineGame({ id: 'radio', title: 'Radio Ferme', icon: '📻', axes: ['fr.comp_oral'], css: 'css/games/radio.css' }, scene);
