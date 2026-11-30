import { Suspense, lazy, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import { Stage } from './crafted/Stage';
import { loadFamilyComponent } from './crafted/registry';
import { useReducedMotion } from './crafted/hooks';
import familyMeta from './data/family-meta.json';

const params = new URLSearchParams(location.search);
const id = params.get('id') || '';
const capture = params.get('capture') === '1';
const embed = params.get('embed') === '1';
const pageMode = params.get('fit') === 'page';
const parts = id.split('--');
const familyId = parts[1] || '';
const variant = parts[2] || '';
const tone = parts[3] || '';
const meta = (familyMeta as any[]).find((item) => item.id === familyId);
const status: any = { id, status: 'loading', errors: [] };
(window as any).__PREVIEW_STATUS__ = status;

const Component = meta && familyId && variant && tone
  ? lazy(async () => {
      const loaded = await loadFamilyComponent(familyId);
      return { default: loaded };
    })
  : null;

function Preview() {
  const reduced = useReducedMotion();
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!embed || !pageMode) return;
    const fit = () => {
      const next = Math.min(window.innerWidth / 640, window.innerHeight / 400);
      setScale(next);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(document.documentElement);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!Component) {
      status.status = 'error';
      status.errors.push('Unknown specimen: ' + id);
      return;
    }
    const token = requestAnimationFrame(() => requestAnimationFrame(() => {
      if (status.status === 'loading') {
        status.status = 'mounted';
        window.parent?.postMessage({ type: 'preview-ready', id }, location.origin);
      }
    }));
    return () => cancelAnimationFrame(token);
  }, []);

  if (!meta || !Component) {
    return <div style={{ padding: 40, fontFamily: 'monospace' }}>Unknown specimen: {id}</div>;
  }

  return (
    <div
      className={embed && pageMode ? 'embed-frame' : undefined}
      style={embed && pageMode ? { width: 640, height: 400, transform: 'scale(' + scale + ')', transformOrigin: 'top left' } : undefined}
    >
    <Stage
      tone={tone}
      capture={capture}
      style={embed && pageMode ? { height: 400 } : undefined}
      className={embed ? 'embed-stage' : ''}
      label={embed ? undefined : 'CRAFTED / ' + meta.title}
      sublabel={embed ? undefined : (meta.behaviors.find((b: any) => b.key === variant)?.label || variant) + ' · ' + tone}
    >
      <Suspense fallback={<div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, opacity: 0.6 }}>LOADING SPECIMEN…</div>}>
        <Component variant={variant} tone={tone} reduced={reduced} seed={Number(meta.id.length + variant.length)} />
      </Suspense>
    </Stage>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<Preview />);