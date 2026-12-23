/* ----- panda roux (v2.12) : roux, ventre et pattes brun sombre, masque blanc, larmes rousses, grandes oreilles bordées
   de blanc, très grosse queue annelée dressée derrière lui (contour sous les anneaux : base0, comme le chat). ----- */
const BODY = 'M29.4,49.6C33,45 42,44.2 49.6,44.6C56.6,45 62.6,47 64,52.4C65.2,58 62.4,62.6 56.4,63.8C49,65 37,65 31.6,63.8C25.8,62.4 25.4,54 29.4,49.6Z';
const HEAD = 'M45.6,33.6C45,23.6 53,17 64,17C75,17 82.8,23.4 82.4,33C82,42.2 74.6,46.6 64.2,46.6C53.6,46.6 46.2,42.6 45.6,33.6Z';

export default (c, K) => {
  const { P, E, LINE, HL, OUT, INK, SW, st, op, dark } = K, white = c.muzzle, ring = '#f4b06a', limb = { ...c, body: c.belly, shade: dark(c.belly, 0.35) };
  const L = (x, far) => K.leg(x + 1.2, 56, 5.4, limb, far, 'paw');
  const tb = 'M31,57.4C21,60.4 12.6,55.4 12,45', tt = 'M12,45.6C11.4,37.4 12.6,31 16.4,26.4', W = 11.4;
  const rings = d => LINE(d, W, c.body) + LINE(d, W, ring, ' stroke-dasharray="3.4 4.6" stroke-dashoffset="-3" stroke-linecap="butt"');
  const ear = d => P(d[0], white, OUT) + P(d[1], c.mane);
  return {
    hip: 56, bx: 45,
    shadow: E(45, 74.2, 23.5, 2.8, INK, op('.16')),
    tail: {
      base0: LINE(tb, W + SW * 2), base: rings(tb),
      tip: LINE(tt, W + SW * 2) + rings(tt) + LINE('M15.2,28.2L16.4,26.4', W, c.mane) + HL(12.4, 34, 1.2, 3.4, 10),
      pivot: [31, 57.4], frame: [0, 16, 34, 52], tipO: '50% 100%'
    },
    legsB: [L(29.4, 1), L(34.6, 0)], legsF: [L(50, 1), L(55.2, 0)],
    body: P(BODY, c.body) + P('M29.6,62.8C36,59.4 47,58.8 54.4,57C59.4,55.6 62.4,52.6 62.6,49.6C64.6,52 65,56 63.6,59C62.4,61.8 60,63.2 56.4,63.8C49,65 36,65 29.6,62.8Z', c.belly)
      + LINE(BODY, SW) + HL(39, 47.6, 5, 1.3, -4),
    head: {
      earL: ear(['M48.6,29C44.6,22.6 43.4,14.8 45.8,11.6C50.4,10.4 56.8,14.2 60.2,19.8Z', 'M50.4,25.4C47.8,21 47,16.6 48.2,14.6C51.2,14.4 54.8,17 57,20.2Z']),
      earR: ear(['M69.2,19.4C72.2,13.6 78,9.8 82.4,10.8C84.8,14 83.8,21.6 80,27.8Z', 'M72.2,19.8C74.2,16.4 77.6,13.8 80.4,13.8C81.6,15.8 81,20.2 78.6,24.4Z']),
      maneB: '', maneF: '', extra: '',
      base: P(HEAD, c.body)
        /* joues et museau blancs, taches des sourcils, larmes rousses des yeux aux coins de la bouche */
        + P('M46,36C47.6,33.6 51.4,33.6 54,36.4C56,38.6 57.4,38 59.4,36C61.4,34 64,33 67.2,33C70.4,33 72.2,34.4 73.6,36.2C75,37.8 76,37.8 77.4,36C79,34 81,33.4 82.2,34.4C81.4,42.6 74.2,46.6 64.2,46.6C54,46.6 46.8,43.2 46,36Z', white)
        + E(55, 23.8, 3.5, 2.2, white, ' transform="rotate(-24 55 23.8)"') + E(73, 23.2, 3, 2, white, ' transform="rotate(24 73 23.2)"')
        + LINE('M56.4,36C56.4,39.6 57.6,42 59.4,43.8M75.4,35.6C75.6,38.6 75,41 74,42.8', 2.6, dark(c.body, 0.18))
        + LINE(HEAD, SW) + HL(64, 19.8, 4, 1.2)
    },
    face: {
      eyes: [[56.8, 31.4, 1.06], [73, 31, 0.96]], lid: c.body,
      cheeks: [[51.4, 38.6, 1.05], [78.4, 38, 0.76]],
      nose: P('M63.8,35.4C63.8,33.6 70,33.6 70,35.4C70,37.1 67.8,38.4 66.9,38.4C66,38.4 63.8,37.1 63.8,35.4Z', c.nose, st(1)) + E(65.6, 34.9, 1.1, 0.5, '#fff', op('.5')),
      mouth: [66.9, 39.8, 5.4, 'c']
    },
    headPivot: [59, 45.4], headFrame: [36, -12, 62, 72],
    anchors: {
      top: [64, 17.4, -3, 0.95], neck: [59.4, 47.4, 6, 1], back: [42, 45.4, -2, 0.96], tail: [13.4, 41, 80, 0.95],
      wings: [44, 47, 0, 0.95], chest: [58.6, 55.4]
    }
  };
};
