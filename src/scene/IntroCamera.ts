import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { Vector3 } from 'three';
import { useAppStore } from '../state/store';
import { CAMERA_BASE_POSITION, CAMERA_LOOK_TARGET } from './sceneConstants';
import { prefersReducedMotion } from './reducedMotion';
import { isDebugMode } from './debugFlag';

/** Near the doorway, eye height — CLAUDE.md §3/§8 "intro camera shot". */
const INTRO_START_POSITION: [number, number, number] = [-0.2, 1.6, 2.3];
const INTRO_START_TARGET: [number, number, number] = [0.5, 0.8, -0.1];
const INTRO_DURATION = 4.6;
/** Safety net: whatever else goes wrong, the overlay must never stay hidden forever. */
const FALLBACK_TIMEOUT_MS = (INTRO_DURATION + 3) * 1000;
const SESSION_KEY = 'retropc:introPlayed';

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
    // sessionStorage unavailable (private mode, disabled storage, etc.) — the intro will just replay next load.
  }
}

function forceIntroReplay(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).has('intro');
}

/**
 * Plays the first-load establishing-shot dolly once per session: a wide
 * shot from near the doorway eases into the hero desk framing over ~4.5s,
 * with a slight arc. Skippable by click/key/scroll, off entirely under
 * `prefers-reduced-motion` or `?debug` (OrbitControls take the camera
 * immediately there), replayable via `?intro`.
 *
 * Returns a ref rather than state: CameraRig reads `.current` fresh inside
 * its own per-frame callback, so there's no need to re-render (or to call
 * setState from inside this effect) just to flip a flag every frame.
 */
export function useIntroCamera(): React.RefObject<boolean> {
  const { camera } = useThree();
  const completeIntro = useAppStore((s) => s.completeIntro);
  const playing = useRef(false);

  useEffect(() => {
    // No "already started" guard: the cleanup below fully tears down the tween and
    // listeners, so StrictMode's dev-only double-invoke (mount -> cleanup -> mount)
    // just discards one throwaway run rather than needing to be blocked.
    const shouldPlay = !prefersReducedMotion() && !isDebugMode() && (forceIntroReplay() || !hasPlayedIntro());
    if (!shouldPlay) {
      camera.position.set(...CAMERA_BASE_POSITION);
      completeIntro();
      return;
    }

    playing.current = true;
    camera.position.set(...INTRO_START_POSITION);

    // However it ends — normal completion, a skip, or something unforeseen going
    // wrong with the tween/listeners — the overlay must appear. completeIntro()
    // is idempotent (it just sets a flag), so a redundant call here is harmless.
    const fallback = window.setTimeout(() => {
      camera.position.copy(new Vector3(...CAMERA_BASE_POSITION));
      camera.lookAt(new Vector3(...CAMERA_LOOK_TARGET));
      playing.current = false;
      markIntroPlayed();
      completeIntro();
    }, FALLBACK_TIMEOUT_MS);

    const startPos = new Vector3(...INTRO_START_POSITION);
    const startTarget = new Vector3(...INTRO_START_TARGET);
    const endPos = new Vector3(...CAMERA_BASE_POSITION);
    const endTarget = new Vector3(...CAMERA_LOOK_TARGET);
    // A slight upward arc rather than a straight line between the two points.
    const control = startPos.clone().lerp(endPos, 0.5).add(new Vector3(0, 0.35, 0));

    const state = { t: 0 };

    const finish = () => {
      window.clearTimeout(fallback);
      camera.position.copy(endPos);
      camera.lookAt(endTarget);
      playing.current = false;
      markIntroPlayed();
      completeIntro();
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('wheel', skip);
    };

    const tween = gsap.to(state, {
      t: 1,
      duration: INTRO_DURATION,
      ease: 'power2.inOut',
      onUpdate: () => {
        const t = state.t;
        const inv = 1 - t;
        const pos = startPos
          .clone()
          .multiplyScalar(inv * inv)
          .add(control.clone().multiplyScalar(2 * inv * t))
          .add(endPos.clone().multiplyScalar(t * t));
        camera.position.copy(pos);
        camera.lookAt(startTarget.clone().lerp(endTarget, t));
      },
      onComplete: finish,
    });

    const skip = () => tween.progress(1);
    window.addEventListener('pointerdown', skip, { once: true });
    window.addEventListener('keydown', skip, { once: true });
    window.addEventListener('wheel', skip, { once: true });

    return () => {
      window.clearTimeout(fallback);
      tween.kill();
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('wheel', skip);
    };
  }, [camera, completeIntro]);

  return playing;
}
