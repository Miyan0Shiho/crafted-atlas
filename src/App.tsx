import { useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Home } from './pages/Home';
import { Atlas } from './pages/Atlas';
import { SpecimenPage } from './pages/SpecimenPage';
import { RoutePage } from './pages/RoutePage';
import { SourcesPage } from './pages/SourcesPage';
import { AboutPage } from './pages/AboutPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/atlas" element={<Atlas />} />
        <Route path="/s/:id" element={<SpecimenPage />} />
        <Route path="/route" element={<RoutePage />} />
        <Route path="/sources" element={<SourcesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </HashRouter>
  );
}
