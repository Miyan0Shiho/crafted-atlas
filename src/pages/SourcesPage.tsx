import { Link } from 'react-router-dom';
import { Header } from '../components/Header/Header';
import { Footer } from '../components/Footer/Footer';
import { SpecimenCard } from '../components/SpecimenCard/SpecimenCard';
import { formatCount, libraries, specimenMeta, specimens } from '../lib/specimens';
import styles from './SourcesPage.module.css';

const NOTES: Record<string, string> = {
  reactbits: '效果最全的动效库：文字、滚动、光标、背景与 3D。',
  'cult-ui': '质感、纹理与 3D，风格最重的一组。',
  smoothui: '平滑动效与产品级控件，适合直接进界面。',
  magicui: '设计工程师向的动效组件，轻、快、可组合。',
  kokonut: '产品向的 AI prompt、卡片与仪表。',
  'motion-primitives': '小而精的 motion 原语，适合作为底层零件。',
  motif: 'agent 对话、工具调用与审批面。',
};

const LEDGER = [
  ['01', 'TOKEN NORMALIZATION', '颜色、字体、边距、圆角收进 CSS 变量；组件不再自己决定品牌。'],
  ['02', 'ACCESSIBILITY', '键盘路径、可见焦点、减少动态与触控替代，逐件补齐。'],
  ['03', 'ISOLATION', '来源组件在独立 iframe 中运行，样式与全局状态不互相污染。'],
  ['04', 'ATTRIBUTION', '库名、许可证与原件链接保留；React Bits 的 Commons Clause 单独标注。'],
];

export function SourcesPage() {
  return (
    <div className="site">
      <Header />
      <main>
        <section className={styles.intro}>
          <div className="wrap">
            <div className={styles.introTop}>
              <span className="eyebrow">SOURCES / 07 LIBRARIES</span>
              <span className="eyebrow">REWRITTEN · NOT RESOLD</span>
            </div>
            <div className={styles.introGrid}>
              <h1 className={styles.title}>七个来源，<br />被重写过的<span>。</span></h1>
              <div className={styles.introCopy}>
                <p>我们读完了七个开源库，选出 {specimenMeta.source} 件能运行的组件，重排到本站的 token、字体与交互环境里。不是搬运整包，也不是把别人的作品换个颜色。</p>
                <div className={styles.introStats}>
                  <span><b>{specimenMeta.source}</b> REWRITTEN</span>
                  <span><b>07</b> LIBRARIES</span>
                  <span><b>MIT</b> + COMMONS CLAUSE</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.ledger}>
          <div className="wrap">
            <div className={styles.ledgerHead}>
              <span className="eyebrow">THE REWRITE LEDGER</span>
              <span className="eyebrow">WHAT CHANGED</span>
            </div>
            <div className={styles.ledgerGrid}>
              {LEDGER.map(([no, title, note]) => (
                <div className={styles.ledgerItem} key={no}>
                  <span>{no}</span>
                  <b>{title}</b>
                  <p>{note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className={styles.libraries}>
          {Object.entries(libraries).map(([key, lib], index) => {
            const samples = specimens.filter((record) => record.library === key).slice(0, 4);
            return (
              <section className={styles.library} key={key}>
                <div className="wrap">
                  <div className={styles.libraryHead}>
                    <div className={styles.libraryTitle}>
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      <h2>{lib.label}</h2>
                      <p>{NOTES[key]}</p>
                    </div>
                    <div className={styles.libraryMeta}>
                      <span><b>{specimenMeta.libraries[key] || 0}</b> SPECIMENS</span>
                      <span>{lib.license}</span>
                      <a href={lib.url} target="_blank" rel="noreferrer">原件 ↗</a>
                      <Link to={'/atlas?library=' + key}>筛出全部 →</Link>
                    </div>
                  </div>
                  <div className={styles.samples}>
                    {samples.map((record, sampleIndex) => (
                      <SpecimenCard key={record.id} specimen={record} index={sampleIndex} />
                    ))}
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        <section className={styles.license}>
          <div className="wrap">
            <div>
              <span className="eyebrow">LICENSES</span>
              <h2>把署名留在页面上。</h2>
            </div>
            <div className={styles.licenseGrid}>
              <p>除 React Bits 外，本文来源库均为 MIT。React Bits 使用 MIT + Commons Clause：可以商用、可以修改，但不能把该库本身作为收费产品分发。完整的第三方声明在仓库的 THIRD_PARTY_NOTICES.md。</p>
              <p>本站自己的 {formatCount(specimenMeta.crafted)} 件手作版本与站点代码以 MIT 发布；来源组件的版权仍归各库作者所有。每件标本页都保留库名、许可证与原件链接。</p>
            </div>
            <a className="btn" href="https://github.com/Miyan0Shiho/crafted-atlas/blob/main/THIRD_PARTY_NOTICES.md" target="_blank" rel="noreferrer">读完整声明 ↗</a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
