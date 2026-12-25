import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { shouldUseLite, setForced3D } from './detectLite';

function mockMatchMedia(matches: Record<string, boolean>) {
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({ matches: matches[query] ?? false }) as MediaQueryList,
  );
}

function mockWebglSupport(supported: boolean) {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(((contextId: string) =>
    (contextId === 'webgl' || contextId === 'webgl2') && supported ? {} : null) as never);
}

describe('shouldUseLite', () => {
  beforeEach(() => {
    localStorage.clear();
    mockWebglSupport(true);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('stays in 3D when everything is supported', () => {
    mockMatchMedia({});
    expect(shouldUseLite()).toBe(false);
  });

  it('switches to lite when prefers-reduced-motion is set', () => {
    mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
    expect(shouldUseLite()).toBe(true);
  });

  it('switches to lite when WebGL is unavailable', () => {
    mockMatchMedia({});
    mockWebglSupport(false);
    expect(shouldUseLite()).toBe(true);
  });

  it('switches to lite on a small coarse-pointer screen', () => {
    mockMatchMedia({ '(pointer: coarse)': true });
    Object.defineProperty(window, 'innerWidth', { value: 360, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 640, configurable: true });
    expect(shouldUseLite()).toBe(true);
  });

  it('does not switch to lite for a coarse pointer on a large screen (e.g. a tablet)', () => {
    mockMatchMedia({ '(pointer: coarse)': true });
    Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 1366, configurable: true });
    expect(shouldUseLite()).toBe(false);
  });

  it('"Try 3D anyway" overrides every auto-detected signal', () => {
    mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
    setForced3D();
    expect(shouldUseLite()).toBe(false);
  });
});
