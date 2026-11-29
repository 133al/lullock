// The sound of Lullock: a low hum that fades as the session winds down, and one
// soft chime each time a petal settles. Everything is made with the Web Audio
// API at run time, so the game ships no sound files and needs no network.
// Audio only starts after the player's first gesture, as browsers require.
let context = null;
let humGain = null;
let muted = false;

/** Create the hum (two low sines through a lowpass) and resume it if paused. */
export function ensureAudio() {
  try {
    if (!context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      context = new AudioContextClass();
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      humGain = context.createGain();
      humGain.gain.value = 0;
      filter.connect(humGain);
      humGain.connect(context.destination);
      for (const frequency of [110, 164.81]) {
        const voice = context.createOscillator();
        voice.type = 'sine';
        voice.frequency.value = frequency;
        voice.connect(filter);
        voice.start();
      }
      humGain.gain.setTargetAtTime(muted ? 0 : 0.045, context.currentTime, 1.5);
    }
    if (context.state === 'suspended') void context.resume();
  } catch {
    // No audio on this machine: the game plays on silently.
    context = null;
  }
}

/** Let the hum quiet as the scene dims. `progress` is 0 at the start, 1 at the end. */
export function quietHum(progress) {
  if (!context || !humGain) return;
  try {
    const level = muted ? 0 : 0.045 * (1 - progress * 0.85);
    humGain.gain.setTargetAtTime(level, context.currentTime, 0.8);
  } catch {
    // The hum is gone; nothing to quiet.
  }
}

/** One soft chime, a fifth above the hum, fading out over two seconds. */
export function chime() {
  if (!context || muted) return;
  try {
    const voice = context.createOscillator();
    const gain = context.createGain();
    voice.type = 'sine';
    voice.frequency.value = 523.25;
    const now = context.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2);
    voice.connect(gain);
    gain.connect(context.destination);
    voice.start(now);
    voice.stop(now + 2.1);
  } catch {
    // A missed chime is fine; the petal still settles.
  }
}

export function toggleMuted() {
  muted = !muted;
  if (context && humGain) {
    try {
      humGain.gain.setTargetAtTime(muted ? 0 : 0.045, context.currentTime, 0.3);
    } catch {
      // The hum is gone; the toggle still counts.
    }
  }
  return muted;
}

export function isMuted() {
  return muted;
}
