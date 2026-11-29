// Drawing Lullock: a night sky, a soft moon, one ring of petals and one star.
// The scene dims as petals settle, so the same frame reads brighter at the
// start and darker at the end. All positions are fixed functions of the index,
// never random, so a staged screenshot always looks the same.
import { BREATHS, COLORS, EXHALE_SECONDS, INHALE_SECONDS, PETALS } from './config.js';
import { STAR_ANGLE, petalAngle, windDown } from './puzzle.js';

const STEP = (Math.PI * 2) / PETALS;
/** Petals leave a small gap between neighbours, so the ring reads as separate pieces. */
const PETAL_SPAN = STEP * 0.82;
/** A fixed starfield: a pure function of the index, the same on every run. */
const STARS = 70;
const TAU = Math.PI * 2;

function starPoint(i) {
  const a = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
  const b = ((Math.sin(i * 78.233) * 12543.1234) % 1 + 1) % 1;
  return { x: a, y: b, size: 0.6 + b * 1.6, phase: a * TAU };
}

function lerpColor(from, to, t) {
  const a = parseInt(from.slice(1), 16);
  const b = parseInt(to.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
  const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

/** A four-point star, drawn with two thin diamonds. */
function drawStar(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.quadraticCurveTo(x, y, x, y + radius);
  ctx.quadraticCurveTo(x, y, x - radius, y);
  ctx.quadraticCurveTo(x, y, x, y - radius);
  ctx.fill();
}

/**
 * Draw one frame. `view` is { width, height, time }; `state` is the session
 * { screen, puzzle, breath, glow } and `muted` drives the sound hint.
 */
export function drawGame(ctx, view, state, muted) {
  const { width, height, time } = view;
  const { puzzle, screen, breath, glow } = state;
  const progress = windDown(puzzle);
  const cx = width / 2;
  const cy = height / 2 - 10;
  const ring = Math.min(width, height) * 0.3;

  // The sky, darker with every settled petal.
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, lerpColor(COLORS.skyStart, COLORS.skyEnd, progress));
  sky.addColorStop(1, lerpColor('#0d1226', '#02030a', progress));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Stars, brighter as the sky darkens.
  const starAlpha = 0.25 + progress * 0.6;
  for (let i = 0; i < STARS; i += 1) {
    const point = starPoint(i);
    const twinkle = 0.6 + 0.4 * Math.sin(time * 0.5 + point.phase);
    ctx.fillStyle = `rgba(220, 220, 240, ${(starAlpha * twinkle).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(point.x * width, point.y * height, point.size, 0, TAU);
    ctx.fill();
  }

  // The moon at the ring's heart, a soft glow that never rushes.
  const moonGlow = ctx.createRadialGradient(cx, cy, ring * 0.1, cx, cy, ring * 0.75);
  moonGlow.addColorStop(0, 'rgba(233, 228, 210, 0.20)');
  moonGlow.addColorStop(1, 'rgba(233, 228, 210, 0)');
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, ring * 0.75, 0, TAU);
  ctx.fill();
  ctx.fillStyle = COLORS.moon;
  ctx.beginPath();
  ctx.arc(cx, cy, ring * 0.16, 0, TAU);
  ctx.fill();

  // The ring itself, a thin quiet circle.
  ctx.strokeStyle = 'rgba(200, 190, 230, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, ring, 0, TAU);
  ctx.stroke();

  // The petals, each a crescent wedge. Settled ones dim and carry a gold dot.
  for (let i = 0; i < PETALS; i += 1) {
    const angle = petalAngle(puzzle, i);
    const mid = angle;
    const inner = ring * 0.74;
    const outer = ring * 1.06;
    ctx.beginPath();
    ctx.arc(cx, cy, outer, mid - PETAL_SPAN / 2, mid + PETAL_SPAN / 2);
    ctx.arc(cx, cy, inner, mid + PETAL_SPAN / 2, mid - PETAL_SPAN / 2, true);
    ctx.closePath();
    ctx.fillStyle = puzzle.settled[i] ? COLORS.petalSettled : COLORS.petal[i];
    ctx.globalAlpha = puzzle.settled[i] ? 0.55 : 0.92;
    ctx.fill();
    ctx.globalAlpha = 1;
    if (puzzle.settled[i]) {
      const dotX = cx + Math.cos(mid) * ((inner + outer) / 2);
      const dotY = cy + Math.sin(mid) * ((inner + outer) / 2);
      ctx.fillStyle = COLORS.star;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 3.5, 0, TAU);
      ctx.fill();
    }
  }

  // The dimming: a veil that deepens with every settled petal.
  if (progress > 0) {
    ctx.fillStyle = `rgba(2, 3, 10, ${(progress * 0.35).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
  }

  // The star the petals are turning toward, waiting at the top.
  const starX = cx + Math.cos(STAR_ANGLE) * ring;
  const starY = cy + Math.sin(STAR_ANGLE) * ring;
  const starPulse = 1 + 0.12 * Math.sin(time * 0.8);
  ctx.fillStyle = COLORS.starGlow;
  ctx.beginPath();
  ctx.arc(starX, starY, 26 * starPulse, 0, TAU);
  ctx.fill();
  drawStar(ctx, starX, starY, 13 * starPulse, COLORS.star);

  // The petal in the glow zone shines, so the player knows it can settle.
  if (glow >= 0 && screen === 'play') {
    const angle = petalAngle(puzzle, glow);
    const glowX = cx + Math.cos(angle) * ring * 0.9;
    const glowY = cy + Math.sin(angle) * ring * 0.9;
    const halo = ctx.createRadialGradient(glowX, glowY, 4, glowX, glowY, 46);
    halo.addColorStop(0, 'rgba(232, 200, 122, 0.5)');
    halo.addColorStop(1, 'rgba(232, 200, 122, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(glowX, glowY, 46, 0, TAU);
    ctx.fill();
  }

  // Eight small dots at the bottom: one lit per settled petal. No score, just a quiet count.
  const dotsY = height - 34;
  const dotsWidth = PETALS * 22;
  for (let i = 0; i < PETALS; i += 1) {
    const x = cx - dotsWidth / 2 + i * 22 + 11;
    ctx.fillStyle = puzzle.settled[i] ? COLORS.star : 'rgba(160, 150, 200, 0.35)';
    ctx.beginPath();
    ctx.arc(x, dotsY, 4, 0, TAU);
    ctx.fill();
  }

  // The sound hint, small and out of the way.
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(muted ? 'sound off · press M' : 'sound on · press M', width - 18, 26);
  ctx.textAlign = 'center';

  if (screen === 'title') drawTitle(ctx, width, height, time);
  if (screen === 'breath') drawBreath(ctx, width, height, breath);
  if (screen === 'done') drawDone(ctx, width, height, time);
  if (screen === 'play' && glow >= 0) {
    ctx.fillStyle = COLORS.text;
    ctx.font = '16px Georgia, serif';
    ctx.fillText('let go to settle this petal', cx, height - 64);
  }
}

function drawTitle(ctx, width, height, time) {
  const cx = width / 2;
  ctx.fillStyle = COLORS.text;
  ctx.font = '44px Georgia, serif';
  ctx.fillText('Lullock', cx, height * 0.1);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '17px Georgia, serif';
  ctx.fillText('a slow puzzle to dim the day', cx, height * 0.1 + 32);
  const fade = 0.55 + 0.35 * Math.sin(time * 0.7);
  ctx.fillStyle = `rgba(207, 200, 228, ${fade.toFixed(3)})`;
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('drag the ring · rest each petal under the star · no rush', cx, height - 64);
}

function drawBreath(ctx, width, height, breath) {
  const cx = width / 2;
  const cy = height / 2 - 10;
  const radius = breathRadius(breath);
  ctx.strokeStyle = COLORS.breathRing;
  ctx.globalAlpha = 0.8;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.text;
  ctx.font = '26px Georgia, serif';
  ctx.fillText(breath.phase === 'in' ? 'breathe in' : 'breathe out', cx, cy - radius - 26);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(`breath ${Math.min(breath.cycle + 1, BREATHS)} of ${BREATHS}`, cx, cy + radius + 34);
}

function drawDone(ctx, width, height, time) {
  const cx = width / 2;
  const cy = height / 2 - 10;
  const radius = 84 + 6 * Math.sin(time * 0.4);
  ctx.strokeStyle = COLORS.breathRing;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.text;
  ctx.font = '34px Georgia, serif';
  ctx.fillText('Sleep well.', cx, height * 0.16);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('drag the ring to begin again', cx, height - 64);
}

/** The breathing circle's radius: it grows on the inhale, shrinks on the exhale. */
export function breathRadius(breath) {
  const min = 62;
  const max = 168;
  if (breath.phase === 'in') {
    const t = Math.min(1, breath.t / INHALE_SECONDS);
    return min + (max - min) * easeInOut(t);
  }
  const t = Math.min(1, breath.t / EXHALE_SECONDS);
  return max - (max - min) * easeInOut(t);
}

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}
