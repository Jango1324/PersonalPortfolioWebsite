import { lazy, Suspense, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ResumePage from '../pages/ResumePage';
import LoadingScreen from './LoadingScreen';
import { shouldUseLite } from '../fallback/detectLite';

// Lazy so neither Landing nor Lite (sizeable either way — Lite ships its own hero/part images)
// is bundled into the shared entry chunk /resume also loads but never renders either of.
const Landing = lazy(() => import('./Landing'));
const Lite = lazy(() => import('../fallback/Lite'));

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
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/resume" element={<ResumePage />} />
      </Routes>
    </BrowserRouter>
  );
}
