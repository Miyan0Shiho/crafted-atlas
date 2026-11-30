import { Link } from 'react-router-dom';
import { Header } from '../components/Header/Header';
import { Footer } from '../components/Footer/Footer';
import { useI18n } from '../lib/i18n';
import { formatCount, specimenMeta } from '../lib/meta';
import styles from './AboutPage.module.css';

export function AboutPage() {
  const { lang } = useI18n();
  const families = Math.round(specimenMeta.crafted / 10);

  const process = [
    {
      no: '01',
      title: lang === 'zh' ? '先问用途' : 'Ask what it is for',
      note: lang === 'zh'
        ? '先把「按钮 / 标签页 / 对话框」放回它出现的地方：谁在用、下一句要读什么、点错会怎样。'
        : 'Put the button, tab or dialog back where it appears: who uses it, what they read next, and what happens if they tap wrong.',
    },
    {
      no: '02',
      title: lang === 'zh' ? '做五种行为' : 'Five behaviours',
      note: lang === 'zh'
        ? '同一个对象做按下、悬停、拖动、长按、键盘五种回应。行为不同，结构才真的不同。'
        : 'One object, five responses: press, hover, drag, hold and keyboard. Only different behaviour deserves a different structure.',
    },
    {
      no: '03',
      title: lang === 'zh' ? '换两种材质' : 'Two materials',
      note: lang === 'zh'
        ? '纸面、墨黑、群青、玻璃不是换色：它们分别改变边界、光和对比，让同一件事有不同重量。'
        : 'Paper, noir, signal and glass are not themes: they change edge, light and contrast, giving the same object a different weight.',
    },
    {
      no: '04',
      title: lang === 'zh' ? '接进真实场景' : 'Set it in a scene',
      note: lang === 'zh'
        ? '控制件要和标题、正文、图像、数据一起出现。只在空白画布上摆一个控件，看不出它到底好不好用。'
        : 'A control has to meet headlines, copy, images and data. A widget alone on an empty canvas cannot show whether it works.',
    },
    {
      no: '05',
      title: lang === 'zh' ? '真的运行一遍' : 'Run it for real',
      note: lang === 'zh'
        ? '在浏览器里点、拖、切换、返回；检查键盘、390px、减少动态和加载失败。构建通过不等于设计成立。'
        : 'Click, drag, switch and go back in a browser; check keyboard, 390px, reduced motion and failed loads. A green build is not a design pass.',
    },
  ];

  const notes = [
    {
      kicker: lang === 'zh' ? '01 / 一族十件' : '01 / One family, ten editions',
      title: lang === 'zh' ? '一个族，五种行为，两种材质。' : 'One family, five behaviours, two materials.',
      body: lang === 'zh'
        ? '按钮不是十个颜色，而是实心、描边、磁吸、长按、分裂五种行为；每种行为再落在纸面与群青两种材质上。族内共享结构，版本之间只改变真正需要改变的部分。'
        : 'A button is not ten colours; it is five behaviours (solid, outline, magnetic, hold, split), each in two materials (paper and signal). The family shares structure; editions change only what must change.',
    },
    {
      kicker: lang === 'zh' ? '02 / 一份数据' : '02 / One manifest',
      title: lang === 'zh' ? '球体、列表和详情读同一份数据。' : 'Sphere, list and detail read one manifest.',
      body: lang === 'zh'
        ? '每件作品只有一条记录：来源、类别、行为、材质、缩略图、预览地址和许可证。球体从同一份数据抽样，图鉴按它筛选，详情页按它加载组件。'
        : 'Each work is one record: source, category, behaviour, material, thumbnail, preview URL and license. The sphere samples it, the atlas filters it, and the detail page loads from it.',
    },
    {
      kicker: lang === 'zh' ? '03 / 来源重写' : '03 / Rewriting sources',
      title: lang === 'zh' ? '保留署名，改的是可用性。' : 'Keep the credit; change the usability.',
      body: lang === 'zh'
        ? '来源作品在独立 iframe 中运行，颜色、字体和间距被重新安置，键盘路径、减少动态和窄屏逐件补齐。库名、许可证和原件链接仍然留在页面上。'
        : 'Source works run in isolated iframes with recoloured type and spacing, plus keyboard paths, reduced motion and narrow-screen checks. Library, license and original links stay visible.',
    },
    {
      kicker: lang === 'zh' ? '04 / 已知边界' : '04 / Known limits',
      title: lang === 'zh' ? '没做到的事也写清楚。' : 'What is not done, stated plainly.',
      body: lang === 'zh'
        ? `${65 - families} 个计划族尚未实现；部分来源组件的键盘和读屏路径仍需复查；性能结论来自本机浏览器，不代表所有设备。`
        : `${65 - families} planned families are not built yet; some source components still need keyboard and screen-reader review; performance findings come from this machine, not every device.`,
    },
  ];

  return (
    <div className="site">
      <Header />
      <main>
        <section className={styles.intro}>
          <div className="wrap">
            <div className={styles.introTop}>
              <span className="eyebrow">{lang === 'zh' ? '方法 / crafted-design + engineering-practice' : 'Method / crafted-design + engineering-practice'}</span>
              <span className="eyebrow">2026 / SHANGHAI</span>
            </div>
            <div className={styles.introGrid}>
              <h1 className={styles.title}>{lang === 'zh' ? <>先做对象，<br />再做页面<span>。</span></> : <>Object first,<br />page second<span>.</span></>}</h1>
              <div className={styles.introCopy}>
                <p>{lang === 'zh'
                  ? '每一件作品都先回答一个具体问题：按下时发生什么、第一眼该看见什么、离开之后还能不能回来。页面只是把这些答案排在一起。'
                  : 'Every work answers a concrete question first: what happens on press, what should be seen first, and whether you can return after leaving. The page only arranges those answers.'}</p>
                <div className={styles.counts}>
                  <span><b>{families}</b>{lang === 'zh' ? ' 个族已上线' : ' families shipped'}</span>
                  <span><b>{formatCount(specimenMeta.crafted)}</b>{lang === 'zh' ? ' 件手作' : ' crafted'}</span>
                  <span><b>{formatCount(specimenMeta.source)}</b>{lang === 'zh' ? ' 件重写' : ' rewritten'}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.process}>
          <div className="wrap">
            <div className={styles.processHead}>
              <span className="eyebrow">{lang === 'zh' ? '五步，不是一条流水线' : 'Five moves, not a pipeline'}</span>
              <span className="eyebrow">{lang === 'zh' ? '从用途到运行' : 'From purpose to runtime'}</span>
            </div>
            <div className={styles.processList}>
              {process.map((item) => (
                <div className={styles.processItem} key={item.no}>
                  <span>{item.no}</span>
                  <b>{item.title}</b>
                  <p>{item.note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.body}>
          <div className="wrap">
            <div className={styles.bodyGrid}>
              {notes.map((note) => (
                <article key={note.kicker}>
                  <span className="eyebrow">{note.kicker}</span>
                  <h2>{note.title}</h2>
                  <p>{note.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.open}>
          <div className="wrap">
            <div>
              <span className="eyebrow">{lang === 'zh' ? '仓库里还有更多' : 'More in the repository'}</span>
              <h2>{lang === 'zh' ? '方法在代码和记录里。' : 'The method lives in code and notes.'}</h2>
            </div>
            <div className={styles.openLinks}>
              <a className="btn" href="https://github.com/Miyan0Shiho/crafted-atlas" target="_blank" rel="noreferrer">GitHub ↗</a>
              <a className="link-arrow" href="https://github.com/Miyan0Shiho/crafted-atlas#readme" target="_blank" rel="noreferrer">{lang === 'zh' ? '读 README' : 'Read the README'} <span aria-hidden="true">→</span></a>
              <Link className="link-arrow" to="/sources">{lang === 'zh' ? '来源与许可证' : 'Sources and licenses'} <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}