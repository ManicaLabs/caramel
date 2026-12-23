/* ----- panda (v2.12) : peluche ASSISE, très ronde, tête large, taches des yeux, écharpe noire aux épaules, plantes de
   pied tournées vers nous. Un pied et un bras par groupe de pattes, comme l'ours (bras .c-arm, pivot à l'épaule).
   Le bras du fond tient une tige de bambou. Yeux sur fond noir : liseré et traits blancs dans mount.css. ----- */
const BODY = 'M31.4,56.6C30.8,46 38.6,38 49.6,38C60.6,38 68.4,46 67.8,56.6C67.2,66.4 60.4,71.4 49.6,71.4C38.8,71.4 32,66.4 31.4,56.6Z';
const HEAD = 'M33.4,27.6C32.8,17.4 41,10.6 52.6,10.6C64.2,10.6 72.4,17.2 72,27.2C71.6,36.8 64,42 52.8,42C41.6,42 34,37 33.4,27.6Z';
const ARM = 'M-4.4,0C-5,4 -5,8 -4.2,10.6C-3.4,13.2 -1.6,14.2 .2,14.2C2.4,14.2 4.2,13 4.8,10.4C5.2,7.4 5,3.6 4.4,0C3.8,-3.6 -3.8,-3.6 -4.4,0Z';

export default (c, K) => {
  const { P, E, C, G, LINE, HL, FRAME, OUT, INK, st, op, pv, mapPath, affine } = K, blk = c.mane, soft = c.inner, pad = '#e8a3a8';
  const foot = (x, deg) => G('c-leg', E(x, 66.9, 6.9, 6, blk, OUT + ` transform="rotate(${deg} ${x} 66.9)"`)
    + E(x, 68.4, 3, 2.2, pad) + C(x - 3.4, 64.8, 1.1, pad) + C(x, 63.6, 1.2, pad) + C(x + 3.4, 64.8, 1.1, pad));
  const arm = (x, y, deg, cls, held = '') => {
    const f = affine(x, y, 1, deg), fr = [x - 9, y - 4, 18, 22];
    return G('c-leg c-arm ' + cls, FRAME(fr) + held + P(mapPath(ARM, f), blk, OUT)
      + LINE(mapPath('M-2.6,2C-3,5 -3,7 -2.6,9', f), 1.1, soft), pv(fr, x, y));
  };
  const bamboo = LINE('M72.6,60.6L77.6,38.4', 5.2) + LINE('M72.6,60.6L77.6,38.4', 3, '#8cc152') + LINE('M74.4,46.4l3,.7M73,53.6l2.8,.7', 1, '#5d9132')
    + P('M77,41C80.4,36.6 85,36 88,37.6C85.4,41.4 81,42.8 77,41ZM77.4,39.4C75.4,35 76.6,31 79.4,28.8C81.6,32.6 80.8,36.8 77.4,39.4Z', '#6fae4e', st(1.3));
  return {
    hip: 64, bx: 49.6, order: ['tail', 'legsB', 'body', 'legsF'],
    shadow: E(49.6, 74.2, 21, 2.8, INK, op('.16')),
    tail: { tip: C(32.4, 64.6, 3.8, c.body, OUT), base: '', pivot: [34, 65], frame: [21, 53, 22, 22], tipO: '80% 60%' },
    legsB: [foot(64.4, 20), arm(63.8, 47, -52, 'c-arm-f', bamboo)],
    legsF: [foot(39.4, -14), arm(36.6, 47, 14, 'c-arm-n')],
    body: P(BODY, c.body)
      + P('M34,46.4C37.4,41.2 43,38 49.6,38C56.2,38 61.8,41.2 65.2,46.4C61,50.6 55.6,52 49.6,52C43.6,52 38.2,50.6 34,46.4Z', blk)
      + E(50.4, 66, 12, 4.4, c.shade || '#eadfd6', op('.7')) + LINE(BODY, K.SW),
    head: {
      earL: C(37.6, 14, 6.2, blk, OUT) + C(38.2, 14.8, 3.1, soft), earR: C(67.4, 13.4, 5.9, blk, OUT) + C(66.8, 14.2, 2.9, soft),
      maneB: '', maneF: '', extra: '',
      base: P(HEAD, c.body, OUT) + HL(44.4, 15.4, 3.6, 1.4, -28)
        + E(46.2, 27.6, 5.4, 6.7, blk, ' transform="rotate(28 46.2 27.6)"') + E(64.6, 27.2, 4.8, 6.2, blk, ' transform="rotate(-28 64.6 27.2)"')
    },
    face: {
      eyes: [[47.2, 26.4, 1.06], [63.8, 26, 0.98]], lid: blk, blush: '#ff8fa0',
      cheeks: [[39.6, 34.6, 1.1], [67.8, 34, 0.86]],
      nose: P('M52.8,31.2C52.8,29.4 59,29.4 59,31.2C59,32.9 56.8,34.2 55.9,34.2C55,34.2 52.8,32.9 52.8,31.2Z', c.nose, st(1)) + E(54.6, 30.7, 1.1, 0.5, '#fff', op('.5')),
      mouth: [55.9, 35.6, 5.4, 'c']
    },
    snout: 7, headPivot: [51.6, 41], headFrame: [22, -14, 62, 64],
    anchors: {
      top: [52.8, 11.2, -2, 1], neck: [56.4, 43.6, -6, 1.12], back: [30.8, 56, -84, 0.9], tail: [31.6, 63.4, -30, 0.8],
      wings: [38, 46, 0, 0.95], chest: [51.4, 54.4]
    }
  };
};
