import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/Header/Header';
import { Footer } from '../components/Footer/Footer';
import { DemoStage } from '../components/DemoStage/DemoStage';
import { routeStudies } from '../data/route';
import { useI18n } from '../lib/i18n';
import { getSpecimen, specimenMeta, formatCount } from '../lib/specimens';
import styles from './RoutePage.module.css';

const cx = (...values: Array<string | false | undefined>) => values.filter(Boolean).join(' ');

export function RoutePage() {
  const { lang } = useI18n();
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-study]'));
        let current = 0;
        nodes.forEach((node, index) => {
          if (node.getBoundingClientRect().top < 180) current = index;
        });
        setActive(current);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const jump = (no: string) => {
    document.getElementById('study-' + no)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="site">
      <Header />
      <main>
        <section className={styles.intro}>
          <div className="wrap">
            <div className={styles.introTop}>
              <span className="eyebrow">{lang === 'zh' ? '路径 / 十件作品' : 'Route / ten works'}</span>
              <span className="eyebrow">{lang === 'zh' ? '字 · 质 · 动 · 应 · 构' : 'Type · Surface · Motion · Response · Composition'}</span>
            </div>
            <div className={styles.introGrid}>
              <h1 className={styles.title}>{lang === 'zh' ? <>十件，走一遍<span>。</span></> : <>Ten works,<br />one route<span>.</span></>}</h1>
              <div className={styles.introCopy}>
                <p>{lang === 'zh'
                  ? '这是一条有顺序的浏览路线：从文字的语气开始，经过材质、动效和回应，最后落到页面构图。每一站都能直接操作。'
                  : 'A route with an order: start with the tone of type, move through surface, motion and response, and end with page composition. Every stop is operable.'}</p>
                <p className={styles.introMeta}>{lang === 'zh' ? `${formatCount(specimenMeta.crafted)} 件手作版本 / ${formatCount(specimenMeta.total)} 件作品` : `${formatCount(specimenMeta.crafted)} crafted / ${formatCount(specimenMeta.total)} works`}</p>
              </div>
            </div>
          </div>
        </section>

        <nav className={styles.routeNav} aria-label={lang === 'zh' ? '路径索引' : 'Route index'}>
          <div className={'wrap ' + styles.routeNavInner}>
            {routeStudies.map((study, index) => (
              <button
                key={study.no}
                type="button"
                className={cx(styles.navItem, index === active && styles.navActive)}
                onClick={() => jump(study.no)}
                aria-current={index === active ? 'step' : undefined}
              >
                <b>{study.no}</b>
                <span>{lang === 'zh' ? study.title : study.en}</span>
              </button>
            ))}
          </div>
        </nav>

        <div className={styles.studies}>
          {routeStudies.map((study, index) => {
            const specimen = getSpecimen(study.id);
            if (!specimen) return null;
            return (
              <section className={cx(styles.study, index % 2 === 1 && styles.reverse)} id={'study-' + study.no} data-study key={study.id}>
                <div className="wrap">
                  <div className={styles.studyGrid}>
                    <div className={styles.text}>
                      <div className={styles.studyMeta}>
                        <span className={styles.studyNo}>{study.no}</span>
                        <span>{lang === 'zh' ? study.chapter : study.chapterEn}</span>
                      </div>
                      <h2>{lang === 'zh' ? study.title : study.en}</h2>
                      <p className={styles.note}>{lang === 'zh' ? study.note : study.noteEn}</p>
                      <div className={styles.instruction}>
                        <span>{lang === 'zh' ? '怎么试' : 'Try it'}</span>
                        <b>{lang === 'zh' ? study.instruction : study.instructionEn}</b>
                      </div>

                      <Link to={'/s/' + study.id} state={{ from: '/route' }} className="link-arrow">{lang === 'zh' ? '打开标本' : 'Open specimen'} <span aria-hidden="true">→</span></Link>
                    </div>
                    <div className={styles.demo}>
                      <div className={styles.demoBar}>
                        <span>{lang === 'zh' ? '实时预览' : 'Live preview'}</span>
                        <span>{specimen.origin === 'crafted' ? (lang === 'zh' ? '手作' : 'Crafted') : (lang === 'zh' ? '来源重写' : 'Rewritten')}</span>
                      </div>
                      <DemoStage specimen={specimen} />
                      <div className={styles.demoFoot}>
                        <span>№{String(specimen.no).padStart(4, '0')}</span>
                        <span>{specimen.license}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        <section className={styles.outro}>
          <div className="wrap">
            <span className="eyebrow">{lang === 'zh' ? '路径到此' : 'End of route'}</span>
            <h2>{lang === 'zh' ? <>十件之后，<br />还有一千件。</> : <>After ten,<br />a thousand more.</>}</h2>
            <div className={styles.outroLinks}>
              <Link to="/atlas" className="btn">{lang === 'zh' ? '进入全量图鉴' : 'Enter the atlas'} <span aria-hidden="true">↗</span></Link>
              <Link to="/sources" className="link-arrow">{lang === 'zh' ? '来源与重写记录' : 'Sources and rewrites'} <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}