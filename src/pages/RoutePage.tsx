import { Link } from 'react-router-dom';
import { Header } from '../components/Header/Header';
import { Footer } from '../components/Footer/Footer';
import { DemoStage } from '../components/DemoStage/DemoStage';
import { routeStudies } from '../data/route';
import { getSpecimen, specimenMeta } from '../lib/specimens';
import styles from './RoutePage.module.css';

const cx = (...values: Array<string | false | undefined>) => values.filter(Boolean).join(' ');

export function RoutePage() {
  return (
    <div className="site">
      <Header />
      <main>
        <section className={styles.intro}>
          <div className="wrap">
            <div className={styles.introTop}>
              <span className="eyebrow">THE ROUTE / 10 STUDIES</span>
              <span className="eyebrow">TYPE · SURFACE · MOTION · RESPONSE</span>
            </div>
            <div className={styles.introGrid}>
              <h1 className={styles.title}>十件，走一遍<span>。</span></h1>
              <div className={styles.introCopy}>
                <p>不是十个页面，是十条关于「界面怎么回应」的路径。每一件都可以直接操作；点进标本页可以切换行为、材质，复制提示词。</p>
                <p className={styles.introMeta}>{specimenMeta.crafted} 件手作版本 / {specimenMeta.total} 件总标本</p>
              </div>
            </div>
          </div>
        </section>

        <nav className={styles.routeNav} aria-label="路径索引">
          <div className="wrap">
            {routeStudies.map((study) => (
              <a key={study.id} href={'#study-' + study.no}>
                <b>{study.no}</b>
                <span>{study.title}</span>
              </a>
            ))}
          </div>
        </nav>

        <div className={styles.studies}>
          {routeStudies.map((study, index) => {
            const specimen = getSpecimen(study.id);
            if (!specimen) return null;
            return (
              <section className={cx(styles.study, index % 2 === 1 && styles.reverse)} id={'study-' + study.no} key={study.id}>
                <div className="wrap">
                  <div className={styles.studyGrid}>
                    <div className={styles.text}>
                      <div className={styles.studyMeta}>
                        <span>{study.no}</span>
                        <span>{study.chapter} / {study.chapterEn}</span>
                      </div>
                      <h2>{study.title}</h2>
                      <p className={styles.en}>{study.en}</p>
                      <p className={styles.note}>{study.note}</p>
                      <div className={styles.instruction}>
                        <span>HOW TO USE</span>
                        <b>{study.instruction}</b>
                      </div>
                      <Link to={'/s/' + study.id} className="link-arrow">打开标本 <span>→</span></Link>
                    </div>
                    <div className={styles.demo}>
                      <div className={styles.demoBar}>
                        <span>LIVE / {specimen.origin === 'crafted' ? 'CRAFTED' : 'SOURCE'}</span>
                        <span>{specimen.familyTitle}</span>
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
            <span className="eyebrow">END OF ROUTE</span>
            <h2>十件之后，<br />还有一千件。</h2>
            <Link to="/atlas" className="btn">进入全量图鉴 <span>↗</span></Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
