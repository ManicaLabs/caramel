/* L'heure et les durées (axe ma.temps, « L'Horloge du village ») — js/content/maths/temps.js.
   Beaucoup de tirages à tous les niveaux : les heures dites en toutes lettres sont relues par un petit lecteur indépendant, les durées,
   les conversions, les dates et les siècles sont recalculés ; jamais deux lectures justes parmi les choix. */
import { readFileSync } from 'node:fs';
import { test, assert } from './_t.mjs';
import { makeRng } from '../js/core/rng.js';
import { frTypo } from '../js/core/util.js';
import { spell } from '../js/core/numbers-fr.js';
import { atLevel, FAM_RE } from '../js/content/calendar.js';
import { axis, gen, KINDS, NOTIONS, FAMILIES, CALENDAR, LISTES, JOURS_DU_MOIS, chiffres, affiche, lue, familier } from '../js/content/maths/temps.js';
import { firstSentence } from '../js/games/exercice.js';
import { suivre, moment } from '../js/games/horloge.js';

const ITEMS = [];
for (let i = 0; i <= 56; i++) for (let s = 0; s < 40; s++) ITEMS.push(gen(i / 10, makeRng(`tp-${i}-${s}`)));
for (const notion of Object.keys(NOTIONS)) for (const A of [atLevel(NOTIONS[notion].at), 5]) {
  const rng = makeRng('tp-' + notion + A);
  for (let s = 0; s < 40; s++) ITEMS.push(gen(A, rng, { notion }));
}
const de = (kind, ...formes) => ITEMS.filter(it => it.kind === kind && (!formes.length || formes.includes(it.data.forme)));
const mod = (a, n = 720) => ((a % n) + n) % n;
const net = s => s.replace(/[\u00A0\u202F]/g, ' ');
const bonne = it => it.choices.find(c => c.value === it.answer);

/* ---------- le lecteur : « quatre heures moins le quart de l'après-midi » → 945 ---------- */
const MOTS = new Map();
for (let n = 1; n <= 60; n++) { MOTS.set(spell(n), n); MOTS.set(spell(n).replace(/un$/, 'une'), n); MOTS.set(String(n), n); }
const NUM = [...MOTS.keys()].sort((a, b) => b.length - a.length).join('|');
const HEURE = new RegExp(`(?<![\\p{L}-])(minuit|midi|(${NUM}) heures?)(?: (et quart|et demie?|moins le quart|moins (?:${NUM})|(?:${NUM})(?! (?:heure|minute|seconde|jour|petit)s?)))?(?![\\p{L}-])(?: (du matin|de l’après-midi|du soir))?`, 'giu');
const lues = texte => [...net(texte).matchAll(HEURE)].filter(m => !/^\d/.test(m[1])).map(([, h, n, reste, quand]) => {
  let t = /minuit/i.test(h) ? 0 : /midi/i.test(h) ? 720 : MOTS.get(n.toLowerCase()) * 60;
  if (reste) t += /quart/.test(reste) ? (/moins/.test(reste) ? -15 : 15) : /demi/.test(reste) ? 30 : /moins/.test(reste) ? -MOTS.get(reste.slice(6)) : MOTS.get(reste);
  return t + (quand && !/matin/.test(quand) && t < 720 ? 720 : 0);
});
/* une étiquette : 3 h 05, 15:40, 1 h 20, 45 min, 2 min 05 s, 3 heures et demie → son nombre */
const etiquette = s => {
  const x = net(s), m = /^(\d+) h(?: (\d+))?$/.exec(x) || /^(\d\d):(\d\d)$/.exec(x);
  if (m) return +m[1] * 60 + +(m[2] || 0);
  const v = /^(?:(\d+) min)?(?: ?(\d+) s)?$/.exec(x);
  if (v) return v[2] ? +(v[1] || 0) * 60 + +v[2] : +v[1];
  return lues(x.replace(/^\d+/, n => spell(+n).replace(/un$/, 'une')))[0];
};
/* « 2 heures et 15 minutes », « 3 minutes et 20 secondes » → le total dans la petite unité */
const duree = (s, sec) => { const x = net(s), n = u => +(new RegExp(`(\\d+) ${u}`).exec(x) || [0, 0])[1]; return sec ? n('minute') * 60 + n('seconde') : (/une heure/.test(x) ? 1 : n('heure')) * 60 + n('minute'); };

test('le lecteur du test sait lire l’heure ; les trois écritures du module disent la même', () => {
  assert.deepEqual(lues('Il est quatre heures moins le quart, midi et demi, une heure vingt-et-une, quinze heures quarante, trois heures de l’après-midi'), [225, 750, 81, 940, 900]);
  for (let t = 60; t < 1440; t++) {
    assert.equal(lues(lue(t))[0], t, lue(t));
    assert.equal(mod(lues(familier(t))[0]), mod(t), familier(t));
    assert.equal(etiquette(chiffres(t)), t); assert.equal(etiquette(affiche(t)), t);
  }
  assert.equal(familier(12 * 60 + 30), 'midi et demi'); assert.equal(familier(225), 'quatre heures moins le quart'); assert.equal(familier(710), 'midi moins dix');
});

test('contrat : champs, clé, niveau, réponse unique parmi des choix tous différents', () => {
  assert.equal(axis, 'ma.temps');
  for (const it of ITEMS) {
    assert.ok(it.axis === axis && KINDS.includes(it.kind) && it.leitner === false);
    assert.match(it.key, new RegExp(`^ma\\.temps:${it.kind}:[a-z0-9:._-]+$`));
    assert.equal(it.notion, it.notions[0]);
    for (const id of it.notions) assert.ok(NOTIONS[id] && it.A >= atLevel(NOTIONS[id].at) - 1e-9, `${id} avant sa date (${it.A})`);
    if (it.ui === 'pave') assert.ok(Number.isInteger(it.answer) && it.answer > 0 && it.answer <= 3600 && !it.choices, it.key);
    else if (it.ui === 'geste') assert.ok(it.kind === 'regler' && Number.isInteger(it.answer) && !it.choices, it.key);
    else if (it.ui === 'tuiles') assert.deepEqual([...it.data.tuiles].sort(), [...it.answer].sort(), it.key);
    else {
      assert.equal(it.ui, 'choix');
      const n = it.data.phrase || it.data.forme === 'mois' || /:p$/.test(it.key) ? 3 : it.data.forme === 'horloges' && it.notion === axis + ':heure' ? 3 : 4;
      assert.equal(it.choices.length, n, it.key + ' ' + it.choices.map(c => c.label));
      assert.equal(new Set(it.choices.map(c => c.label)).size, n, it.key);
      assert.equal(new Set(it.choices.map(c => String(c.value))).size, n, it.key);
      assert.equal(it.choices.filter(c => c.value === it.answer).length, 1, it.key);
    }
  }
});

test('même graine, même question ; niveaux hors bornes acceptés', () => {
  for (const A of [0, 0.7, 1.5, 2.6, 5.6]) assert.deepEqual(gen(A, makeRng('d' + A)), gen(A, makeRng('d' + A)));
  for (const A of [-1, 9, undefined, NaN]) assert.ok(gen(A, makeRng('h')).key);
});

test('lire : chaque heure proposée se relit, une seule est celle du cadran, même en comptant sur 12 heures', () => {
  let mots = 0, douze = 0;
  for (const it of de('lire', 'cadran')) {
    const { t, s } = it.data;
    if (s != null) { assert.equal(it.answer, mod(t) * 60 + s); assert.ok(net(bonne(it).label).endsWith(`min ${String(s).padStart(2, '0')} s`)); continue; }
    assert.ok(t >= 60 && t < 780 && it.answer === mod(t), it.key);
    const vues = it.choices.map(c => mod(etiquette(c.label)));
    assert.equal(new Set(vues).size, it.choices.length, it.key + vues);
    for (const c of it.choices) assert.equal(mod(etiquette(c.label)), c.value, c.label);
    for (const x of lues(it.explain)) assert.equal(mod(x), it.answer, it.explain);
    if (/heure|midi/.test(bonne(it).label)) mots++;
    if (t >= 720) douze++;
  }
  assert.ok(mots > 100 && douze > 10, `${mots} ${douze}`);
  for (const it of [...de('lire', 'horloges'), ...de('jour', 'horloges')]) {
    assert.equal(mod(it.data.t), it.answer);
    assert.equal(mod(etiquette(it.data.texte)), it.answer, it.data.texte);
    for (const x of [...lues(it.say), ...lues(it.explain)]) assert.equal(mod(x), it.answer, it.say + it.explain);
    for (const c of it.choices) assert.ok(mod(c.t) === c.value && /^petite aiguille .*, grande aiguille .*\d$/.test(c.label) && !/heure|\bh\b/.test(c.label), c.label);
  }
});

test('régler : but et départ tombent sur les graduations utiles ; avancer et reculer sont recalculés', () => {
  let bouge = 0, jour = 0;
  for (const it of de('regler')) {
    const { forme, but, depart, pas, sens, t24 } = it.data, x = mod(depart) / 2 - depart % 60 * 6, ecart = Math.min(mod(x, 360), mod(-x, 360));
    assert.ok(but === it.answer && but !== depart && but % pas === 0 && depart % pas === 0 && but >= 0 && but < 720 && depart >= 0 && depart < 720, it.key);
    assert.ok(ecart >= 40, `aiguilles l’une sur l’autre au départ : ${depart}`);
    if (forme === 'mettre') {
      assert.equal(mod(lues(it.say)[0]), but, it.say); assert.equal(mod(lues(it.explain)[0]), but, it.explain);
      if (pas < 60) assert.ok(Math.floor(depart / 60) !== Math.floor(but / 60) && depart % 60 !== but % 60, it.key + ' : les deux aiguilles sont à tourner');
      if (t24) { jour++; assert.equal(lues(it.say)[0], but + 720, it.say); }
    } else {
      const d = duree(it.prompt); bouge++;
      assert.equal(mod(depart + sens * d), but, it.prompt);
      assert.equal(mod(lues(it.say)[0]), depart, it.say); assert.equal(mod(lues(it.explain).at(-1)), but, it.explain); assert.equal(mod(etiquette(it.data.texte)), depart);
      assert.equal(it.prompt.startsWith('Avance'), sens > 0);
    }
  }
  assert.ok(bouge > 200 && jour > 40, `${bouge} ${jour}`);
  for (let A = 0; A <= 5; A += 0.5) { const rng = makeRng('g' + A); let n = 0; for (let k = 0; k < 200; k++) if (gen(A, rng).ui === 'geste') n++; assert.ok(n >= 12, `A=${A} : ${n} gestes sur 200`); }
});

test('la journée : 24 heures relues ; jamais l’heure du cadran parmi les réponses d’un affichage de l’après-midi', () => {
  for (const it of de('jour', 'aussi', 'affichage')) {
    const { t } = it.data;
    if (/:p$/.test(it.key)) { assert.equal(it.answer, t < 720 ? 'matin' : t < 1080 ? 'apresmidi' : 'soir', it.key); continue; }
    const vues = it.choices.map(c => etiquette(c.label));
    assert.ok(t > 720 && t < 1440 && vues.filter(x => x === t).length === 1, it.key + vues);
    assert.equal(etiquette(bonne(it).label), t);
    if (!/:d$/.test(it.key)) assert.ok(vues.every(x => mod(x) !== mod(t) || x === t), it.key + ' : ' + vues);      /* « 3 heures » serait juste aussi */
    assert.ok(lues(it.explain).includes(t) && lues(it.explain).every(x => mod(x) === mod(t)), it.explain);
    if (it.data.quand) assert.equal(it.data.quand, t < 1080 ? 'l’après-midi' : 'le soir');
  }
  for (const it of de('jour', 'moment', 'quand')) assert.equal(it.answer * 60, it.data.t);
  assert.equal(new Set(de('jour', 'moment').map(it => it.key)).size, 6);
});

test('durées : l’écart est refait, les bonds vont du début à la fin, les textes disent les bonnes heures', () => {
  const vus = {};
  for (const it of de('duree')) {
    const d = it.data, u = d.unite === 'heures' ? 60 : 1;
    vus[d.forme] = (vus[d.forme] || 0) + 1;
    if (d.forme === 'somme') { assert.equal(d.etapes[0] + d.etapes[1], it.answer); assert.equal(duree(it.explain.split('fait ')[1], true), it.answer, it.explain); continue; }
    assert.equal(d.a - d.de, d.dure, it.key); assert.ok(d.a < 1440 && d.dure > 0);
    assert.ok(d.bonds[0] === d.de && d.bonds.at(-1) === d.a && d.bonds.every((x, i) => !i || x > d.bonds[i - 1]) && d.bonds.length <= 10, it.key + d.bonds);
    assert.equal(it.answer * u, d.forme === 'duree' ? d.dure : d.forme === 'debut' ? d.de : d.a, it.key);
    if (it.choices && it.notion !== axis + ':duree.quart') {
      const vues = it.choices.map(c => etiquette(c.label));
      assert.equal(vues.filter(x => x === it.answer).length, 1, it.key + it.choices.map(c => c.label)); assert.equal(etiquette(bonne(it).label), it.answer);
    }
    if (d.sec) { assert.equal(duree(it.explain.split('fait ')[1], true), d.dure, it.explain); continue; }
    const say = lues(it.say).map(x => mod(x)), fin = lues(it.explain);
    if (d.forme === 'duree') { assert.deepEqual(say, [mod(d.de), mod(d.a)], it.say); if (/fait/.test(it.explain)) assert.equal(duree(it.explain.split('fait ')[1]), d.dure, it.explain); }
    else { assert.deepEqual(say, [mod(d.forme === 'debut' ? d.a : d.de)], it.say); assert.equal(fin.at(-1), it.answer, it.explain); }
    if (d.forme === 'etapes') assert.equal(d.etapes[0] + d.etapes[1], d.dure);
  }
  assert.ok(vus.duree > 200 && vus.fin > 60 && vus.debut > 40 && vus.etapes > 60 && vus.somme > 40, JSON.stringify(vus));
  for (const it of de('duree')) if (it.notion.endsWith('duree.min')) assert.equal(Math.floor(it.data.de / 60), Math.floor(it.data.a / 60), it.key);
});

test('unités : chaque « combien de… dans… » est recalculé avec une table à part', () => {
  const S = { seconde: 1, minute: 60, heure: 3600, jour: 86400, semaine: 604800, 'week-end': 172800 }, MO = { mois: 1, saison: 3, trimestre: 3, semestre: 6, année: 12, siècle: 1200, millénaire: 12000 };
  const taille = x => {
    const y = net(x).toLowerCase();
    if (/^\d+ h|min$|\d s$/.test(y)) return null;
    const n = /^\d+/.test(y) ? parseInt(y, 10) : /^dix /.test(y) ? 10 : /^trois quarts/.test(y) ? 0.75 : /demi-heure|demi-minute|demi-journée/.test(y) ? 0.5 : /quarts? d’heure/.test(y) ? 0.25 : 1;
    const mot = (/heure|minute|seconde|week-end|semaine|jour|mois|saison|trimestre|semestre|année|siècle|millénaire/.exec(y) || [])[0];
    return S[mot] ? ['s', n * S[mot]] : ['mois', n * MO[mot]];
  };
  let n = 0;
  for (const it of de('unites')) {
    const { gauche, droite, ordre, phrase } = it.data;
    if (ordre) { const v = it.choices.map(c => c.value).sort((a, b) => b - a); assert.ok(it.answer === v[0] && v[0] > v[1]); for (const c of it.choices) { const q = { 'une demi-heure': 30, 'un quart d’heure': 15, 'trois quarts d’heure': 45 }[c.label]; assert.equal(q || duree(c.label, /seconde/.test(it.hint)), c.value, c.label); } continue; }
    if (phrase) { assert.ok(!phrase.includes(it.answer)); continue; }
    if (/:(jours|bissextile)$/.test(it.key)) { assert.equal(it.answer, /bis/.test(it.key) ? 366 : 365); continue; }
    n++;
    if (!droite) { assert.equal(etiquette(bonne(it).label), it.answer); assert.equal(parseInt(gauche, 10), it.answer); continue; }
    const g = taille(gauche);
    if (!g) { assert.equal(etiquette(gauche) * (/^\d+ min$/.test(net(gauche)) && droite === 'secondes' ? 60 : 1), it.answer, it.key); continue; }
    const d = taille(droite);
    assert.ok(g[0] === d[0] && Math.abs(g[1] / d[1] - it.answer) < 1e-9, `${it.key} : ${gauche} = ${it.answer} ${droite}`);
  }
  assert.ok(n > 200);
});

test('calendrier : voisins, sauts, page du mois et siècles recalculés', () => {
  for (const it of de('calendrier')) {
    const d = it.data;
    if (d.forme === 'suite') {
      const L = LISTES[d.liste], k = /-(\d+)$/.test(it.key) ? +/-(\d+)$/.exec(it.key)[1] : 1, sens = /apres|dans/.test(it.key) ? 1 : -1;
      assert.ok(it.answer === L[d.a] && mod(d.de + sens * k, L.length) === d.a, it.key); assert.ok(it.prompt.includes(L[d.de]));
    } else if (d.forme === 'saison') assert.equal(it.answer, LISTES.saisons[d.a]);
    else if (d.forme === 'ranger') { const r = it.answer.map(x => LISTES[d.liste].indexOf(x)); assert.ok(r.every((x, i) => x >= 0 && (!i || x > r[i - 1])) && d.tuiles.join() !== it.answer.join(), it.key); }
    else if (d.forme === 'mois') assert.equal(it.answer, JOURS_DU_MOIS[d.mois]);
    else if (d.forme === 'siecle') {
      const R = { I: 1, V: 5, X: 10 }, romain = s => [...s].reduce((n, c, i, t) => n + (R[t[i + 1]] > R[c] ? -R[c] : R[c]), 0);
      assert.equal(it.answer, Math.ceil(d.an / 100)); for (const c of it.choices) assert.equal(romain(c.label.split('e ')[0]), c.value, c.label);
    } else {
      assert.equal(d.forme, 'page'); assert.ok(d.a <= JOURS_DU_MOIS[d.mois] && (!d.de || (d.de >= 2 && d.de < d.a)), it.key);
      if (d.fete) assert.equal(it.answer, d.a - d.de); else assert.equal(it.answer, LISTES.jours[(d.premier + d.a - 1) % 7], it.key);
      if (d.cache) assert.ok(it.prompt.includes(LISTES.jours[(d.premier + d.de - 1) % 7]), it.prompt);
    }
  }
});

test('textes : longueurs, typographie, accords ; tout ce que la voix lit se dit ; l’indice ne donne pas la réponse', () => {
  for (const it of ITEMS) {
    const d = it.data;
    assert.ok(it.prompt.length <= 60, `${it.prompt.length} : ${it.prompt}`);
    assert.ok(it.hint.length <= 110, `${it.hint.length} : ${it.hint}`);
    assert.ok(it.explain.length <= 160, `${it.explain.length} : ${it.explain}`);
    for (const t of [it.prompt, it.say || '', it.hint, it.explain, it.data.texte || '', ...(it.choices || []).map(c => c.label)]) assert.ok(!/\d heures? (moins )?(une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingt|trente|quarante|cinquante)\b/.test(net(t)), 'chiffres et lettres mêlés : ' + t);
    assert.ok(it.data.ordre || firstSentence(it.explain) === it.explain, 'la fin ne se lit pas après une bonne réponse : ' + it.explain);
    for (const t of [it.prompt, it.say || it.prompt, it.hint, it.explain, d.phrase || '', ...(it.choices || []).map(c => c.label)]) {
      assert.ok(!/ {2}|\s$|^\s|['"]| [.,]|undefined|NaN|null|false|\[object/.test(t), t);
      if (!/^\d\d:\d\d$/.test(t)) assert.equal(frTypo(t), t, 'typographie : ' + t);
      assert.ok(!/\b(de les?|à les?|que ils?|faux|erreur|raté)(?!\p{L})/iu.test(t), t);
      assert.ok(!/(?<![\d\u202F])[01]\u00A0(heure|minute|seconde|jour|an|année|petit)s/u.test(t), 'accord : ' + t);
      assert.ok(!/(?<!\d)(?:[2-9]|\d\d+)\u00A0(heure|minute|seconde|jour|petit)(?!\p{L})/u.test(t), 'accord : ' + t);
    }
    for (const t of [it.say || it.prompt, it.hint, it.explain]) assert.ok(!/[/()<>=×÷+]|\d ?h\b|\bmin\b|\d:\d/.test(net(t)), 'illisible par la voix : ' + t);
    const dedans = (net(it.hint).match(/\d+/g) || []).map(Number);
    if (typeof it.answer === 'number' && it.ui === 'pave') assert.ok(!dedans.includes(it.answer), `l’indice donne la réponse : ${it.key} ${it.hint}`);
    if (it.kind === 'lire' || it.kind === 'regler' || it.data.forme === 'affichage') for (const x of lues(it.hint)) assert.notEqual(mod(x), mod(it.answer), it.key + it.hint);
  }
});

test('aides et explications suivent le tirage : l’heure qui change ou non, le calcul des minutes, les deux aiguilles', () => {
  const heure = t => Math.floor(t / 60);
  let calculs = 0;
  for (const it of ITEMS) {
    const d = it.data, [de, a] = d.forme === 'avancer' ? [d.depart, d.but] : d.forme === 'debut' ? [d.a, d.de] : [d.de, d.a];
    if (d.forme === 'avancer' && !/heure/.test(it.prompt)) {
      assert.equal(/l’heure change\./.test(it.hint), heure(de) !== heure(a), it.key + ' ' + it.hint);
      assert.equal(/petit trait/.test(it.hint), d.pas === 1, it.key + ' ' + it.hint);
    }
    const c = / : (\d+) (plus|moins) (\d+), cela fait (\d+)/.exec(net(it.explain));
    if (c) {
      calculs++; assert.equal(+c[1] + (c[2] === 'plus' ? 1 : -1) * c[3], +c[4], it.explain); assert.equal(c[4] % 60, it.answer % 60, it.explain);
      assert.equal(/l’heure ne change pas/.test(it.explain), heure(de) === heure(a), it.key + ' ' + it.explain);
    }
    if (it.kind === 'lire' && d.s == null && d.t % 60) {
      assert.match(it.explain, /petite aiguille .*grande/, it.key);
      if (/ 45$/.test(net(d.texte || bonne(it).label))) assert.ok(!/moins|manque/.test(it.hint + it.explain), '6 h 45 se lit sans « moins » : ' + it.explain);
    }
    if (d.forme === 'moment' && d.t === 180) assert.ok(!/matin/.test(it.hint), 'à 3 heures, on dort : ' + it.hint);
    if (it.kind === 'unites' && it.ui === 'pave') assert.ok(!new RegExp(`(?<!\\p{L})${spell(it.answer)}(?!\\p{L})`, 'iu').test(it.hint), `l’indice donne la réponse : ${it.hint}`);
  }
  assert.ok(calculs > 40, `${calculs} calculs de minutes`);
});

test('variété : 12 questions sans redite, au moins 40 questions par demi-année', () => {
  for (let i = 0; i <= 11; i++) {
    const A = i / 2;
    for (let s = 0; s < 6; s++) {
      const rng = makeRng(`v${i}-${s}`), avoid = new Set();
      for (let k = 0; k < 12; k++) { const it = gen(A, rng, { avoid }); assert.ok(!avoid.has(it.key), it.key); avoid.add(it.key); }
    }
    const rng = makeRng('q' + i), cles = new Set();
    for (let k = 0; k < 600; k++) cles.add(gen(A, rng).key);
    assert.ok(cles.size >= 40, `A=${A} : ${cles.size} questions`);
  }
});

test('calendrier : notions et familles déclarables ; notion, type et verrou respectés ; module pur et léger', () => {
  assert.ok(CALENDAR.notions === NOTIONS && CALENDAR.families === FAMILIES);
  for (const [id, n] of Object.entries(NOTIONS)) {
    assert.ok(FAM_RE.test(id) && id.startsWith(axis + ':') && Number.isFinite(atLevel(n.at)) && FAMILIES[n.fam], id);
    assert.ok(['bo', 'livret', '2019', 'annee', 'courant', 'caramel'].includes(n.src), id);
    const rng = makeRng('n' + id), cles = new Set();
    for (let k = 0; k < 60; k++) { const it = gen(5, rng, { notion: id }); assert.equal(it.notions[0], id); cles.add(it.key); }
    assert.ok(cles.size >= 3, `${id} : ${cles.size} questions`);
  }
  for (const id of Object.keys(FAMILIES)) assert.ok(Object.values(NOTIONS).some(n => n.fam === id), id);
  for (const f of Object.values(FAMILIES)) assert.ok(/^[a-zà]/.test(f.child) && !/[.?!]$/.test(f.child) && f.adult && f.icon, f.child);
  const verrou = new Set([axis + ':heure', axis + ':h24']), rng = makeRng('verrou');
  for (let k = 0; k < 200; k++) assert.ok(!gen(1.5, rng, { locked: verrou }).notions.some(id => verrou.has(id)));
  assert.ok(gen(0, rng, { locked: new Set(Object.keys(NOTIONS)) }).key, 'tout verrouillé : une question quand même');
  for (const kind of KINDS) assert.equal(gen(1.5, rng, { kind }).kind, kind);
  const src = readFileSync(new URL('../js/content/maths/temps.js', import.meta.url), 'utf8');
  assert.ok(Buffer.byteLength(src) < 60000 && !/\bdocument\b|\bwindow\b|Math\.random|Date\.now/.test(src));
});

test('scène : passer le 12 change d’heure, la petite aiguille garde les minutes, l’aimant tient, le ciel suit l’heure', () => {
  assert.equal(suivre(355, 'minutes', 0, 5), 360, 'en avant');
  assert.equal(suivre(360, 'minutes', 330, 5), 355, 'en arrière');
  assert.equal(suivre(360, 'minutes', 354, 1), 359, 'à la minute');
  assert.equal(suivre(0, 'minutes', 93, 15), 15, 'aimant au quart d’heure');
  assert.equal(suivre(0, 'minutes', 45, 15), 7.5, 'entre deux graduations utiles : l’aiguille reste où est le doigt');
  assert.equal(suivre(15, 'heures', 92, 15), 195, '12 h 15 → 3 h 15');
  assert.equal(mod(suivre(675, 'heures', 10, 15)), 15, '11 h 15 → 12 h 15');
  assert.deepEqual([0, 480, 720, 960, 1140, 1260].map(moment), ['nuit', 'matin', 'midi', 'apresmidi', 'soir', 'nuit']);
});
