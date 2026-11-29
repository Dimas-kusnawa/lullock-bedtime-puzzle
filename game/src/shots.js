// Staged scenes for screenshots: ?shot=start|play|dim|end (with &seed=N)
// paints one moment of a session instead of running the loop, then
// sets window.__shotReady once it has been painted twice.

import { PHASE_BREATH, PHASE_PLAY, PHASE_TITLE } from './world.js';
import { WEDGES } from './config.js';

export function stageShot(name, world) {
  const state = world.state;
  if (name === 'start') {
    state.phase = PHASE_TITLE;
    return;
  }
  if (name === 'play' || name === 'dim') {
    state.phase = PHASE_PLAY;
    const settled = name === 'play' ? 3 : 6;
    for (let i = 0; i < WEDGES; i++) {
      const wedge = state.wedges[i];
      if (i < settled) {
        wedge.steps = 0;
        wedge.angle = 0;
        wedge.target = 0;
        wedge.settled = true;
      } else {
        wedge.steps = 2;
        wedge.angle = wedge.steps * ((Math.PI * 2) / WEDGES);
        wedge.target = wedge.angle;
        wedge.settled = false;
      }
    }
    state.settledCount = settled;
    state.dim = (settled / WEDGES) * 0.68;
    state.quiet = settled / WEDGES;
    state.selected = settled;
    return;
  }
  if (name === 'end') {
    state.phase = PHASE_BREATH;
    for (const wedge of state.wedges) {
      wedge.steps = 0;
      wedge.angle = 0;
      wedge.target = 0;
      wedge.settled = true;
    }
    state.settledCount = WEDGES;
    state.dim = 0.68;
    state.quiet = 1;
    state.breathT = 2.2;
    state.breathPhase = 'in';
    state.breathProgress = 0.55;
    state.breathCount = 0;
  }
}
