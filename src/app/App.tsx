import { lazy, Suspense, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Landing from './Landing';
import ResumePage from '../pages/ResumePage';
import NotFoundPage from '../pages/NotFoundPage';
import LoadingScreen from './LoadingScreen';
import { shouldUseLite } from '../fallback/detectLite';

// Covers the standard flag plus the two legacy vendor-prefixed spellings some browsers still
// report — CLAUDE.md Phase 8 item 5: "respecting Do Not Track."
function respectsDoNotTrack(): boolean {
  const nav = navigator as Navigator & { msDoNotTrack?: string };
  const win = window as Window & { doNotTrack?: string };
  const dnt = nav.doNotTrack ?? win.doNotTrack ?? nav.msDoNotTrack;
  return dnt === '1' || dnt === 'yes';
}

// `import.meta.env.PROD` is baked in at build time, so it's true for `vite preview` serving a
// local production build too — not just the real Vercel deployment — and that local build still
// tries (and 404s) hitting the `/_vercel/insights/...` endpoint Vercel's own infra provides,
// since it isn't present on a plain `vite preview`/CI server. Hostname is a runtime check that
// only lands on actual Vercel-hosted domains (production or PR previews), never dev/preview/test.
function isLocalHost(): boolean {
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local');
}

// Lazy so Lite (its own hero/part images, not needed by /resume or anyone staying in 3D) isn't
// bundled into the shared entry chunk. Landing stays a normal import: lazy-loading it too (on
// top of Lite) left WebKit stuck forever on this Suspense's own fallback — Landing's nested lazy
// chunks (Scene, the terminal, the project panel, each already independently lazy) all fetched
// successfully (verified via a direct network trace) but the outer lazy(Landing) promise itself
// never settled in WebKit specifically. Landing's own shell is cheap regardless (the actual
// weight — Scene/Terminal/ProjectPanel — was already split out within Landing.tsx beforehand).
const Lite = lazy(() => import('../fallback/Lite'));
// `scripts/render-parts.mjs`'s own harness only — never linked from the real site, lazy so it
// never touches the bundle anyone else loads.
const PartRenderStage = lazy(() => import('../dev/PartRenderStage'));

function Home() {
  // Computed once per mount (not on every render) — "Try 3D anyway" below flips it live for the
  // rest of this visit; a real re-detection only happens on the next full page load.
  const [lite, setLite] = useState(shouldUseLite);
  return (
    <Suspense fallback={<LoadingScreen />}>
      {lite ? <Lite onTry3D={() => setLite(false)} /> : <Landing />}
    </Suspense>
  );
}

export default function App() {
  const renderPart = new URLSearchParams(window.location.search).get('renderPart');
  if (renderPart) {
    return (
      <Suspense fallback={null}>
        <PartRenderStage part={renderPart} />
      </Suspense>
    );
  }

  return (
    <BrowserRouter>
      {!respectsDoNotTrack() && !isLocalHost() && <Analytics />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/resume" element={<ResumePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
