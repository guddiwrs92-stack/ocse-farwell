export type FarewellTrackId = 'auld-lang-syne' | 'golden-memories';

export interface FarewellTrackInfo {
  id: FarewellTrackId;
  title: string;
}

export const FAREWELL_TRACKS: FarewellTrackInfo[] = [
  { id: 'auld-lang-syne', title: 'Auld Lang Syne' },
  { id: 'golden-memories', title: 'Golden Memories' },
];

interface MelodyNote {
  beat: number;
  note: string;
  dur: number;
  vel?: number;
}

interface ChordEvent {
  beat: number;
  dur: number;
  notes: string[];
  bass: string;
}

interface TrackScore {
  bpm: number;
  totalBeats: number;
  melody: MelodyNote[];
  chords: ChordEvent[];
  arpeggio: MelodyNote[];
  sparkles: MelodyNote[];
}

const NOTE_FREQ: Record<string, number> = {
  Bb1: 58.27,
  C2: 65.41,
  D2: 73.42,
  E2: 82.41,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  Bb5: 932.33,
  C6: 1046.5,
};

/**
 * Classic public-domain farewell anthem: "Auld Lang Syne"
 * Arranged in F major at a tender 76 BPM with felt piano, warm strings & music-box shimmer.
 */
const AULD_LANG_SYNE_SCORE: TrackScore = {
  bpm: 76,
  totalBeats: 64,
  melody: [
    // Pickup bar (beats 0..3): gentle intro chord swell, pickup on beat 3
    { beat: 3, note: 'C4', dur: 1.0, vel: 0.72 },

    // Verse — "Should auld acquaintance be forgot, and never brought to mind?"
    { beat: 4, note: 'F4', dur: 1.5, vel: 0.9 },
    { beat: 5.5, note: 'F4', dur: 0.5, vel: 0.65 },
    { beat: 6, note: 'F4', dur: 1.0, vel: 0.8 },
    { beat: 7, note: 'A4', dur: 1.0, vel: 0.88 },

    { beat: 8, note: 'G4', dur: 1.5, vel: 0.86 },
    { beat: 9.5, note: 'F4', dur: 0.5, vel: 0.66 },
    { beat: 10, note: 'G4', dur: 1.0, vel: 0.78 },
    { beat: 11, note: 'A4', dur: 0.5, vel: 0.82 },
    { beat: 11.5, note: 'G4', dur: 0.5, vel: 0.68 },

    { beat: 12, note: 'F4', dur: 1.5, vel: 0.9 },
    { beat: 13.5, note: 'F4', dur: 0.5, vel: 0.66 },
    { beat: 14, note: 'A4', dur: 1.0, vel: 0.86 },
    { beat: 15, note: 'C5', dur: 1.0, vel: 0.94 },

    { beat: 16, note: 'D5', dur: 3.0, vel: 1.0 },
    { beat: 19, note: 'D5', dur: 1.0, vel: 0.82 },

    // "Should auld acquaintance be forgot, and days of auld lang syne!"
    { beat: 20, note: 'C5', dur: 1.5, vel: 0.95 },
    { beat: 21.5, note: 'A4', dur: 0.5, vel: 0.7 },
    { beat: 22, note: 'A4', dur: 1.0, vel: 0.82 },
    { beat: 23, note: 'F4', dur: 1.0, vel: 0.78 },

    { beat: 24, note: 'G4', dur: 1.5, vel: 0.86 },
    { beat: 25.5, note: 'F4', dur: 0.5, vel: 0.66 },
    { beat: 26, note: 'G4', dur: 1.0, vel: 0.8 },
    { beat: 27, note: 'A4', dur: 0.5, vel: 0.82 },
    { beat: 27.5, note: 'G4', dur: 0.5, vel: 0.68 },

    { beat: 28, note: 'F4', dur: 1.5, vel: 0.88 },
    { beat: 29.5, note: 'D4', dur: 0.5, vel: 0.68 },
    { beat: 30, note: 'D4', dur: 1.0, vel: 0.76 },
    { beat: 31, note: 'C4', dur: 1.0, vel: 0.74 },

    { beat: 32, note: 'F4', dur: 3.0, vel: 0.92 },
    { beat: 35, note: 'D5', dur: 1.0, vel: 0.86 },

    // Chorus — "For auld lang syne, my dear, for auld lang syne"
    { beat: 36, note: 'C5', dur: 1.5, vel: 1.0 },
    { beat: 37.5, note: 'A4', dur: 0.5, vel: 0.72 },
    { beat: 38, note: 'A4', dur: 1.0, vel: 0.86 },
    { beat: 39, note: 'F4', dur: 1.0, vel: 0.82 },

    { beat: 40, note: 'G4', dur: 1.5, vel: 0.88 },
    { beat: 41.5, note: 'F4', dur: 0.5, vel: 0.68 },
    { beat: 42, note: 'G4', dur: 1.0, vel: 0.82 },
    { beat: 43, note: 'D5', dur: 1.0, vel: 0.94 },

    { beat: 44, note: 'C5', dur: 1.5, vel: 1.0 },
    { beat: 45.5, note: 'A4', dur: 0.5, vel: 0.72 },
    { beat: 46, note: 'A4', dur: 1.0, vel: 0.88 },
    { beat: 47, note: 'C5', dur: 1.0, vel: 0.96 },

    { beat: 48, note: 'D5', dur: 3.0, vel: 1.0 },
    { beat: 51, note: 'D5', dur: 1.0, vel: 0.86 },

    // "We'll tak' a cup o' kindness yet, for auld lang syne!"
    { beat: 52, note: 'C5', dur: 1.5, vel: 0.96 },
    { beat: 53.5, note: 'A4', dur: 0.5, vel: 0.72 },
    { beat: 54, note: 'A4', dur: 1.0, vel: 0.84 },
    { beat: 55, note: 'F4', dur: 1.0, vel: 0.8 },

    { beat: 56, note: 'G4', dur: 1.5, vel: 0.86 },
    { beat: 57.5, note: 'F4', dur: 0.5, vel: 0.68 },
    { beat: 58, note: 'G4', dur: 1.0, vel: 0.8 },
    { beat: 59, note: 'A4', dur: 0.5, vel: 0.82 },
    { beat: 59.5, note: 'G4', dur: 0.5, vel: 0.68 },

    { beat: 60, note: 'F4', dur: 1.5, vel: 0.9 },
    { beat: 61.5, note: 'D4', dur: 0.5, vel: 0.68 },
    { beat: 62, note: 'D4', dur: 1.0, vel: 0.76 },
    { beat: 63, note: 'C4', dur: 1.0, vel: 0.72 },
  ],
  chords: [
    // Intro swell
    { beat: 0, dur: 4, notes: ['F3', 'A3', 'C4'], bass: 'F2' },

    // Verse 1
    { beat: 4, dur: 4, notes: ['F3', 'A3', 'C4'], bass: 'F2' },
    { beat: 8, dur: 2, notes: ['F3', 'Bb3', 'D4'], bass: 'G2' },
    { beat: 10, dur: 2, notes: ['E3', 'Bb3', 'C4'], bass: 'C2' },
    { beat: 12, dur: 2, notes: ['F3', 'A3', 'C4'], bass: 'F2' },
    { beat: 14, dur: 2, notes: ['F3', 'A3', 'C4'], bass: 'A2' },
    { beat: 16, dur: 4, notes: ['F3', 'Bb3', 'D4'], bass: 'Bb1' },

    { beat: 20, dur: 4, notes: ['F3', 'A3', 'C4'], bass: 'F2' },
    { beat: 24, dur: 2, notes: ['F3', 'Bb3', 'D4'], bass: 'G2' },
    { beat: 26, dur: 2, notes: ['E3', 'Bb3', 'C4'], bass: 'C2' },
    { beat: 28, dur: 2, notes: ['F3', 'A3', 'C4'], bass: 'D2' },
    { beat: 30, dur: 2, notes: ['E3', 'G3', 'C4'], bass: 'C2' },
    { beat: 32, dur: 4, notes: ['F3', 'A3', 'C4'], bass: 'F2' },

    // Chorus
    { beat: 36, dur: 4, notes: ['F3', 'A3', 'C4'], bass: 'F2' },
    { beat: 40, dur: 2, notes: ['F3', 'Bb3', 'D4'], bass: 'G2' },
    { beat: 42, dur: 2, notes: ['E3', 'Bb3', 'D4'], bass: 'C2' },
    { beat: 44, dur: 2, notes: ['F3', 'A3', 'C4'], bass: 'F2' },
    { beat: 46, dur: 2, notes: ['Eb4', 'F3', 'A3'], bass: 'A2' },
    { beat: 48, dur: 4, notes: ['F3', 'Bb3', 'D4'], bass: 'Bb1' },

    { beat: 52, dur: 4, notes: ['F3', 'A3', 'C4'], bass: 'F2' },
    { beat: 56, dur: 2, notes: ['F3', 'Bb3', 'D4'], bass: 'G2' },
    { beat: 58, dur: 2, notes: ['E3', 'Bb3', 'C4'], bass: 'C2' },
    { beat: 60, dur: 2, notes: ['F3', 'A3', 'C4'], bass: 'D2' },
    { beat: 62, dur: 2, notes: ['E3', 'G3', 'C4'], bass: 'C2' },
  ],
  arpeggio: [
    // Soft rolling piano accompaniment
    { beat: 0.5, note: 'C4', dur: 1.5, vel: 0.28 },
    { beat: 1.5, note: 'A4', dur: 1.5, vel: 0.3 },

    { beat: 4.5, note: 'C4', dur: 1.4, vel: 0.26 },
    { beat: 6.5, note: 'A3', dur: 1.4, vel: 0.24 },
    { beat: 8.5, note: 'D4', dur: 1.2, vel: 0.24 },
    { beat: 10.5, note: 'C4', dur: 1.2, vel: 0.24 },
    { beat: 12.5, note: 'C4', dur: 1.2, vel: 0.25 },
    { beat: 14.5, note: 'F4', dur: 1.2, vel: 0.25 },
    { beat: 16.5, note: 'F4', dur: 1.4, vel: 0.28 },
    { beat: 17.5, note: 'Bb4', dur: 1.4, vel: 0.28 },

    { beat: 20.5, note: 'C4', dur: 1.4, vel: 0.26 },
    { beat: 22.5, note: 'A3', dur: 1.4, vel: 0.24 },
    { beat: 24.5, note: 'D4', dur: 1.2, vel: 0.24 },
    { beat: 26.5, note: 'C4', dur: 1.2, vel: 0.24 },
    { beat: 28.5, note: 'A3', dur: 1.2, vel: 0.25 },
    { beat: 30.5, note: 'G3', dur: 1.2, vel: 0.24 },
    { beat: 32.5, note: 'A4', dur: 1.5, vel: 0.28 },
    { beat: 33.5, note: 'C5', dur: 1.5, vel: 0.3 },

    { beat: 36.5, note: 'C4', dur: 1.4, vel: 0.28 },
    { beat: 38.5, note: 'A3', dur: 1.4, vel: 0.26 },
    { beat: 40.5, note: 'D4', dur: 1.2, vel: 0.26 },
    { beat: 42.5, note: 'E4', dur: 1.2, vel: 0.26 },
    { beat: 44.5, note: 'C4', dur: 1.2, vel: 0.28 },
    { beat: 46.5, note: 'F4', dur: 1.2, vel: 0.28 },
    { beat: 48.5, note: 'F4', dur: 1.4, vel: 0.3 },
    { beat: 49.5, note: 'Bb4', dur: 1.4, vel: 0.3 },

    { beat: 52.5, note: 'C4', dur: 1.4, vel: 0.28 },
    { beat: 54.5, note: 'A3', dur: 1.4, vel: 0.25 },
    { beat: 56.5, note: 'D4', dur: 1.2, vel: 0.25 },
    { beat: 58.5, note: 'C4', dur: 1.2, vel: 0.24 },
    { beat: 60.5, note: 'A3', dur: 1.2, vel: 0.25 },
    { beat: 62.5, note: 'G3', dur: 1.2, vel: 0.24 },
  ],
  sparkles: [
    { beat: 0, note: 'F5', dur: 2.5, vel: 0.2 },
    { beat: 16, note: 'F5', dur: 2.5, vel: 0.22 },
    { beat: 32, note: 'C6', dur: 2.5, vel: 0.22 },
    { beat: 36, note: 'F5', dur: 2.5, vel: 0.2 },
    { beat: 48, note: 'Bb5', dur: 2.5, vel: 0.24 },
  ],
};

/**
 * Original cinematic nostalgic farewell ballad: "Golden Memories"
 * Key of F major at 72 BPM — warm sweeping piano & strings inspired by graduation films.
 */
const GOLDEN_MEMORIES_SCORE: TrackScore = {
  bpm: 72,
  totalBeats: 32,
  melody: [
    // Phrase 1 (F -> C/E -> Dm7 -> Bbmaj7)
    { beat: 0, note: 'A4', dur: 1.5, vel: 0.86 },
    { beat: 1.5, note: 'C5', dur: 0.5, vel: 0.78 },
    { beat: 2, note: 'F5', dur: 2.0, vel: 0.94 },

    { beat: 4, note: 'E5', dur: 1.5, vel: 0.9 },
    { beat: 5.5, note: 'C5', dur: 0.5, vel: 0.72 },
    { beat: 6, note: 'G4', dur: 2.0, vel: 0.8 },

    { beat: 8, note: 'A4', dur: 1.0, vel: 0.82 },
    { beat: 9, note: 'Bb4', dur: 1.0, vel: 0.86 },
    { beat: 10, note: 'C5', dur: 1.0, vel: 0.9 },
    { beat: 11, note: 'D5', dur: 1.0, vel: 0.92 },

    { beat: 12, note: 'D5', dur: 1.5, vel: 0.92 },
    { beat: 13.5, note: 'C5', dur: 0.5, vel: 0.78 },
    { beat: 14, note: 'A4', dur: 2.0, vel: 0.84 },

    // Phrase 2 (Gm7 -> F/A -> Bbmaj7 -> Csus4/C)
    { beat: 16, note: 'Bb4', dur: 1.5, vel: 0.88 },
    { beat: 17.5, note: 'A4', dur: 0.5, vel: 0.74 },
    { beat: 18, note: 'G4', dur: 1.0, vel: 0.8 },
    { beat: 19, note: 'F4', dur: 1.0, vel: 0.78 },

    { beat: 20, note: 'C5', dur: 1.5, vel: 0.92 },
    { beat: 21.5, note: 'A4', dur: 0.5, vel: 0.76 },
    { beat: 22, note: 'F4', dur: 2.0, vel: 0.84 },

    { beat: 24, note: 'D5', dur: 1.0, vel: 0.94 },
    { beat: 25, note: 'F5', dur: 1.5, vel: 1.0 },
    { beat: 26.5, note: 'E5', dur: 0.5, vel: 0.82 },
    { beat: 27, note: 'D5', dur: 1.0, vel: 0.86 },

    { beat: 28, note: 'C5', dur: 2.5, vel: 0.9 },
    { beat: 30.5, note: 'Bb4', dur: 0.75, vel: 0.74 },
    { beat: 31.25, note: 'A4', dur: 0.75, vel: 0.72 },
  ],
  chords: [
    { beat: 0, dur: 4, notes: ['F3', 'A3', 'C4'], bass: 'F2' },
    { beat: 4, dur: 4, notes: ['E3', 'G3', 'C4'], bass: 'E2' },
    { beat: 8, dur: 4, notes: ['F3', 'A3', 'C4'], bass: 'D2' },
    { beat: 12, dur: 4, notes: ['F3', 'A3', 'D4'], bass: 'Bb1' },
    { beat: 16, dur: 4, notes: ['F3', 'Bb3', 'D4'], bass: 'G2' },
    { beat: 20, dur: 4, notes: ['F3', 'A3', 'C4'], bass: 'A2' },
    { beat: 24, dur: 4, notes: ['F3', 'A3', 'D4'], bass: 'Bb1' },
    { beat: 28, dur: 4, notes: ['E3', 'G3', 'C4'], bass: 'C2' },
  ],
  arpeggio: [
    { beat: 0.5, note: 'C4', dur: 1.5, vel: 0.3 },
    { beat: 1.5, note: 'A3', dur: 1.5, vel: 0.25 },
    { beat: 2.5, note: 'C4', dur: 1.5, vel: 0.28 },
    { beat: 4.5, note: 'C4', dur: 1.5, vel: 0.28 },
    { beat: 5.5, note: 'G3', dur: 1.5, vel: 0.25 },
    { beat: 6.5, note: 'C4', dur: 1.5, vel: 0.26 },
    { beat: 8.5, note: 'A3', dur: 1.5, vel: 0.28 },
    { beat: 9.5, note: 'F3', dur: 1.5, vel: 0.24 },
    { beat: 10.5, note: 'C4', dur: 1.5, vel: 0.26 },
    { beat: 12.5, note: 'F3', dur: 1.5, vel: 0.28 },
    { beat: 13.5, note: 'A3', dur: 1.5, vel: 0.26 },
    { beat: 14.5, note: 'D4', dur: 1.5, vel: 0.28 },
    { beat: 16.5, note: 'Bb3', dur: 1.5, vel: 0.28 },
    { beat: 17.5, note: 'D4', dur: 1.5, vel: 0.26 },
    { beat: 18.5, note: 'F4', dur: 1.5, vel: 0.26 },
    { beat: 20.5, note: 'C4', dur: 1.5, vel: 0.28 },
    { beat: 21.5, note: 'A3', dur: 1.5, vel: 0.25 },
    { beat: 22.5, note: 'F4', dur: 1.5, vel: 0.26 },
    { beat: 24.5, note: 'Bb3', dur: 1.5, vel: 0.3 },
    { beat: 25.5, note: 'F4', dur: 1.5, vel: 0.28 },
    { beat: 26.5, note: 'A4', dur: 1.5, vel: 0.26 },
    { beat: 28.5, note: 'G3', dur: 1.5, vel: 0.26 },
    { beat: 29.5, note: 'C4', dur: 1.5, vel: 0.26 },
    { beat: 30.5, note: 'E4', dur: 1.5, vel: 0.24 },
  ],
  sparkles: [
    { beat: 0, note: 'F5', dur: 2.5, vel: 0.2 },
    { beat: 8, note: 'A5', dur: 2.5, vel: 0.18 },
    { beat: 16, note: 'Bb5', dur: 2.5, vel: 0.18 },
    { beat: 24, note: 'C6', dur: 3.0, vel: 0.22 },
  ],
};

const SCORES: Record<FarewellTrackId, TrackScore> = {
  'auld-lang-syne': AULD_LANG_SYNE_SCORE,
  'golden-memories': GOLDEN_MEMORIES_SCORE,
};

let audioCtx: AudioContext | null = null;
let sfxMuted = true;
let musicPlaying = false;
let currentTrackId: FarewellTrackId = 'auld-lang-syne';
let musicTimer: number | null = null;
let musicMasterGain: GainNode | null = null;
let musicDryGain: GainNode | null = null;
let musicWetGain: GainNode | null = null;
let reverbNode: ConvolverNode | null = null;
let loopStartTime = 0;
let scheduledUntilBeat = 0;
let visibilityBound = false;
let pausedByVisibility = false;

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Generates a warm 2.4s concert-hall stereo impulse response for lush reverb.
 */
function ensureReverb(ctx: AudioContext): ConvolverNode {
  if (reverbNode) return reverbNode;
  const duration = 2.4;
  const length = Math.floor(ctx.sampleRate * duration);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const decay = Math.pow(1 - t, 2.7);
      // Gentle one-pole low-pass so reverb tail sounds warm, never harsh
      const white = Math.random() * 2 - 1;
      last = last * 0.72 + white * 0.28;
      data[i] = last * decay * 0.65;
    }
  }

  reverbNode = ctx.createConvolver();
  reverbNode.buffer = impulse;
  return reverbNode;
}

function playFeltPianoNote(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  startTime: number,
  durationSec: number,
  velocity: number
): void {
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(3400, freq * 5.2), startTime);
  filter.frequency.exponentialRampToValueAtTime(Math.max(520, freq * 1.9), startTime + Math.max(0.25, durationSec));
  filter.Q.value = 0.7;

  const env = ctx.createGain();
  const peak = Math.max(0.01, Math.min(0.42, velocity * 0.34));
  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.linearRampToValueAtTime(peak, startTime + 0.028);
  env.gain.exponentialRampToValueAtTime(peak * 0.56, startTime + Math.min(0.28, durationSec * 0.35));
  env.gain.exponentialRampToValueAtTime(0.0006, startTime + durationSec + 0.65);

  const osc1 = ctx.createOscillator();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, startTime);

  const osc2 = ctx.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2, startTime);
  const harmGain = ctx.createGain();
  harmGain.gain.setValueAtTime(0.2, startTime);
  harmGain.gain.exponentialRampToValueAtTime(0.02, startTime + durationSec * 0.55);

  osc1.connect(filter);
  osc2.connect(harmGain);
  harmGain.connect(filter);
  filter.connect(env);
  env.connect(dest);

  const stopAt = startTime + durationSec + 0.72;
  osc1.start(startTime);
  osc2.start(startTime);
  osc1.stop(stopAt);
  osc2.stop(stopAt);
}

function playStringPadChord(
  ctx: AudioContext,
  dest: AudioNode,
  notes: string[],
  startTime: number,
  durationSec: number
): void {
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(640, startTime);
  filter.Q.value = 0.5;

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.linearRampToValueAtTime(0.085, startTime + 0.65);
  env.gain.setValueAtTime(0.085, startTime + Math.max(0.7, durationSec - 0.55));
  env.gain.exponentialRampToValueAtTime(0.0005, startTime + durationSec + 0.55);

  filter.connect(env);
  env.connect(dest);

  const stopAt = startTime + durationSec + 0.62;
  notes.forEach((n) => {
    const freq = NOTE_FREQ[n];
    if (!freq) return;
    [-4.5, 4.5].forEach((detune) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, startTime);
      osc.detune.setValueAtTime(detune, startTime);
      const g = ctx.createGain();
      g.gain.value = 1 / (notes.length * 2.1);
      osc.connect(g);
      g.connect(filter);
      osc.start(startTime);
      osc.stop(stopAt);
    });
  });
}

function playWarmBassNote(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  startTime: number,
  durationSec: number
): void {
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.linearRampToValueAtTime(0.18, startTime + 0.08);
  env.gain.exponentialRampToValueAtTime(0.0006, startTime + durationSec + 0.45);

  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, startTime);

  const oscWarm = ctx.createOscillator();
  oscWarm.type = 'triangle';
  oscWarm.frequency.setValueAtTime(freq * 2, startTime);
  const gWarm = ctx.createGain();
  gWarm.gain.value = 0.14;

  osc.connect(env);
  oscWarm.connect(gWarm);
  gWarm.connect(env);
  env.connect(dest);

  const stopAt = startTime + durationSec + 0.5;
  osc.start(startTime);
  oscWarm.start(startTime);
  osc.stop(stopAt);
  oscWarm.stop(stopAt);
}

function playBellSparkle(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  startTime: number,
  durationSec: number,
  velocity: number
): void {
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.linearRampToValueAtTime(velocity * 0.16, startTime + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0005, startTime + durationSec + 0.9);

  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, startTime);

  osc.connect(env);
  env.connect(dest);

  const stopAt = startTime + durationSec + 0.95;
  osc.start(startTime);
  osc.stop(stopAt);
}

function stopSchedulerNodes(fadeSeconds = 0.45): void {
  if (musicTimer !== null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
  const gain = musicMasterGain;
  if (gain && audioCtx) {
    const now = audioCtx.currentTime;
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + fadeSeconds);
    } catch {
      // Ignore scheduling races on context teardown
    }
    window.setTimeout(() => {
      try {
        gain.disconnect();
      } catch {
        // Already disconnected
      }
    }, fadeSeconds * 1000 + 80);
  }
  musicMasterGain = null;
  musicDryGain = null;
  musicWetGain = null;
}

function scheduleWindow(): void {
  if (!musicPlaying || !audioCtx || !musicDryGain || !musicWetGain) return;
  const score = SCORES[currentTrackId];
  const secPerBeat = 60 / score.bpm;
  const lookaheadSec = 0.4;
  const now = audioCtx.currentTime;
  const currentBeat = (now - loopStartTime) / secPerBeat;
  const windowEndBeat = currentBeat + lookaheadSec / secPerBeat;

  const scheduleEvents = (fromBeat: number, toBeat: number, offsetLoops: number) => {
    const loopOffsetSec = offsetLoops * score.totalBeats * secPerBeat;

    score.melody.forEach((m) => {
      if (m.beat >= fromBeat && m.beat < toBeat) {
        const freq = NOTE_FREQ[m.note];
        if (!freq) return;
        const start = loopStartTime + loopOffsetSec + m.beat * secPerBeat;
        playFeltPianoNote(audioCtx!, musicDryGain!, freq, start, m.dur * secPerBeat, m.vel ?? 0.85);
      }
    });

    score.arpeggio.forEach((a) => {
      if (a.beat >= fromBeat && a.beat < toBeat) {
        const freq = NOTE_FREQ[a.note];
        if (!freq) return;
        const start = loopStartTime + loopOffsetSec + a.beat * secPerBeat;
        playFeltPianoNote(audioCtx!, musicDryGain!, freq, start, a.dur * secPerBeat, a.vel ?? 0.25);
      }
    });

    score.chords.forEach((c) => {
      if (c.beat >= fromBeat && c.beat < toBeat) {
        const start = loopStartTime + loopOffsetSec + c.beat * secPerBeat;
        playStringPadChord(audioCtx!, musicWetGain!, c.notes, start, c.dur * secPerBeat);
        const bassFreq = NOTE_FREQ[c.bass];
        if (bassFreq) {
          playWarmBassNote(audioCtx!, musicDryGain!, bassFreq, start, c.dur * secPerBeat);
        }
      }
    });

    score.sparkles.forEach((s) => {
      if (s.beat >= fromBeat && s.beat < toBeat) {
        const freq = NOTE_FREQ[s.note];
        if (!freq) return;
        const start = loopStartTime + loopOffsetSec + s.beat * secPerBeat;
        playBellSparkle(audioCtx!, musicWetGain!, freq, start, s.dur * secPerBeat, s.vel ?? 0.2);
      }
    });
  };

  while (scheduledUntilBeat < windowEndBeat) {
    const startLoop = Math.floor(scheduledUntilBeat / score.totalBeats);
    const localFrom = scheduledUntilBeat - startLoop * score.totalBeats;
    const stepEnd = Math.min(windowEndBeat, (startLoop + 1) * score.totalBeats);
    const localTo = stepEnd - startLoop * score.totalBeats;
    scheduleEvents(localFrom, localTo, startLoop);
    scheduledUntilBeat = stepEnd;
  }
}

function startPlayback(): boolean {
  const ctx = ensureAudioContext();
  if (!ctx) return false;

  stopSchedulerNodes(0.18);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(0.55, ctx.currentTime + 0.9);
  master.connect(ctx.destination);

  const reverb = ensureReverb(ctx);
  const dry = ctx.createGain();
  dry.gain.value = 0.78;
  const wet = ctx.createGain();
  wet.gain.value = 0.56;

  // Send both dry piano & lush pads gently into hall reverb
  const dryToReverb = ctx.createGain();
  dryToReverb.gain.value = 0.38;

  dry.connect(master);
  dry.connect(dryToReverb);
  dryToReverb.connect(reverb);
  wet.connect(reverb);
  reverb.connect(master);

  musicMasterGain = master;
  musicDryGain = dry;
  musicWetGain = wet;

  loopStartTime = ctx.currentTime + 0.08;
  scheduledUntilBeat = 0;

  scheduleWindow();
  musicTimer = window.setInterval(scheduleWindow, 120);

  if (!visibilityBound && typeof document !== 'undefined') {
    visibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && musicPlaying) {
        pausedByVisibility = true;
        stopSchedulerNodes(0.25);
      } else if (!document.hidden && pausedByVisibility && musicPlaying) {
        pausedByVisibility = false;
        startPlayback();
      }
    });
  }

  return true;
}

export function setSfxMuted(muted: boolean): void {
  sfxMuted = muted;
  if (!muted) ensureAudioContext();
}

export function isSfxMuted(): boolean {
  return sfxMuted;
}

export function getCurrentTrack(): FarewellTrackInfo {
  return FAREWELL_TRACKS.find((t) => t.id === currentTrackId) ?? FAREWELL_TRACKS[0];
}

export function cycleFarewellTrack(): FarewellTrackInfo {
  const idx = FAREWELL_TRACKS.findIndex((t) => t.id === currentTrackId);
  const next = FAREWELL_TRACKS[(idx + 1) % FAREWELL_TRACKS.length];
  currentTrackId = next.id;
  if (musicPlaying) {
    startPlayback();
  }
  return next;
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
 * Plays/pauses rich Web Audio farewell instrumental music (off by default).
 * Features "Auld Lang Syne" and "Golden Memories" with felt piano, warm strings & hall reverb.
 */
export function toggleAmbientMusic(enable: boolean): boolean {
  musicPlaying = enable;
  pausedByVisibility = false;
  if (!enable) {
    stopSchedulerNodes(0.5);
    return false;
  }
  return startPlayback();
}
