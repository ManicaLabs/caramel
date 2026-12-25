/* ============ LE DÉTECTIVE DU RANCH — fr.comp_ecrit (CE1 → CM2) (v2.19, CDC v2 §6, jeu 4) ============
   Un dossier arrive : l'enfant LIT le texte (« La suite ▼ » descend d'une page, « J’ai lu ✓ » au bout), puis viennent ses quatre
   questions, une par écran, la feuille toujours sous les yeux ; une patte s'allume à chaque réussite.
   Quatre réponses au choix, ou un geste d'enquêteur : toucher la phrase qui le prouve, ranger trois événements dans l'ordre.
   v2.26 : des documents (petits titres, genre du texte, deux documents à rapprocher), un poème, une fable.
   1re erreur (ou joker) : la feuille va d'elle-même au passage, qui s'éclaire ; ensuite, la phrase exacte est surlignée.
   La voix ne lit jamais le texte. profile.detective : les derniers textes lus, évités les jours suivants.
   Contenu : js/content/fr/comp-ecrit.js ; déroulé : js/games/exercice.js. */

import { h, clear } from '../core/util.js';
import { mutateProfile } from '../core/store.js';
import { defineGame } from './exercice.js';

const RETIENT = 8;                 /* textes évités ; un niveau en compte 9 à 12 */
const PAGE = 0.8, DOUBLE_MS = 350; /* « La suite » : une page moins deux lignes ; le second appui d'un double appui ne compte pas */
const AUTOUR = { ordre: 0, preuve: 2, croise: 0 };          /* phrases éclairées de part et d'autre de l'indice (1 sinon ; à prouver : il reste à choisir) */
const dejaLus = p => (p && Array.isArray(p.detective) ? p.detective : []);

/* la casquette d'enquêteur (origine : milieu du bord) et la loupe (origine : le manche, dans la bouche) */
const CASQUETTE = `<g stroke="#4a2c1a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M-8,-1.4C-8.6,-8 -4.6,-11 0,-11C4.6,-11 8.6,-8 8,-1.4C3,.4 -3,.4 -8,-1.4Z" fill="#dcae6d"/><path d="M-3.6,-10.4C-5,-7 -5,-3.6 -4.2,-.6M3.6,-10.4C5,-7 5,-3.6 4.2,-.6M-8,-5.8C-3,-4.4 3,-4.4 8,-5.8" fill="none" stroke="#a8743b" stroke-width="1"/><path d="M-7.6,-3.6C-13,-3.6 -15.4,.6 -13,2C-10,2.6 -8,.4 -5.4,-.4ZM7.6,-3.6C13,-3.6 15.4,.6 13,2C10,2.6 8,.4 5.4,-.4Z" fill="#b98046"/><path d="M0,-11C-3,-14.4 -5.4,-12.6 -4.2,-11C-3.4,-10 -1,-10.2 0,-11C1,-10.2 3.4,-10 4.2,-11C5.4,-12.6 3,-14.4 0,-11Z" fill="#ff6b6b" stroke-width="1.2"/></g>`;
const LOUPE = `<g fill="none" stroke="#4a2c1a" stroke-linecap="round"><path d="M-1,1L7,-3.6" stroke-width="5"/><path d="M-1,1L7,-3.6" stroke="#ff8a5c" stroke-width="2"/><circle cx="13.6" cy="-7.4" r="7.2" fill="#dff4ff" fill-opacity=".86" stroke-width="4.6"/><circle cx="13.6" cy="-7.4" r="7.2" stroke="#ffc93c" stroke-width="1.7"/><path d="M9.8,-8.4C10.2,-10.6 11.8,-11.8 13.8,-11.8" stroke="#fff" stroke-width="1.7"/></g>`;
const PATTE = '<svg viewBox="0 0 26 24" stroke="#4a2c1a" stroke-width="2" stroke-linejoin="round" focusable="false"><path d="M13,11.5C17.5,11.5 21,16 19.8,19.4C18.6,22.6 15.8,21 13,21S7.4,22.6 6.2,19.4C5,16 8.5,11.5 13,11.5Z"/><ellipse cx="4.2" cy="11.4" rx="2.4" ry="3"/><ellipse cx="9.6" cy="5.4" rx="2.5" ry="3.3"/><ellipse cx="16.4" cy="5.4" rx="2.5" ry="3.3"/><ellipse cx="21.8" cy="11.4" rx="2.4" ry="3"/></svg>';

const scene = api => {
  const { ctx, say, reduced } = api;
  let lu = null, lignes = [], choisi = null, cible = null, tourne = null;
  const pattes = [0, 1, 2, 3].map(() => h('i', { html: PATTE }));
  const titre = h('h3', { class: 'de-titre' });
  const texte = h('div', { class: 'de-texte', role: 'region', tabindex: '0' });
  const cases = [0, 1, 2].map(k => h('button', { type: 'button', class: 'de-case', on: { click: () => api.onSlot(k) } }, h('i', { 'aria-hidden': 'true' }, k + 1), h('span')));
  const fil = h('div', { class: 'de-fil', role: 'group', 'aria-label': 'Dans l’ordre' }, cases);
  const feuille = h('div', { class: 'de-feuille' }, texte);
  const onglet = h('div', { class: 'de-onglet' }, titre, h('div', { class: 'de-pattes', 'aria-hidden': 'true' }, pattes));
  const dossier = h('div', { class: 'de-dossier' }, onglet, feuille);
  const pet = h('div', { class: 'de-pet', 'aria-hidden': 'true', html: ctx.petSVG(124, '', { worn: [...(ctx.pet.worn || []), 'chapeau'], shadow: false }) });
  const el = h('div', { class: 'ex-scene de' }, h('div', { class: 'de-haut' }, pet), dossier);
  const [bx, by] = ctx.petAnchors({ stage: 2 }).mouth;
  pet.querySelector('.sl-head').innerHTML = CASQUETTE;
  pet.querySelector('.c-face').insertAdjacentHTML('afterend', `<g transform="translate(${bx} ${by})"><g class="de-loupe">${LOUPE}</g></g>`);

  /* ---------- la feuille ---------- */
  /* une phrase : le mot de la question encadré, ou le nom du personnage en gras (théâtre) ; « dit-elle » n'est jamais coupé */
  const colle = s => s.split(/(\S+-(?:t-)?(?:ils?|elles?|on|je|tu|nous|vous|moi)(?![\p{L}-])\S*)/u).map((x, i) => (i % 2 ? h('span', { class: 'ex-entier' }, x) : x));
  function phrase({ t, b }, mot) {
    const [a, z] = mot ? [mot.debut, mot.fin] : [0, b === 'theatre' ? t.indexOf('–') : 0];
    return z ? [...colle(t.slice(0, a)), h('b', { class: mot ? 'de-mot' : null }, t.slice(a, z)), ...colle(t.slice(z))] : colle(t);
  }
  function ecris({ lignes: L, mot, genre, title }, geste = false) {
    clear(texte);
    texte.setAttribute('aria-label', 'Texte : ' + title);
    feuille.dataset.genre = genre;
    feuille.classList.toggle('is-geste', geste);
    feuille.classList.toggle('is-court', L.reduce((n, l) => n + l.t.length, 0) < 480);
    let bloc = null;
    lignes = L.map((l, i) => {
      if (l.b || !bloc || /titre|centre|droite/.test(bloc.className)) texte.append(bloc = h(l.b === 'titre' ? 'h4' : 'p', { class: 'is-' + (l.b || 'para'), 'data-n': l.n }));
      const dedans = phrase(l, mot && mot.rang === i ? mot : null);
      const e = geste && l.b !== 'titre' ? h('button', { type: 'button', class: 'de-ligne', 'data-rang': i, 'aria-pressed': 'false', on: { click: () => touche(i) } }, dedans) : h('span', { class: 'de-ligne' }, dedans);
      bloc.append(e, ' ');
      return e;
    });
  }
  const presse = i => { choisi = i; lignes.forEach((e, k) => { if (e.hasAttribute('data-rang')) e.setAttribute('aria-pressed', k === i); }); };
  function touche(i) {
    if (!api.actif()) return;
    ctx.audio.tap();
    presse(choisi === i ? null : i);
  }
  const eclaire = (rangs, cls) => lignes.forEach((e, i) => e.classList.toggle(cls, rangs.includes(i)));

  /* ---------- la feuille défile ---------- */
  const reste = () => texte.scrollHeight - texte.clientHeight - texte.scrollTop;
  const suivre = () => { feuille.classList.toggle('a-suivre', reste() > 6); if (tourne) tourne(); };
  const va = top => texte.scrollTo({ top, behavior: reduced() ? 'auto' : 'smooth' });
  /* amène une phrase sous les yeux, et l'y garde quand la bulle ou les réponses changent la place (sauf si l'enfant fait défiler) */
  function montre(e) {
    cible = e;
    const r = e.getBoundingClientRect(), T = texte.getBoundingClientRect(), H = texte.clientHeight, y = r.top - T.top;
    if (y < 6 || y + r.height > H - 26) va(Math.max(0, texte.scrollTop + y - Math.max(8, Math.min(H * 0.25, H - r.height - 26))));
  }
  const garde = new ResizeObserver(() => { if (cible) montre(cible); suivre(); });
  garde.observe(texte);
  texte.addEventListener('scroll', suivre, { passive: true });
  for (const ev of ['pointerdown', 'wheel', 'keydown']) texte.addEventListener(ev, () => { cible = null; }, { passive: true });

  /* ---------- lire, avant les questions ---------- */
  function intro(c, consigne) {
    const d = c.item.data;
    if (d.text === lu) return null;
    lu = d.text;
    mutateProfile(p => { p.detective = [lu, ...dejaLus(p).filter(x => x !== lu)].slice(0, RETIENT); });
    titre.textContent = d.title;
    for (const v of pattes) v.className = '';
    fil.remove();
    cible = null;
    el.classList.add('is-intro');
    ecris({ ...d, mot: null });                              /* le mot de la question ne s'encadre qu'avec elle */
    texte.scrollTop = 0;
    consigne('Lis bien ce texte.');
    say(['Lis bien ce texte.']);
    return new Promise(res => {
      let vise = 0, t0 = 0, vu = false;                      /* vise : la page demandée (la feuille y va encore) ; vu : le bas a été vu */
      const bouton = h('button', { type: 'button', class: 'btn big block ex-passer', on: { click: () => {
        if (performance.now() - t0 < DOUBLE_MS) return;
        t0 = performance.now();
        ctx.audio.tap();
        if (!vu) { vise = Math.max(vise, texte.scrollTop) + texte.clientHeight * PAGE; va(vise); tourne(); return; }
        tourne = null;
        bouton.remove();
        el.classList.remove('is-intro');
        res();
      } } });
      dossier.append(bouton);
      tourne = () => { vu = vu || Math.max(vise, texte.scrollTop) + texte.clientHeight >= texte.scrollHeight - 8; bouton.textContent = vu ? 'J’ai lu ✓' : 'La suite ▼'; };
      suivre();
    });
  }

  /* ---------- une question ---------- */
  const epingle = textes => cases.forEach((b, k) => {
    const t = textes[k] || '';
    b.dataset.case = b.lastChild.textContent = t;
    b.disabled = !t;
    b.setAttribute('aria-label', `${k + 1} : ${t || 'vide'}`);
  });
  const rig = pet.firstChild;
  return {
    el, intro,
    get target() { return texte.querySelector('[aria-pressed="true"]') || onglet; },
    opts: () => ({ text: lu, avoid: dejaLus(ctx.profile).map(id => 'fr.comp_ecrit:' + id + ':lu') }),
    cols: () => 2,
    show(c) {
      const { kind, data } = c.item;
      rig.classList.remove('joy');
      choisi = cible = null;
      ecris(data, kind === 'preuve');
      if (kind === 'ordre') { epingle([]); dossier.append(fil); } else fil.remove();
      texte.scrollTop = 0;
      if (data.mot) montre(lignes[data.mot.rang]);
      suivre();
    },
    valeur: c => (c.item.kind !== 'preuve' ? undefined : choisi === null ? '' : c.item.data.preuves.includes(choisi) ? c.item.answer : String(choisi)),
    fill: c => epingle(c.placed.map(j => (j === null ? '' : c.item.data.tuiles[j]))),
    miss() { const e = lignes[choisi]; presse(null); if (e) e.disabled = true; },
    hint(c) {
      const { kind, data: { indices, lignes: L } } = c.item, [i] = indices, n = AUTOUR[kind] ?? 1;
      /* croise : une phrase dans chaque document ; jamais un petit titre, qui serait la réponse de « partie » */
      eclaire(lignes.map((_, k) => k).filter(k => L[k].b !== 'titre' && (kind === 'croise' ? indices : [i]).some(x => Math.abs(k - x) <= n)), 'is-passage');
      montre(lignes[i]);
    },
    done(c) {
      const { kind, answer, data } = c.item, bien = c.state === 'done', patte = pattes.find(v => !v.className);
      if (patte) patte.className = bien ? 'is-fait' : 'is-passe';
      rig.classList.toggle('joy', bien);
      if (kind === 'ordre') epingle(answer);
      for (const b of dossier.querySelectorAll('button')) b.disabled = true;
      if (!bien) presse(null);
      eclaire([], 'is-passage');
      eclaire(data.indices, 'is-preuve');
      montre(lignes[data.indices[0]]);
    },
    destroy() { garde.disconnect(); }
  };
};

export default defineGame({ id: 'detective', title: 'Le Détective du ranch', icon: '🔎', axes: ['fr.comp_ecrit'], css: 'css/games/detective.css' }, scene);
