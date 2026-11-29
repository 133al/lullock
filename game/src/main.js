// Lullock: one slow ring, eight petals, one star, and a breath at the end.
// The session runs title -> play -> breath -> done, and nothing in it can be
// lost: a petal that is not settled yet simply waits for the next turn.
import { BREATHS, EXHALE_SECONDS, IDLE_SWAY, INHALE_SECONDS, SETTLE_PAUSE_SECONDS } from './config.js';
import { chime, ensureAudio, isMuted, quietHum, toggleMuted } from './audio.js';
import { attachInput } from './input.js';
import { allSettled, createPuzzle, glowPetal, settlePetal, windDown } from './puzzle.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const context = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

const state = {
  screen: 'title',
  puzzle: createPuzzle(),
  breath: { cycle: 0, phase: 'in', t: 0 },
  glow: -1,
  time: 0,
  settlePause: 0,
  started: false,
};

/** The screen-reader line, kept in step with what the player can see. */
function announce(text) {
  if (status) status.textContent = text;
}

/** Try to settle the petal glowing under the star, with a chime and a dimming. */
function trySettle() {
  if (state.screen !== 'play') return;
  const petal = glowPetal(state.puzzle);
  if (petal < 0) return;
  if (!settlePetal(state.puzzle, petal)) return;
  chime();
  quietHum(windDown(state.puzzle));
  const left = 8 - state.puzzle.settledCount;
  announce(left === 0 ? 'The ring is still. Breathe with it.' : `${left} petals left to settle.`);
  if (allSettled(state.puzzle)) {
    state.settlePause = SETTLE_PAUSE_SECONDS;
  }
}

function beginBreathing() {
  state.screen = 'breath';
  state.breath = { cycle: 0, phase: 'in', t: 0 };
  announce('Breathe in, slowly.');
}

function beginAgain() {
  state.puzzle = createPuzzle();
  state.breath = { cycle: 0, phase: 'in', t: 0 };
  state.settlePause = 0;
  state.screen = 'play';
  state.started = true;
  announce('The ring is turning again. Settle each petal under the star.');
  quietHum(0);
}

const input = attachInput(canvas, {
  onDrag(delta) {
    if (state.screen === 'done') {
      beginAgain();
      return;
    }
    if (state.screen === 'title') {
      state.screen = 'play';
      state.started = true;
      announce('Settle each petal under the star. Let go to settle it.');
    }
    if (state.screen !== 'play') return;
    state.puzzle.angle += delta;
  },
  onRelease() {
    if (state.screen === 'play') trySettle();
  },
  onNudge(step) {
    if (state.screen === 'done') {
      beginAgain();
      return;
    }
    if (state.screen === 'title') {
      state.screen = 'play';
      state.started = true;
    }
    if (state.screen !== 'play') return;
    state.puzzle.angle += step;
  },
  onSettle() {
    if (state.screen === 'done') {
      beginAgain();
      return;
    }
    if (state.screen === 'play') trySettle();
  },
  onToggleSound() {
    const muted = toggleMuted();
    announce(muted ? 'Sound off.' : 'Sound on.');
  },
  onFirstGesture() {
    ensureAudio();
  },
});

/** Size the canvas to the window, crisp on high-density screens. */
function resize() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}
window.addEventListener('resize', resize);
resize();

/** Advance the breathing cue; returns true when the session is done. */
function stepBreath(dt) {
  const breath = state.breath;
  breath.t += dt;
  if (breath.phase === 'in' && breath.t >= INHALE_SECONDS) {
    breath.phase = 'out';
    breath.t = 0;
    announce('Breathe out, slowly.');
  } else if (breath.phase === 'out' && breath.t >= EXHALE_SECONDS) {
    breath.cycle += 1;
    if (breath.cycle >= BREATHS) {
      state.screen = 'done';
      announce('Sleep well.');
      return true;
    }
    breath.phase = 'in';
    breath.t = 0;
    announce('Breathe in, slowly.');
  }
  return false;
}

function update(dt) {
  state.time += dt;
  state.glow = state.screen === 'play' ? glowPetal(state.puzzle) : -1;
  if (state.screen === 'play' && !input.dragging) {
    // The ring sways almost imperceptibly on its own, like a music box at rest.
    state.puzzle.angle += Math.sin(state.time * 0.2) * IDLE_SWAY * dt;
  }
  if (state.settlePause > 0) {
    state.settlePause -= dt;
    if (state.settlePause <= 0) beginBreathing();
  }
  if (state.screen === 'breath') stepBreath(dt);
}

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last ?? now)) / 1000);
  frame.last = now;
  update(dt);
  drawGame(context, { width: window.innerWidth, height: window.innerHeight, time: state.time }, state, isMuted());
  requestAnimationFrame(frame);
}

if (shotName) {
  // A staged screenshot: freeze the clock, so the frame never varies.
  state.screen = stageShot(shotName, state);
  state.time = 0;
  state.glow = state.screen === 'play' ? glowPetal(state.puzzle) : -1;
  drawGame(context, { width: window.innerWidth, height: window.innerHeight, time: 0 }, state, false);
} else {
  announce('Lullock. Drag the ring to begin.');
  requestAnimationFrame(frame);
}
