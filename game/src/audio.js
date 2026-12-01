// Tiny garden sounds, synthesized with WebAudio — no files, no network. Each
// action gets its own little voice: a soft plip for planting, a falling
// shimmer for water, a rising chime for harvest, a low bell for nightfall.

let audioCtx = null;
let muted = false;

function ensureCtx() {
  if (muted) return null;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

function tone(freq, duration, type, volume, delay = 0) {
  const ctx = ensureCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration);
  } catch {
    // Sound is garnish: a failure here must never break the game.
  }
}

export function playPlant() {
  tone(520, 0.12, 'sine', 0.06);
  tone(780, 0.1, 'sine', 0.04, 0.06);
}

export function playWater() {
  tone(900, 0.25, 'sine', 0.04);
  tone(620, 0.3, 'sine', 0.04, 0.08);
}

export function playHarvest() {
  tone(660, 0.1, 'triangle', 0.06);
  tone(880, 0.1, 'triangle', 0.06, 0.08);
  tone(1320, 0.16, 'triangle', 0.05, 0.16);
}

export function playNight() {
  tone(330, 0.4, 'sine', 0.05);
  tone(247, 0.5, 'sine', 0.04, 0.12);
}

export function playError() {
  tone(180, 0.15, 'square', 0.03);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
