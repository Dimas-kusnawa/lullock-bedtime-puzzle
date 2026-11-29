// The session's state: one dial of eight wedges, each a slice of a
// moonlit garden. A wedge starts turned out of place; turn it until
// its slice joins the picture, and it settles with a soft glow and
// never turns again. Each settled wedge dims the room a little more
// and quiets the lullaby a little more. When all eight have settled,
// the session closes on slow breathing. No score, no timer, no fail.

import { BREATH, DIAL, STEP_ANGLE, TURN_SECONDS, WEDGES } from './config.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_BREATH = 'breath';
export const PHASE_NIGHT = 'night';

export function createWorld(random) {
  const world = {
    phase: PHASE_TITLE,
    wedges: [],
    selected: 0,
    settledCount: 0,
    dim: 0,
    quiet: 0,
    breathT: 0,
    breathCount: 0,
    breathPhase: 'in',
    breathProgress: 0,
    settlePulse: 0,
    elapsed: 0,
  };

  function shuffle() {
    world.wedges = [];
    for (let i = 0; i < WEDGES; i++) {
      // A wedge never starts solved, so the dial always needs turning.
      const steps = 1 + random.int(0, WEDGES - 2);
      world.wedges.push({
        index: i,
        steps,
        angle: steps * STEP_ANGLE,
        target: steps * STEP_ANGLE,
        settled: false,
        turning: false,
      });
    }
    world.settledCount = 0;
    world.dim = 0;
    world.quiet = 0;
    world.breathT = 0;
    world.breathCount = 0;
    world.breathPhase = 'in';
    world.breathProgress = 0;
  }

  shuffle();

  function begin() {
    if (world.phase === PHASE_TITLE) world.phase = PHASE_PLAY;
  }

  function pick(x, y) {
    if (world.phase !== PHASE_PLAY) return;
    const dx = x - DIAL.x;
    const dy = y - DIAL.y;
    const r = Math.hypot(dx, dy);
    if (r > DIAL.radius || r < DIAL.inner) return;
    let angle = Math.atan2(dy, dx);
    if (angle < 0) angle += Math.PI * 2;
    world.selected = Math.floor(angle / STEP_ANGLE) % WEDGES;
  }

  function turn(direction) {
    if (world.phase !== PHASE_PLAY) return false;
    const wedge = world.wedges[world.selected];
    if (!wedge || wedge.settled || wedge.turning) return false;
    wedge.steps = (wedge.steps + direction + WEDGES) % WEDGES;
    wedge.target += direction * STEP_ANGLE;
    wedge.turning = true;
    return true;
  }

  function update(dt) {
    world.elapsed += dt;
    if (world.settlePulse > 0) world.settlePulse = Math.max(0, world.settlePulse - dt);
    // Each wedge eases toward its target angle, never snapping.
    const speed = STEP_ANGLE / TURN_SECONDS;
    for (const wedge of world.wedges) {
      if (!wedge.turning) continue;
      const diff = wedge.target - wedge.angle;
      const step = Math.sign(diff) * Math.min(Math.abs(diff), speed * dt);
      wedge.angle += step;
      if (Math.abs(wedge.target - wedge.angle) < 0.001) {
        wedge.angle = wedge.target;
        wedge.turning = false;
        if (wedge.steps === 0 && !wedge.settled) {
          wedge.settled = true;
          world.settledCount += 1;
          world.settlePulse = 1;
          world.dim = (world.settledCount / WEDGES) * 0.68;
          world.quiet = world.settledCount / WEDGES;
          if (world.settledCount >= WEDGES) {
            world.phase = PHASE_BREATH;
            world.breathT = 0;
            world.breathCount = 0;
            world.breathPhase = 'in';
          }
        }
      }
    }
    if (world.phase === PHASE_BREATH) {
      world.breathT += dt;
      const cycle = BREATH.inSeconds + BREATH.outSeconds;
      const inCycle = world.breathT % cycle;
      world.breathPhase = inCycle < BREATH.inSeconds ? 'in' : 'out';
      world.breathProgress =
        world.breathPhase === 'in'
          ? inCycle / BREATH.inSeconds
          : (inCycle - BREATH.inSeconds) / BREATH.outSeconds;
      world.breathCount = Math.floor(world.breathT / cycle);
      if (world.breathCount >= BREATH.breaths) world.phase = PHASE_NIGHT;
    }
  }

  function restart() {
    shuffle();
    world.phase = PHASE_PLAY;
  }

  return { state: world, begin, pick, turn, update, restart };
}
