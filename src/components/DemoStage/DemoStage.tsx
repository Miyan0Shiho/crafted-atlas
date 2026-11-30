import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Stage } from '../../crafted/Stage';
import { hasFamily, loadFamilyComponent } from '../../crafted/registry';
import { useReducedMotion } from '../../crafted/hooks';
import { useI18n } from '../../lib/i18n';
import { behaviorLabel, enTitle } from '../../lib/copy';
import type { Specimen } from '../../lib/types';
import styles from './DemoStage.module.css';

type Props = {
  specimen: Specimen;
  variant?: string;
  tone?: string;
  className?: string;
  immediate?: boolean;
};

export function DemoStage({ specimen, variant, tone, className = '', immediate = false }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(immediate);
  const reduced = useReducedMotion();
  const { lang } = useI18n();
  const isCrafted = specimen.origin === 'crafted';
  const activeVariant = variant || specimen.variety;
  const activeTone = tone || specimen.material;
  const available = isCrafted ? hasFamily(specimen.family) : true;

  useEffect(() => {
    if (visible || !ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: '420px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible]);

  const LazyFamily = useMemo(
    () => (isCrafted && available ? lazy(async () => ({ default: await loadFamilyComponent(specimen.family) })) : null),
    [isCrafted, available, specimen.family],
  );

  return (
    <div ref={ref} className={styles.root + ' ' + className}>
      {!visible ? (
        <div className={styles.placeholder}>
          <span>SPECIMEN {String(specimen.no).padStart(4, '0')}</span>
          <b>{lang === 'zh' ? specimen.title : enTitle(specimen)}</b>
          <i />
        </div>
      ) : !available ? (
        <div className={styles.placeholder}>
          <span>IN PROGRESS / {specimen.family}</span>
          <b>{lang === 'zh' ? specimen.title : enTitle(specimen)}</b>
          <p>{lang === 'zh' ? '这个组件族正在制作中。图鉴里仍有 200+ 件已完成的标本。' : 'This family is still in progress. The atlas already has 200+ finished specimens.'}</p>
        </div>
      ) : isCrafted && LazyFamily ? (
        <Suspense fallback={<div className={styles.placeholder}><b>{lang === 'zh' ? specimen.title : enTitle(specimen)}</b></div>}>
          <Stage
            tone={activeTone}
            label={'CRAFTED / ' + (lang === 'zh' ? specimen.familyTitle : (specimen.familyEn || specimen.familyTitle))}
            sublabel={behaviorLabel(specimen.variety, specimen.varietyLabel, lang) + ' · ' + (lang === 'zh' ? specimen.materialLabel : specimen.material)}
          >
            <LazyFamily variant={activeVariant} tone={activeTone} reduced={reduced} seed={specimen.no} />
          </Stage>
        </Suspense>
      ) : (
        <iframe
          className={styles.iframe}
          src={specimen.preview + '&theme=light'}
          title={(lang === 'zh' ? specimen.title : enTitle(specimen)) + (lang === 'zh' ? ' 实时预览' : ' live preview')}
          loading="lazy"
        />
      )}
    </div>
  );
}
function metaEn(specimen: Specimen) {
  return specimen.familyEn || specimen.familyTitle;
}