/**
 * Tiny original WebAudio synth for the micro-demos — CLAUDE.md §3.5 "Sound": "preferably
 * synthesized with WebAudio". Two sounds: a short looping chiptune arpeggio for the JPod demo
 * (`SoundDemo.tsx`) and a one-shot fan "whoosh" for the Bell 407 demo (`CoolerDemo.tsx`). Both
 * share one lazily-created `AudioContext` so repeated open/close of the panel doesn't leak
 * contexts (browsers cap how many can exist at once).
 */

let sharedCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedCtx) sharedCtx = new Ctor();
  if (sharedCtx.state === 'suspended') void sharedCtx.resume();
  return sharedCtx;
}

export interface Stoppable {
  stop: () => void;
}

/** An 8-step original pentatonic arpeggio loop, square-wave, ~132 bpm — JPod's "now playing" track. */
const ARPEGGIO_HZ = [261.63, 311.13, 392.0, 440.0, 523.25, 440.0, 392.0, 311.13];
const STEP_SECONDS = 0.17;

export function startChiptuneLoop(): Stoppable {
  const ctx = getCtx();
  if (!ctx) return { stop: () => {} };

  const master = ctx.createGain();
  master.gain.value = 0.05; // deliberately quiet — a background earcon, not a chiptune blast
  master.connect(ctx.destination);

  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const liveOscillators = new Set<OscillatorNode>();

  const playStep = (stepIndex: number) => {
    if (stopped || !ctx) return;
    const freq = ARPEGGIO_HZ[stepIndex % ARPEGGIO_HZ.length];
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + STEP_SECONDS * 0.9);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + STEP_SECONDS);
    liveOscillators.add(osc);
    osc.onended = () => liveOscillators.delete(osc);
    timer = setTimeout(() => playStep(stepIndex + 1), STEP_SECONDS * 1000);
  };
  playStep(0);

  return {
    stop: () => {
      stopped = true;
      if (timer) clearTimeout(timer);
      liveOscillators.forEach((osc) => {
        try {
          osc.stop();
        } catch {
          // already stopped naturally
        }
      });
      master.disconnect();
    },
  };
}

/** A short filtered-noise "whoosh" — the fan spinning up for the Bell 407 demo. One-shot, no
 * loop/stop handle needed beyond letting the envelope finish. */
export function playFanWhoosh(): void {
  const ctx = getCtx();
  if (!ctx) return;

  const duration = 0.9;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.8;
  const now = ctx.currentTime;
  filter.frequency.setValueAtTime(260, now);
  filter.frequency.linearRampToValueAtTime(1800, now + duration * 0.55);
  filter.frequency.linearRampToValueAtTime(700, now + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.18, now + duration * 0.35);
  gain.gain.linearRampToValueAtTime(0, now + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + duration);
}
