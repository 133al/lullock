// The puzzle: one ring of petals turning under one fixed star.
// A petal settles when the player rests it under the star and lets go.
// There is no score, no timer and no fail state: an unsettled petal simply waits.
import { PETALS, TOLERANCE } from './config.js';

const STEP = (Math.PI * 2) / PETALS;
/** The star waits at the top of the ring. */
export const STAR_ANGLE = -Math.PI / 2;

export function createPuzzle() {
  return {
    angle: 0,
    settled: new Array(PETALS).fill(false),
    settledCount: 0,
  };
}

/** Wrap any angle into (-PI, PI]. */
export function wrapAngle(angle) {
  let a = angle % (Math.PI * 2);
  if (a > Math.PI) a -= Math.PI * 2;
  if (a <= -Math.PI) a += Math.PI * 2;
  return a;
}

/** The shortest signed distance between two angles. */
export function angleDiff(a, b) {
  return wrapAngle(a - b);
}

/** Where petal `i` sits right now, given the ring's turn. */
export function petalAngle(puzzle, i) {
  return wrapAngle(puzzle.angle + i * STEP);
}

/**
 * The unsettled petal resting under the star, if any: the closest one inside
 * the tolerance. Returns -1 when no petal is in the glow zone.
 */
export function glowPetal(puzzle) {
  let best = -1;
  let bestDistance = Infinity;
  for (let i = 0; i < PETALS; i += 1) {
    if (puzzle.settled[i]) continue;
    const distance = Math.abs(angleDiff(petalAngle(puzzle, i), STAR_ANGLE));
    if (distance < TOLERANCE && distance < bestDistance) {
      bestDistance = distance;
      best = i;
    }
  }
  return best;
}

/** Lock a petal in place. Returns true when it was newly settled. */
export function settlePetal(puzzle, i) {
  if (i < 0 || i >= PETALS || puzzle.settled[i]) return false;
  puzzle.settled[i] = true;
  puzzle.settledCount += 1;
  return true;
}

export function allSettled(puzzle) {
  return puzzle.settledCount >= PETALS;
}

/** How far the session has wound down, 0 at the start, 1 when the ring is still. */
export function windDown(puzzle) {
  return puzzle.settledCount / PETALS;
}
