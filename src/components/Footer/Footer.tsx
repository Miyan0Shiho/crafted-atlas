import { Link } from 'react-router-dom';
import { formatCount, specimenMeta } from '../../lib/specimens';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <Link to="/" className={styles.brand}>
          <span className={styles.mark} aria-hidden="true">◐</span>
          <b>CRAFTED ATLAS</b>
        </Link>
        <p className={styles.note}>
          {formatCount(specimenMeta.total)} 件界面标本 · {formatCount(specimenMeta.crafted)} 件手作版本 · {formatCount(specimenMeta.source)} 件重写来源
          <br />
          A field guide to interfaces that answer.
        </p>
        <nav className={styles.links} aria-label="页脚导航">
          <Link to="/atlas">Atlas</Link>
          <Link to="/route">Route</Link>
          <Link to="/sources">Sources</Link>
          <Link to="/about">Method</Link>
          <a href="https://github.com/Miyan0Shiho/crafted-atlas" target="_blank" rel="noreferrer">GitHub ↗</a>
        </nav>
      </div>
      <div className={styles.rule} />
      <div className={styles.bottom}>
        <span>© 2026 刘旻轩 / Miyan0Shiho</span>
        <span>MIT · 第三方来源保留原许可证</span>
        <span>Built with crafted-design + engineering-practice</span>
      </div>
    </footer>
  );
}
