// Lullock tuning: one slow ring, eight petals, one star.
// Everything here is a calm number on purpose: the ring turns gently, nothing
// rushes, and the session winds down instead of speeding up.
export const PETALS = 8;
// Radians either side of the star where a petal glows and can be settled.
export const TOLERANCE = 0.1;
// Radians of ring turn per pixel of horizontal drag.
export const DRAG_SENSITIVITY = 0.005;
// Radians per arrow-key nudge.
export const KEY_STEP = 0.06;
// The breathing cue: slow breaths in and out, then sleep.
export const BREATHS = 3;
export const INHALE_SECONDS = 4;
export const EXHALE_SECONDS = 6;
// Quiet pause between the last settled petal and the first breath.
export const SETTLE_PAUSE_SECONDS = 1.2;
// How far the ring sways on its own while nobody touches it (radians).
export const IDLE_SWAY = 0.012;

// The night palette, from the brighter opening to the dim end.
export const COLORS = {
  skyStart: '#1b2340',
  skyEnd: '#04050a',
  moon: '#e9e4d2',
  petal: ['#8b7fb8', '#a89cc9', '#c9b8e0', '#7fa3b8', '#b87f9a', '#9a8fb8', '#b8a07f', '#7fb8a4'],
  petalSettled: '#4a4468',
  star: '#e8c87a',
  starGlow: 'rgba(232, 200, 122, 0.35)',
  text: '#cfc8e4',
  textDim: '#8a84a8',
  breathRing: '#b8a8d8',
};
