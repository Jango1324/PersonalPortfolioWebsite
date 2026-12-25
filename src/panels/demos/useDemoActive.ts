import { useEffect, useState } from 'react';

/**
 * Whether the current tab is visible — micro-demos (`MicroDemo.tsx`) gate their intervals/audio
 * on this alongside `mode === 'focus'`, so a demo "stops on blur" (CLAUDE.md's Phase 6b brief)
 * instead of animating/playing sound behind a hidden tab.
 */
export function usePageVisible(): boolean {
  const [visible, setVisible] = useState(() => typeof document === 'undefined' || !document.hidden);

  useEffect(() => {
    const onVisibility = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onVisibility);
    window.addEventListener('focus', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onVisibility);
      window.removeEventListener('focus', onVisibility);
    };
  }, []);

  return visible;
}
