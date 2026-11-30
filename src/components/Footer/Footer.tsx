import { Link } from 'react-router-dom';
import { formatCount, specimenMeta } from '../../lib/meta';
import { navItems, useI18n } from '../../lib/i18n';
import styles from './Footer.module.css';

export function Footer() {
  const { lang } = useI18n();
  const items = navItems(lang);
  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <Link to="/" className={styles.brand}>
          <span className={styles.mark} aria-hidden="true">
            <svg viewBox="0 0 32 32" width="26" height="26" fill="none">
              <circle cx="16" cy="16" r="10.5" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="16" cy="5.5" r="3" fill="#2b3dff" />
            </svg>
          </span>
          <b>CRAFTED ATLAS</b>
        </Link>
        <p className={styles.note}>
          {lang === 'zh'
            ? `${formatCount(specimenMeta.total)} 件可运行的界面标本：${formatCount(specimenMeta.crafted)} 件原创手作，${formatCount(specimenMeta.source)} 件重写的开源组件。`
            : `${formatCount(specimenMeta.total)} runnable interface specimens: ${formatCount(specimenMeta.crafted)} crafted editions and ${formatCount(specimenMeta.source)} rewritten open-source components.`}
          <br />
          {lang === 'zh' ? '看它怎么回应，而不只是长什么样。' : 'See how it answers, not only how it looks.'}
        </p>
        <nav className={styles.links} aria-label={lang === 'zh' ? '页脚导航' : 'Footer navigation'}>
          {items.map((item) => <Link key={item.to} to={item.to}>{item.label}</Link>)}
          <a href="https://github.com/Miyan0Shiho/crafted-atlas" target="_blank" rel="noreferrer">GitHub ↗</a>
        </nav>
      </div>
      <div className={styles.rule} />
      <div className={styles.bottom}>
        <span>© 2026 刘旻轩 / Miyan0Shiho</span>
        <span>{lang === 'zh' ? 'MIT · 第三方来源保留原许可证' : 'MIT · third-party sources keep their licenses'}</span>
        <span>{lang === 'zh' ? '设计方法：crafted-design' : 'Design method: crafted-design'}</span>
      </div>
    </footer>
  );
}