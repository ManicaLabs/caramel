/* ----- hippopotame (gros ballon mauve, museau énorme et doux aux deux narines, petites dents carrées, toutes petites
   oreilles ; les dents sont dans .c-nose : devant la bouche ouverte) ----- */
export default (c, K) => {
  const { P, E, G, LINE, HL, OUT, INK, op, st, dark, leg, pts } = K;
  const s = {};
  s.hip = 60; s.bx = 44;
  s.shadow = E(45, 74.2, 28, 2.9, INK, op('.16'));
  s.tail = {
    tip: P('M13.6,52.6C10.6,53 9.4,56 10.8,58.6C12.4,59.8 15.6,59 16.4,56.6C16.6,54.8 15.4,53 13.6,52.6Z', c.mane, OUT),
    base: LINE('M22,46C17.6,46.4 14.8,49.4 14,54', 5.2) + LINE('M22,46C17.6,46.4 14.8,49.4 14,53.4', 2.8, c.body),
    pivot: [22, 46], frame: [4, 38, 22, 28], tipO: '60% 0%'
  };
  const cl = { ...c, paw: c.belly };
  const L = (x, far) => leg(x + 1.2, 60, 8, cl, far, 'paw');
  s.legsB = [L(22.4, 1), L(28.6, 0)];
  s.legsF = [L(46, 1), L(52, 0)];
  const BODY = 'M18.6,51C18.2,40.6 26,34.6 37,34.2C49,33.8 60,37 63.8,45C67.4,54 64.4,63.6 55.6,66.4C46.4,69 33.4,68.8 26.6,66.4C20.6,64 18.8,57.6 18.6,51Z';
  s.body = P(BODY, c.body)
    + P('M29,67C29.4,60.4 36.6,57.6 45.6,57.8C53.6,58 60,55.4 64.8,51C66.4,58.6 62.8,64.4 55.6,66.4C47.4,68.6 36,68.8 29,67Z', c.belly)
    + LINE(BODY, 2.3) + LINE('M24.4,54.6C25.2,58.6 27.4,61 30.4,62', 1.2, dark(c.body, 0.25), op('.6'))
    + HL(31, 39.4, 6.4, 1.9, -14);
  const ear = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})">` + P('M-3.2,2.6C-4.4,-1.6 -2.6,-5.2 0,-5.2C2.6,-5.2 4.4,-1.6 3.2,2.6Z', c.body, OUT) + E(0, -0.6, 1.5, 2.2, c.inner) + '</g>';
  /* crâne et museau d'un seul contour : une poire couchée, bien plus large en bas */
  const HEAD = 'M51.4,31C51.4,22.6 58.4,17.4 66.4,17.4C74.6,17.4 80.4,21.8 81.6,28.4C89.6,29.4 95.4,35 95.4,42.4C95.4,51 87,56.4 74.6,56.4C61.6,56.4 53,51.6 52.4,43C52.2,39.8 52.8,37.4 53.4,36C52,34.6 51.4,33 51.4,31Z';
  const base = P(HEAD, c.body)
    + P('M53.6,43.2C53.6,35.4 61.6,31 74.2,31C86.4,31 94.3,35 94.3,42.4C94.3,50.4 86.4,55.2 74.6,55.2C62,55.2 53.8,50.8 53.6,43.2Z', c.muzzle)
    + LINE(HEAD, 2.3) + HL(59.4, 21.8, 3, 1.4, -32) + HL(67.8, 33.8, 3.6, 1.2, -4);
  const tooth = x => P(`M${pts([x - 1.7, 47.6])}V50.2Q${pts([x - 1.6, 51.6])} ${pts([x, 51.6])}Q${pts([x + 1.6, 51.6])} ${pts([x + 1.7, 50.2])}V47.6Z`, '#fff', st(1.1));
  s.head = { earL: ear(56.6, 20, -30), earR: ear(76, 19, 30), maneB: '', base, maneF: '', extra: '' };
  s.face = {
    eyes: [[61.8, 26.4, 1.02], [73, 26, 0.98]], lid: c.body,
    cheeks: [[59.4, 42.2, 1.3], [91, 41.4, 0.9]],
    nose: E(70.4, 37.4, 1.8, 2.2, c.nose, ' transform="rotate(14 70.4 37.4)"') + E(81.8, 37.2, 1.7, 2.1, c.nose, ' transform="rotate(-14 81.8 37.2)"')
      + G('c-teeth', tooth(70.6) + tooth(82)),
    mouth: [76.3, 46.8, 15, 's']
  };
  s.snout = 13; s.headPivot = [58, 46]; s.headFrame = [38, -12, 62, 72];
  s.anchors = {
    top: [66.4, 17.8, -3, 0.88], neck: [58.6, 55.4, 6, 1.2], back: [39, 35.8, -2, 1.08], tail: [17, 48, -40, 0.85],
    wings: [40, 38, 0, 1], chest: [56, 62]
  };
  return s;
};
