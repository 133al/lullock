// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh ring, turning it to each petal in turn and
// settling it, so the frame is what a real session looks like at that point.
// The layout is fixed, so the same shot always gives the same frame.
import { INHALE_SECONDS, PETALS } from './config.js';
import { STAR_ANGLE, createPuzzle, settlePetal } from './puzzle.js';

const STEP = (Math.PI * 2) / PETALS;

/** Turn the ring so petal `i` rests exactly under the star. */
function turnToPetal(state, i) {
  state.puzzle.angle = STAR_ANGLE - i * STEP;
}

/**
 * Set `state` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw.
 */
export function stageShot(name, state) {
  state.puzzle = createPuzzle();
  state.breath = { cycle: 0, phase: 'in', t: 0 };
  if (name === 'play') {
    for (let i = 0; i < 4; i += 1) {
      turnToPetal(state, i);
      settlePetal(state.puzzle, i);
    }
    // Rest the fifth petal in the glow zone, so the frame shows what settling looks like.
    turnToPetal(state, 4);
    return 'play';
  }
  if (name === 'end') {
    for (let i = 0; i < PETALS; i += 1) {
      turnToPetal(state, i);
      settlePetal(state.puzzle, i);
    }
    // Midway through the first slow breath in.
    state.breath = { cycle: 0, phase: 'in', t: INHALE_SECONDS / 2 };
    return 'breath';
  }
  return 'title';
}
