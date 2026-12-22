export type StickKey = 'left' | 'right' | 'up' | 'down';

/**
 * Directions tenues par le joystick. Une direction prise se relâche plus bas qu'elle ne s'enclenche :
 * un pouce qui tremble ne la fait pas clignoter. « Haut » demande un geste franc, car il fait souvent sauter.
 */
export function stickKeys(x: number, y: number, held: ReadonlySet<StickKey>, scheme: string): Set<StickKey> {
  const next = new Set<StickKey>();
  const test = (key: StickKey, value: number, from: number) => {
    if (value > (held.has(key) ? from * 0.7 : from)) next.add(key);
  };
  let [ax, ay] = [x, scheme === 'lr-action' ? 0 : y];
  if (scheme === 'dpad-only') {
    // cases d'un labyrinthe : une seule direction à la fois, celle en cours garde l'avantage
    const vertical = held.has('up') || held.has('down');
    const horizontal = held.has('left') || held.has('right');
    if (Math.abs(ax) * (horizontal ? 1.4 : 1) >= Math.abs(ay) * (vertical ? 1.4 : 1)) ay = 0;
    else ax = 0;
  }
  test('left', -ax, 0.3);
  test('right', ax, 0.3);
  test('up', -ay, 0.5);
  test('down', ay, 0.5);
  return next;
}
