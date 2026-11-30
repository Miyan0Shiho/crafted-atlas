import { Link } from 'react-router-dom';
import { Header } from '../components/Header/Header';
import { Footer } from '../components/Footer/Footer';
import { SpecimenCard } from '../components/SpecimenCard/SpecimenCard';
import { useI18n } from '../lib/i18n';
import { formatCount, getSpecimen, libraries, specimenMeta, specimens } from '../lib/specimens';
import styles from './SourcesPage.module.css';

const NOTES: Record<string, { zh: string; en: string }> = {
  reactbits: { zh: '动效最全的一组：文字、滚动、光标、背景与 3D。', en: 'The widest motion set: text, scroll, cursor, backgrounds and 3D.' },
  'cult-ui': { zh: '质感、纹理与 3D，视觉重量最明显。', en: 'Texture, material and 3D with the heaviest visual presence.' },
  smoothui: { zh: '平滑动效与产品级控件，适合直接进真实界面。', en: 'Smooth motion and product-level controls that can enter real interfaces.' },
  magicui: { zh: '设计工程师向的动效组件，轻、快、可组合。', en: 'Design-engineer components: light, fast and composable.' },
  kokonut: { zh: '产品向的 AI 输入、卡片与数据仪表。', en: 'Product-facing AI inputs, cards and data instruments.' },
  'motion-primitives': { zh: '小而精的 motion 原语，适合作为底层零件。', en: 'Small, precise motion primitives to use as building blocks.' },
  motif: { zh: '智能体对话、工具调用与审批界面。', en: 'Agent conversation, tool calls and approval surfaces.' },
};

const SAMPLE_IDS: Record<string, string[]> = {
  reactbits: ['reactbits--magic-bento', 'reactbits--card-swap', 'reactbits--dither-veil', 'reactbits--asciitext'],
  'cult-ui': ['cult-ui--hero-dithering', 'cult-ui--marketing-feature-code', 'cult-ui--hero-color-panel', 'cult-ui--illustration-card-grid'],
  smoothui: ['smoothui--features-2', 'smoothui--book', 'smoothui--price-flow', 'smoothui--testimonials-3'],
  magicui: ['magicui--bento-grid', 'magicui--animated-list', 'magicui--number-ticker', 'magicui--hexagon-pattern'],
  kokonut: ['kokonut--contact-sheet', 'kokonut--boarding-pass', 'kokonut--bento-grid', 'kokonut--apple-activity-card'],
  'motion-primitives': ['motion-primitives--scroll-progress', 'motion-primitives--tilt', 'motion-primitives--image-comparison', 'motion-primitives--accordion'],
  motif: ['motif--thinking-block', 'motif--cover-fan', 'motif--activity-heatmap', 'motif--diff'],
};

export function SourcesPage() {
  const { lang } = useI18n();
  return (
    <div className="site">
      <Header />
      <main>
        <section className={styles.intro}>
          <div className="wrap">
            <div className={styles.introTop}>
              <span className="eyebrow">{lang === 'zh' ? '来源 / 七个开源库' : 'Sources / seven libraries'}</span>
              <span className="eyebrow">{lang === 'zh' ? '重写，不转售' : 'Rewritten, not resold'}</span>
            </div>
            <div className={styles.introGrid}>
              <div>
                <h1 className={styles.title}>{lang === 'zh' ? <>七个来源，<br />都读过也重写过<span>。</span></> : <>Seven sources,<br />read and rewritten<span>.</span></>}</h1>
                <p className={styles.lede}>{lang === 'zh'
                  ? `选出 ${formatCount(specimenMeta.source)} 件能运行的组件，重排到本站的字体、颜色和交互环境。不是搬运整包，也不是换个颜色就署名。`
                  : `${formatCount(specimenMeta.source)} runnable components re-laid into this site's type, colour and interaction system. Not a wholesale copy, and not a recolour with a new name.`}</p>
              </div>
              <div className={styles.introStats}>
                <span><b>{formatCount(specimenMeta.source)}</b>{lang === 'zh' ? ' 件重写' : ' rewritten'}</span>
                <span><b>07</b>{lang === 'zh' ? ' 个开源库' : ' libraries'}</span>
                <span><b>MIT</b>{lang === 'zh' ? ' + Commons Clause' : ' + Commons Clause'}</span>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.ledger}>
          <div className="wrap">
            <div className={styles.ledgerGrid}>
              {[
                ['01', lang === 'zh' ? '统一变量' : 'One token set', lang === 'zh' ? '颜色、字体、边距和圆角收进 CSS 变量；组件不再自己决定品牌。' : 'Colour, type, spacing and radius move into CSS variables; components no longer decide the brand.'],
                ['02', lang === 'zh' ? '补齐可用性' : 'Make it usable', lang === 'zh' ? '键盘路径、可见焦点、减少动态与触控替代逐件检查。' : 'Keyboard paths, visible focus, reduced motion and touch alternatives are checked per work.'],
                ['03', lang === 'zh' ? '隔离运行' : 'Run isolated', lang === 'zh' ? '来源组件放在独立 iframe 里，样式和全局状态互不污染。' : 'Source components run in isolated iframes, so styles and global state cannot leak.'],
                ['04', lang === 'zh' ? '保留署名' : 'Keep attribution', lang === 'zh' ? '库名、许可证和原件链接留在页面上；Commons Clause 单独标注。' : 'Library, license and original links stay on the page; the Commons Clause is called out.'],
              ].map(([no, title, note]) => (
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
            const samples = (SAMPLE_IDS[key] || []).map(getSpecimen).filter(Boolean) as typeof specimens;
            return (
              <section className={styles.library} key={key}>
                <div className="wrap">
                  <div className={styles.libraryHead}>
                    <div className={styles.libraryTitle}>
                      <span className={styles.libraryNo}>{String(index + 1).padStart(2, '0')}</span>
                      <h2>{lib.label}</h2>
                      <p>{NOTES[key]?.[lang === 'zh' ? 'zh' : 'en']}</p>
                    </div>
                    <div className={styles.libraryMeta}>
                      <span><b>{formatCount(specimenMeta.libraries[key] || 0)}</b> {lang === 'zh' ? '件' : 'works'}</span>
                      <span>{lib.license}</span>
                      <a href={lib.url} target="_blank" rel="noreferrer">{lang === 'zh' ? '原件' : 'Original'} ↗</a>
                      <Link to={'/atlas?library=' + key}>{lang === 'zh' ? '筛出全部' : 'See all'} →</Link>
                    </div>
                  </div>
                  <div className={styles.samples}>
                    {samples.map((record, sampleIndex) => (
                      <SpecimenCard key={record.id} specimen={record} index={sampleIndex} auto={sampleIndex === 0 && index === 0} />
                    ))}
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        <section className={styles.license}>
          <div className="wrap">
            <div className={styles.licenseGrid}>
              <div>
                <span className="eyebrow">{lang === 'zh' ? '许可证' : 'Licenses'}</span>
                <h2>{lang === 'zh' ? <>把署名留在页面上<span>。</span></> : <>Keep attribution on the page<span>.</span></>}</h2>
              </div>
              <div className={styles.licenseCopy}>
                <p>{lang === 'zh'
                  ? '除 React Bits 外，本文来源库均为 MIT。React Bits 使用 MIT + Commons Clause：可以商用、可以修改，但不能把该库本身作为收费产品分发。'
                  : 'All libraries except React Bits are MIT. React Bits uses MIT + Commons Clause: commercial use and modification are allowed, but the library itself cannot be redistributed as a paid product.'}</p>
                <p>{lang === 'zh'
                  ? `本站自己的 ${formatCount(specimenMeta.crafted)} 件手作版本与站点代码以 MIT 发布；来源组件的版权仍归各库作者所有。`
                  : `The ${formatCount(specimenMeta.crafted)} crafted editions and the site code are MIT licensed; source components remain the property of their authors.`}</p>
                <a className="btn" href="https://github.com/Miyan0Shiho/crafted-atlas/blob/main/THIRD_PARTY_NOTICES.md" target="_blank" rel="noreferrer">{lang === 'zh' ? '读完整声明' : 'Read the full notices'} ↗</a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}