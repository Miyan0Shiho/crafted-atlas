import { Link } from 'react-router-dom';
import { Header } from '../components/Header/Header';
import { Footer } from '../components/Footer/Footer';
import { formatCount, specimenMeta } from '../lib/specimens';
import styles from './AboutPage.module.css';

const PROCESS = [
  ['01', '对象', '先把「按钮 / 标签页 / 对话框」拆回它要解决的问题，而不是先选一个组件库。'],
  ['02', '结构', '同一个对象做五种行为：按下、悬停、拖动、长按、键盘。行为不同，结构才不同。'],
  ['03', '材质', '两种材质不是换色：纸面、群青、墨黑、玻璃各自改变边界、光和对比。'],
  ['04', '工程', '每件标本进入同一条 manifest；球体、图鉴、详情页、缩略图与测试读同一份数据。'],
  ['05', '验证', '真实浏览器截图、键盘路径、390px、减少动态、构建与 e2e；不把构建成功当成设计通过。'],
];

export function AboutPage() {
  const families = Math.round(specimenMeta.crafted / 10);
  return (
    <div className="site">
      <Header />
      <main>
        <section className={styles.intro}>
          <div className="wrap">
            <div className={styles.introTop}>
              <span className="eyebrow">METHOD / CRAFTED-DESIGN + ENGINEERING-PRACTICE</span>
              <span className="eyebrow">2026 / SHANGHAI</span>
            </div>
            <h1 className={styles.title}>先做对象，<br />再做页面<span>。</span></h1>
            <div className={styles.introBottom}>
              <p>这不是先有模板再填内容。每个组件族先确定它要解决的问题，再让五种行为和两种材质成立；页面只是把这些回答排在一起。</p>
              <div className={styles.counts}>
                <span><b>{families}</b> FAMILIES SHIPPED</span>
                <span><b>{formatCount(specimenMeta.crafted)}</b> CRAFTED EDITIONS</span>
                <span><b>{formatCount(specimenMeta.source)}</b> REWRITTEN</span>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.process}>
          <div className="wrap">
            <div className={styles.processHead}>
              <span className="eyebrow">THE PROCESS</span>
              <span className="eyebrow">FIVE MOVES, NOT A PIPELINE</span>
            </div>
            <div className={styles.processList}>
              {PROCESS.map(([no, title, note]) => (
                <div className={styles.processItem} key={no}>
                  <span>{no}</span>
                  <b>{title}</b>
                  <p>{note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.body}>
          <div className="wrap">
            <div className={styles.bodyGrid}>
              <article>
                <span className="eyebrow">01 / THE FAMILY SYSTEM</span>
                <h2>一个族，五种行为，两种材质。</h2>
                <p>
                  按钮不是十个颜色，而是实心、描边、磁吸、长按、分裂五种行为；每种行为再落在纸面与群青两种材质上，形成十个版本。族内共享结构与 token，版本之间只改变真正需要改变的部分。
                </p>
                <p>
                  当前上线 {families} 个族，{formatCount(specimenMeta.crafted)} 件手作版本。剩下的族在同一个矩阵里继续做，不另起一套设计语言。
                </p>
              </article>
              <article>
                <span className="eyebrow">02 / ONE MANIFEST</span>
                <h2>球体、图鉴、详情页，读同一份数据。</h2>
                <p>
                  每件标本只有一条记录：来源、类别、行为、材质、缩略图、预览地址、许可证。首屏球体从同一份 manifest 抽样，图鉴按它筛选，详情页按它加载组件，构建脚本按它生成缩略图。
                </p>
                <p>
                  这意味着不会出现「球上有、图鉴里没有」或「详情页标题对不上」的漂移。数据测试会检查重复 id、缺失缩略图、未标注许可证和来源计数。
                </p>
              </article>
              <article>
                <span className="eyebrow">03 / ISOLATION</span>
                <h2>重写来源，不污染全局。</h2>
                <p>
                  来源组件运行在独立的 iframe 里，样式、字体和全局状态被隔离；手作版本直接渲染在本站 token 环境里，切换行为与材质会重新挂载，状态不会互相污染。
                </p>
                <p>
                  每个来源保留库名、许可证与原件链接。React Bits 的 Commons Clause 单独声明，不把第三方作品重新许可成本站 MIT。
                </p>
              </article>
              <article>
                <span className="eyebrow">04 / ENGINEERING PRACTICE</span>
                <h2>把要求写进仓库，而不是写进口号。</h2>
                <p>
                  工程部分使用 engineering-practice：单一 manifest 约束、token 约束、真实浏览器验证、可重跑检查与 GitHub Actions。README 里记录构建命令、性能预算、已覆盖与未覆盖的验证范围。
                </p>
                <p>
                  已知边界也写清楚：{fmt(65 - families)} 个族尚未实现；来源组件是重排与补齐，不是把原作者的作品重新署名；性能数据来自本机真实浏览器，不冒充所有设备。
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className={styles.open}>
          <div className="wrap">
            <div>
              <span className="eyebrow">READ THE REPO</span>
              <h2>方法在 README 里，<br />不在口号里。</h2>
            </div>
            <div className={styles.openLinks}>
              <a className="btn" href="https://github.com/Miyan0Shiho/crafted-atlas" target="_blank" rel="noreferrer">GitHub ↗</a>
              <a className="link-arrow" href="https://github.com/Miyan0Shiho/crafted-atlas#readme" target="_blank" rel="noreferrer">读 README <span>→</span></a>
              <Link className="link-arrow" to="/sources">看来源与许可证 <span>→</span></Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function fmt(n: number) {
  return String(n);
}
