import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Landing from './Landing';
import Lite from '../fallback/Lite';
import ResumePage from '../pages/ResumePage';
import { shouldUseLite } from '../fallback/detectLite';

function Home() {
  // Computed once per mount (not on every render) — "Try 3D anyway" below flips it live for the
  // rest of this visit; a real re-detection only happens on the next full page load.
  const [lite, setLite] = useState(shouldUseLite);
  return lite ? <Lite onTry3D={() => setLite(false)} /> : <Landing />;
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
