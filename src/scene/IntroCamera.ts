import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import gsap from 'gsap';
import { MathUtils, type Group } from 'three';
import { useAppStore } from '../state/store';
import {
  PC_ENTRANCE_START_ROTATION_Y,
  PC_ENTRANCE_START_Y_OFFSET,
  PC_IDLE_YAW,
  PC_REST_POSITION,
} from './sceneConstants';
import { prefersReducedMotion } from './reducedMotion';
import { isDebugMode } from './debugFlag';

const ENTRANCE_DURATION = 2.8;
/** Safety net: whatever else goes wrong, the overlay must never stay hidden forever. */
const FALLBACK_TIMEOUT_MS = (ENTRANCE_DURATION + 3) * 1000;
const SESSION_KEY = 'retropc:introPlayed';

const BOB_AMPLITUDE = 0.01;
const BOB_PERIOD = 4;
const SWAY_AMPLITUDE = MathUtils.degToRad(3);
const SWAY_PERIOD = 9;
const TILT_MAX = MathUtils.degToRad(4);
const TILT_EASE = 0.06;
/** Turn toward whichever edge-fade choice panel is hovered/focused — CLAUDE.md §3 "Edge-fade
 * choice panels": "the PC turns ~6° toward the hovered side" — overrides the cursor-tilt above
 * while a side is hovered, same easing. */
const CHOICE_HOVER_TILT = MathUtils.degToRad(6);

function hasPlayedIntro(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

function markIntroPlayed(): void {
  try {
    sessionStorage.setItem(SESSION_KEY, 'true');
  } catch {
    // sessionStorage unavailable (private mode, disabled storage, etc.) — the entrance will just replay next load.
  }
}

function forceIntroReplay(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).has('intro');
}

/** Same check the effect below uses to decide whether to play — read once more as a lazy
 * `useState` initializer so the "don't play" branch never has to call a setState setter
 * synchronously inside the effect body (react-hooks/set-state-in-effect). */
function shouldPlayEntrance(): boolean {
  return !prefersReducedMotion() && !isDebugMode() && (forceIntroReplay() || !hasPlayedIntro());
}

export interface PcEntrance {
  pcGroupRef: React.RefObject<Group | null>;
  /** 0 → off, flickers then holds at 1 — drives the key spotlight. */
  keyIntensity: number;
  /** 0 → invisible, fades up to 1 as the PC settles — drives both rim lights. */
  rimIntensity: number;
  /** usePcIdle reads this so it stays out of the way while the entrance is running. */
  playingRef: React.RefObject<boolean>;
}

/**
 * Plays the first-load "float down & settle" entrance once per session —
 * CLAUDE.md §3 "Entrance": the spotlight flickers on, then the PC group
 * itself (not the camera, which stays fixed — see sceneConstants.ts)
 * descends from above the frame with a slow quarter-turn, a tiny overshoot,
 * then settles. Skippable by click/key/scroll, off entirely under
 * `prefers-reduced-motion` or `?debug` (appears already settled),
 * replayable via `?intro`.
 *
 * Returns plain numbers (not refs) for the light/shadow intensities because
 * those have to flow back out as props to sibling components (Lighting,
 * Void) — unlike `pcGroupRef`, which this hook mutates directly every
 * frame and so never needs to trigger a re-render.
 */
export function usePcEntrance(): PcEntrance {
  const pcGroupRef = useRef<Group>(null);
  const completeIntro = useAppStore((s) => s.completeIntro);
  const playingRef = useRef(false);
  // Lazily initialized to their final values when the entrance won't play at all, so that
  // branch never needs to call a setState setter synchronously inside the effect below.
  const [keyIntensity, setKeyIntensity] = useState(() => (shouldPlayEntrance() ? 0 : 1));
  const [rimIntensity, setRimIntensity] = useState(() => (shouldPlayEntrance() ? 0 : 1));

  useEffect(() => {
    // No "already started" guard: the cleanup below fully tears down both
    // tweens and every listener, so StrictMode's dev-only double-invoke
    // (mount -> cleanup -> mount) just discards one throwaway run rather
    // than needing to be blocked.
    const group = pcGroupRef.current;
    if (!group) return;

    if (!shouldPlayEntrance()) {
      group.position.set(...PC_REST_POSITION);
      group.rotation.set(0, PC_IDLE_YAW, 0);
      completeIntro();
      return;
    }

    playingRef.current = true;
    group.position.set(
      PC_REST_POSITION[0],
      PC_REST_POSITION[1] + PC_ENTRANCE_START_Y_OFFSET,
      PC_REST_POSITION[2],
    );
    group.rotation.set(0, PC_ENTRANCE_START_ROTATION_Y, 0);

    // However it ends — normal completion, a skip, or something unforeseen going wrong
    // with a tween/listener — the overlay must appear. completeIntro() is idempotent
    // (it just sets a flag), so a redundant call here is harmless.
    const finish = () => {
      window.clearTimeout(fallback);
      group.position.set(...PC_REST_POSITION);
      group.rotation.set(0, PC_IDLE_YAW, 0);
      setKeyIntensity(1);
      setRimIntensity(1);
      playingRef.current = false;
      markIntroPlayed();
      completeIntro();
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('wheel', skip);
    };

    const fallback = window.setTimeout(finish, FALLBACK_TIMEOUT_MS);

    const descentState = { t: 0 };
    const descent = gsap.to(descentState, {
      t: 1,
      duration: ENTRANCE_DURATION,
      ease: 'back.out(1.4)',
      onUpdate: () => {
        const t = descentState.t;
        group.position.y = PC_REST_POSITION[1] + PC_ENTRANCE_START_Y_OFFSET * (1 - t);
        group.rotation.y = MathUtils.lerp(PC_ENTRANCE_START_ROTATION_Y, PC_IDLE_YAW, t);
        const clamped = Math.min(1, Math.max(0, t));
        setRimIntensity(clamped);
      },
      onComplete: finish,
    });

    // Two quick flickers, then steady — ~0.4s, well inside the 2.8s descent.
    const flickerState = { v: 0 };
    const flicker = gsap
      .timeline()
      .to(flickerState, { v: 1, duration: 0.07 })
      .to(flickerState, { v: 0.12, duration: 0.05 })
      .to(flickerState, { v: 1, duration: 0.06 })
      .to(flickerState, { v: 0.15, duration: 0.05 })
      .to(flickerState, { v: 1, duration: 0.17 })
      .eventCallback('onUpdate', () => setKeyIntensity(flickerState.v));

    const skip = () => {
      descent.progress(1);
      flicker.progress(1);
    };
    window.addEventListener('pointerdown', skip, { once: true });
    window.addEventListener('keydown', skip, { once: true });
    window.addEventListener('wheel', skip, { once: true });

    return () => {
      window.clearTimeout(fallback);
      descent.kill();
      flicker.kill();
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('wheel', skip);
    };
  }, [completeIntro]);

  return { pcGroupRef, keyIntensity, rimIntensity, playingRef };
}

/**
 * Idle motion for the settled PC — CLAUDE.md §3 "Idle": a hover bob, a slow
 * yaw sway, and a damped tilt toward the cursor, all centred on `PC_IDLE_YAW`
 * rather than 0. Stays out of the way while the entrance is still running,
 * under `prefers-reduced-motion`, or while `?debug`'s free OrbitControls are
 * in use.
 *
 * Once `mode` leaves `'idle'`, this same loop switches to applying the
 * shared "facing" rotation instead (lerping `PC_IDLE_YAW` → 0 as `facing`
 * goes 0 → 1) — CLAUDE.md §3 "Shared facing beat" / §4. Keeping both in one
 * `useFrame` avoids two hooks fighting over `pcGroupRef`'s transform.
 */
export function usePcIdle(
  pcGroupRef: React.RefObject<Group | null>,
  entrancePlayingRef: React.RefObject<boolean>,
  mode: string,
  facing: number,
  hoveredChoiceSide: 'power' | 'open' | null = null,
) {
  const tilt = useRef({ x: 0, y: 0 });
  const facingRef = useRef(facing);
  const reduced = prefersReducedMotion();
  const debug = isDebugMode();

  useEffect(() => {
    facingRef.current = facing;
  }, [facing]);

  useFrame(({ clock, pointer }) => {
    const group = pcGroupRef.current;
    if (!group || reduced || debug || entrancePlayingRef.current) return;

    if (mode !== 'idle') {
      group.position.y = PC_REST_POSITION[1];
      group.rotation.x = 0;
      group.rotation.y = MathUtils.lerp(PC_IDLE_YAW, 0, facingRef.current);
      return;
    }

    const t = clock.getElapsedTime();
    const bob = Math.sin((t / BOB_PERIOD) * Math.PI * 2) * BOB_AMPLITUDE;
    const sway = Math.sin((t / SWAY_PERIOD) * Math.PI * 2) * SWAY_AMPLITUDE;

    // A hovered/focused choice panel overrides the cursor-tilt with a fixed ~6° turn toward
    // that side — left ("power") turns negative, right ("open") turns positive, matching the
    // sign the plain cursor-tilt below already uses for the same screen halves.
    const targetTiltY =
      hoveredChoiceSide === 'power'
        ? -CHOICE_HOVER_TILT
        : hoveredChoiceSide === 'open'
          ? CHOICE_HOVER_TILT
          : pointer.x * TILT_MAX;
    const targetTiltX = hoveredChoiceSide ? 0 : -pointer.y * TILT_MAX;
    tilt.current.x += (targetTiltX - tilt.current.x) * TILT_EASE;
    tilt.current.y += (targetTiltY - tilt.current.y) * TILT_EASE;

    group.position.y = PC_REST_POSITION[1] + bob;
    group.rotation.y = PC_IDLE_YAW + sway + tilt.current.y;
    group.rotation.x = tilt.current.x;
  });
}
