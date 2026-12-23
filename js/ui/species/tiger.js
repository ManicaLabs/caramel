/* ----- tigre (v2.12) : grosse carrure, épaules hautes, larges pattes, oreilles rondes à dos noir, favoris blancs rayés,
   museau large, marque du front ; rayures en flèches et grosse queue annelée au bout noir. ----- */
const BODY = 'M25.4,49.6C28.6,43.4 37,42.6 44,43C51,41 61,42.4 64.6,48.8C67.4,55 65,61.8 58.4,63.4C49.6,65 35.4,65 29,63.6C22.4,61.8 21.4,55 25.4,49.6Z';
const HEAD = 'M45.2,31C45,20.8 53.2,14.8 64.4,14.8C75.6,14.8 83.4,20.6 83.2,30.4L86.4,36.4L82.6,37L82.8,41.6L78.4,41.2C75.2,45.4 70.4,47.4 65,47.4C59,47.4 53.4,45.6 50,42L45,43L46,38L41.4,37.4Z';

export default (c, K) => {
  const { P, E, C, LINE, HL, OUT, INK, SW, st, op } = K, ink = c.mane, limb = { ...c, shade: K.dark(c.body, 0.2) };
  const L = (x, far) => K.leg(x + 1.2, 55, 6.8, limb, far, 'paw') + (far ? '' : P(`M${x},60.4l4.6,1.1l-4.6,1.3zM${x},64.4l3.8,1l-3.8,1.2z`, ink));
  const tb = 'M29,54.4C19.6,56.6 12.4,52.6 12.2,44.4', tt = 'M12.2,45C12,38 15.4,33 20.4,33.4', W = 6.8;
  const tube = (d, off) => LINE(d, W, c.body) + LINE(d, W, ink, ` stroke-dasharray="2.4 4.4" stroke-dashoffset="${off}" stroke-linecap="butt"`);
  /* rayure en flèche qui descend du dos */
  const stripe = (x, h) => P(`M${x - 1.9},43.4C${x - 0.6},47 ${x - 1.6},${46 + h * 0.6} ${x - 3},${44.6 + h}C${x + 1.2},${43 + h} ${x + 2.6},47.6 ${x + 1.9},43.2Z`, ink);
  return {
    hip: 56, bx: 45,
    shadow: E(45, 74.2, 25, 2.9, INK, op('.17')),
    tail: {
      base0: LINE(tb, W + SW * 2), base: tube(tb, -3),
      tip: LINE(tt, W + SW * 2) + tube(tt, -2) + LINE('M17.4,33.8C18.4,33.4 19.4,33.3 20.4,33.4', W, ink),
      pivot: [29, 54.4], frame: [2, 24, 32, 38], tipO: '30% 100%'
    },
    legsB: [L(26.6, 1), L(32.6, 0)], legsF: [L(48.4, 1), L(55, 0)],
    body: P(BODY, c.body) + E(44, 61.4, 12, 2.6, c.belly)
      + P('M52,46.4C57,51.4 57.6,57 55,62.6C61,63.4 65.4,59.6 65.6,54.4C65.6,50 62,46 58,44.6Z', c.belly)
      + stripe(31.4, 9.6) + stripe(37.8, 11.4) + stripe(44.4, 11) + P('M23.4,55.4L29.4,56.6L23.8,58.8Z', ink)
      + LINE(BODY, SW) + HL(35, 45.8, 2.2, 0.9, -4),
    head: {
      earL: C(50, 17, 6.4, ink, OUT) + C(51.4, 18.4, 3.7, c.inner),
      earR: C(78.8, 16.4, 6, ink, OUT) + C(77.6, 17.8, 3.4, c.inner),
      maneB: '', maneF: '', extra: '',
      base: P(HEAD, c.body)
        /* favoris et museau blancs */
        + P('M41.4,37.4L47.6,33.4C50.8,34.8 52.6,37.4 55.6,37.4C58.6,37.2 60.4,33 66.2,33C72,33 73.4,36.8 75.6,37C78.2,37.2 79.8,34.4 83.4,32.4L86.4,36.4L82.6,37L82.8,41.6L78.4,41.2C75.2,45.4 70.4,47.4 65,47.4C59,47.4 53.4,45.6 50,42L45,43L46,38Z', c.belly)
        + E(56.4, 25.4, 4, 2.2, c.belly, ' transform="rotate(-14 56.4 25.4)"') + E(74.8, 25, 3.5, 2, c.belly, ' transform="rotate(14 74.8 25)"')
        /* marque du front, tempes et joues rayées */
        + LINE('M65.6,15.8V25.4M61,18.2Q65.6,20.4 70.2,18M61.8,22Q65.6,23.8 69.4,21.8', 2, ink)
        + P('M46,25.4L52.4,26.4L45.4,28.6ZM45.6,31.2L50.4,31.2L44.4,34ZM83,24.8L77.8,26L83.4,28ZM83.2,30.6L79.6,30.8L84.6,33.2ZM47,40.6L52,38.6L49.4,41.8ZM81.6,40L77.8,38.4L79.4,41.2Z', ink)
        + LINE(HEAD, SW)
    },
    face: {
      eyes: [[57.2, 30.8, 1.04], [74.6, 30.4, 0.95]], lid: c.body,
      cheeks: [[52.6, 37, 0.95], [79.2, 36.4, 0.7]],
      nose: P('M62.6,34.8C62.6,33.2 70,33.2 70,34.8C70,36.6 67.4,38.4 66.3,38.4C65.2,38.4 62.6,36.6 62.6,34.8Z', c.nose, st(1.1)) + E(64.8, 34.4, 1.2, 0.5, '#fff', op('.55'))
        + LINE('M60.6,39.6h.1M59.4,41.6h.1M72.2,39.4h.1M73.2,41.4h.1', 1.1),
      mouth: [66.3, 40.2, 6.4, 'c']
    },
    headPivot: [60, 45.6], headFrame: [34, -14, 64, 74],
    anchors: {
      top: [64.4, 15.4, -3, 0.95], neck: [59.6, 48, 6, 1.06], back: [40, 43.4, -2, 1], tail: [13.6, 48, 70, 0.9],
      wings: [43, 45, 0, 0.98], chest: [59.6, 55.6]
    }
  };
};
