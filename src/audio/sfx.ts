import { useAppStore } from '../state/store';

/**
 * Tiny synthesized SFX — CLAUDE.md §3.5 "Sound": off by default, WebAudio-only (no asset files),
 * gated on the shared `soundOn` toggle so call sites don't need to check it themselves. One
 * shared `AudioContext`, created lazily on first actual use (so it's created inside a real user
 * gesture — a click or keypress — rather than at module load, which browsers block anyway).
 */
let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (!useAppStore.getState().soundOn) return null;
  if (!ctx) {
    try {
      ctx = new AudioContext();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function pluck(gain: GainNode, audioCtx: AudioContext, duration: number, peak: number) {
  const now = audioCtx.currentTime;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(peak, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
}

function tone(freqStart: number, freqEnd: number, duration: number, type: OscillatorType, peak: number) {
  const audioCtx = getCtx();
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 1), audioCtx.currentTime + duration);
  pluck(gain, audioCtx, duration, peak);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration + 0.05);
}

function noiseBurst(duration: number, peak: number, filterFreq: number) {
  const audioCtx = getCtx();
  if (!audioCtx) return;
  const length = Math.max(1, Math.floor(audioCtx.sampleRate * duration));
  const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const src = audioCtx.createBufferSource();
  src.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = audioCtx.createGain();
  pluck(gain, audioCtx, duration, peak);
  src.connect(filter).connect(gain).connect(audioCtx.destination);
  src.start();
}

export function playBootChime(): void {
  tone(440, 440, 0.08, 'square', 0.1);
  setTimeout(() => tone(660, 660, 0.1, 'square', 0.1), 90);
  setTimeout(() => tone(880, 880, 0.16, 'square', 0.1), 190);
}

export function playHddClick(): void {
  noiseBurst(0.025, 0.09, 4500);
}

export function playKeyClick(): void {
  noiseBurst(0.012, 0.04, 3000);
}

export function playScrewPing(): void {
  tone(1900, 2700, 0.1, 'sine', 0.07);
}

export function playPanelCreak(): void {
  tone(260, 90, 0.35, 'sawtooth', 0.045);
}

export function playDesktopChime(): void {
  tone(523, 523, 0.1, 'sine', 0.09);
  setTimeout(() => tone(784, 784, 0.22, 'sine', 0.09), 100);
}

export function playCrtThunk(): void {
  noiseBurst(0.14, 0.18, 350);
}

export function playCrtWhine(): void {
  tone(8000, 6000, 0.5, 'sine', 0.025);
}

// Fan whirr is a sustained loop (while the case is open), not a one-shot — start/stop instead.
let fan: { src: AudioBufferSourceNode; gain: GainNode } | null = null;

export function startFanWhirr(): void {
  const audioCtx = getCtx();
  if (!audioCtx || fan) return;
  const length = audioCtx.sampleRate * 2;
  const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const src = audioCtx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 280;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0, audioCtx.currentTime);
  gain.gain.linearRampToValueAtTime(0.035, audioCtx.currentTime + 0.6);
  src.connect(filter).connect(gain).connect(audioCtx.destination);
  src.start();
  fan = { src, gain };
}

export function stopFanWhirr(): void {
  if (!fan) return;
  const { src, gain } = fan;
  const audioCtx = gain.context as AudioContext;
  const now = audioCtx.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(gain.gain.value, now);
  gain.gain.linearRampToValueAtTime(0, now + 0.3);
  fan = null;
  setTimeout(() => {
    try {
      src.stop();
    } catch {
      // already stopped
    }
  }, 350);
}
