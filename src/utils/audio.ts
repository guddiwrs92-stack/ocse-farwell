let audioCtx: AudioContext | null = null;
let sfxMuted = true;
let musicPlaying = false;
let musicTimer: number | null = null;
let musicMasterGain: GainNode | null = null;

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setSfxMuted(muted: boolean): void {
  sfxMuted = muted;
  if (!muted) ensureAudioContext();
}

export function isSfxMuted(): boolean {
  return sfxMuted;
}

/**
 * Short cinematic whoosh + golden chime when the gift box opens.
 */
export function playWhooshAndChime(): void {
  if (sfxMuted) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // 1. Filtered noise whoosh
  const bufferSize = Math.floor(ctx.sampleRate * 0.75);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(220, now);
  filter.frequency.exponentialRampToValueAtTime(1600, now + 0.45);
  filter.Q.value = 1.6;

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.001, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.18, now + 0.2);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);

  // 2. Celebratory chord shimmer
  const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
  const chimeMaster = ctx.createGain();
  chimeMaster.gain.setValueAtTime(0.001, now + 0.15);
  chimeMaster.gain.exponentialRampToValueAtTime(0.18, now + 0.25);
  chimeMaster.gain.exponentialRampToValueAtTime(0.0008, now + 2.4);
  chimeMaster.connect(ctx.destination);

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
    const start = now + 0.16 + idx * 0.085;
    osc.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0.001, start);
    g.gain.exponentialRampToValueAtTime(0.22 / (1 + idx * 0.18), start + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0008, start + 1.6);
    osc.connect(g);
    g.connect(chimeMaster);
    osc.start(start);
    osc.stop(start + 1.65);
  });
}

export function playSoftChime(): void {
  if (sfxMuted) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const freqs = [587.33, 880, 1174.66];
  freqs.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    const t = now + i * 0.06;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.9);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.95);
  });
}

/**
 * Optional soft instrumental background music (off by default).
 * Uses gentle warm ambient pad + pentatonic chime notes via Web Audio API.
 */
export function toggleAmbientMusic(enable: boolean): boolean {
  musicPlaying = enable;
  if (!enable) {
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
    if (musicMasterGain && audioCtx) {
      musicMasterGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.5);
    }
    return false;
  }

  const ctx = ensureAudioContext();
  if (!ctx) return false;

  musicMasterGain = ctx.createGain();
  musicMasterGain.gain.setValueAtTime(0.001, ctx.currentTime);
  musicMasterGain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 1.2);
  musicMasterGain.connect(ctx.destination);

  const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
  let step = 0;

  const playStep = () => {
    if (!musicPlaying || !audioCtx || !musicMasterGain) return;
    const now = audioCtx.currentTime;
    const freq = scale[(step * 2 + (step % 3)) % scale.length];
    step += 1;

    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.24, now + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 2.6);
    osc.connect(g);
    g.connect(musicMasterGain);
    osc.start(now);
    osc.stop(now + 2.7);
  };

  playStep();
  musicTimer = window.setInterval(playStep, 1600);
  return true;
}
