import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';

const Home = lazy(() => import('./pages/Home').then((m) => ({ default: m.Home })));
const Atlas = lazy(() => import('./pages/Atlas').then((m) => ({ default: m.Atlas })));
const SpecimenPage = lazy(() => import('./pages/SpecimenPage').then((m) => ({ default: m.SpecimenPage })));
const RoutePage = lazy(() => import('./pages/RoutePage').then((m) => ({ default: m.RoutePage })));
const SourcesPage = lazy(() => import('./pages/SourcesPage').then((m) => ({ default: m.SourcesPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
import { I18nProvider, useI18n } from './lib/i18n';

const SCROLL_KEY = 'crafted-atlas:scroll';

function readScrollMap(): Record<string, number> {
  try {
    return JSON.parse(window.sessionStorage.getItem(SCROLL_KEY) || '{}');
  } catch {
    return {};
  }
}

function ScrollManager() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const currentKey = location.key;

  useEffect(() => {
    const map = readScrollMap();
    if (navigationType !== 'POP') {
      requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'auto' }));
      return;
    }
    const target = map[currentKey] || 0;
    let attempts = 0;
    let timer = 0;
    const restore = () => {
      window.scrollTo({ top: target, behavior: 'auto' });
      if (Math.abs(window.scrollY - target) <= 2 || attempts >= 60) return;
      attempts += 1;
      timer = window.setTimeout(restore, 50);
    };
    requestAnimationFrame(restore);
    return () => window.clearTimeout(timer);
  }, [currentKey, navigationType]);

  useEffect(() => {
    let frame = 0;
    const save = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const map = readScrollMap();
        map[currentKey] = window.scrollY;
        try { window.sessionStorage.setItem(SCROLL_KEY, JSON.stringify(map)); } catch { /* noop */ }
      });
    };
    window.addEventListener('scroll', save, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', save);
    };
  }, [currentKey]);

  return null;
}

function DocumentTitle() {
  const location = useLocation();
  const { lang } = useI18n();
  useEffect(() => {
    const map: Record<string, [string, string]> = {
      '/': ['界面行为图鉴', 'A field guide to interface behaviour'],
      '/atlas': ['全部作品', 'The atlas'],
      '/route': ['十条路径', 'The route'],
      '/sources': ['来源与重写', 'Sources and rewrites'],
      '/about': ['方法', 'Method'],
    };
    const entry = map[location.pathname];
    document.title = entry
      ? (lang === 'zh' ? entry[0] + ' — CRAFTED ATLAS' : 'CRAFTED ATLAS — ' + entry[1])
      : (lang === 'zh' ? '标本 — CRAFTED ATLAS' : 'Specimen — CRAFTED ATLAS');
  }, [location.pathname, lang]);
  return null;
}

function Pages() {
  const location = useLocation();
  const { lang } = useI18n();
  return (
    <div className="route-enter" key={location.pathname}>
      <Suspense fallback={<div className="page-loading" role="status"><span>{lang === 'zh' ? '正在整理图鉴…' : 'Arranging the atlas…'}</span></div>}>
      <Routes location={location}>
        <Route path="/" element={<Home />} />
        <Route path="/atlas" element={<Atlas />} />
        <Route path="/s/:id" element={<SpecimenPage />} />
        <Route path="/route" element={<RoutePage />} />
        <Route path="/sources" element={<SourcesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<Home />} />
      </Routes>
      </Suspense>
    </div>
  );
}

export function App() {
  return (
    <I18nProvider>
      <HashRouter>
        <ScrollManager />
        <DocumentTitle />
        <Pages />
      </HashRouter>
    </I18nProvider>
  );
}