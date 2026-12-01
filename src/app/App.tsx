import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Landing from './Landing';
import ResumePage from '../pages/ResumePage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/resume" element={<ResumePage />} />
      </Routes>
    </BrowserRouter>
  );
}
