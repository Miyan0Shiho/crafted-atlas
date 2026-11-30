import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { navItems, useI18n } from '../../lib/i18n';
import styles from './Header.module.css';

type HeaderProps = { variant?: 'hero' | 'page' };

export function Header({ variant = 'page' }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const { lang, setLang } = useI18n();
  const location = useLocation();
  const items = navItems(lang);

  useEffect(() => { setOpen(false); }, [location.pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header className={`${styles.header} ${variant === 'hero' ? styles.hero : styles.page}`}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand} aria-label={lang === 'zh' ? 'CRAFTED ATLAS 首页' : 'CRAFTED ATLAS home'}>
          <span className={styles.mark} aria-hidden="true">
            <svg viewBox="0 0 32 32" width="30" height="30" fill="none">
              <circle cx="16" cy="16" r="10.5" stroke="currentColor" strokeWidth="1.2" opacity="0.85" />
              <circle cx="16" cy="5.5" r="3.1" fill="#2b3dff" />
              <path d="M4.5 22.5h23" stroke="currentColor" strokeWidth="0.8" opacity="0.35" />
            </svg>
          </span>
          <span className={styles.brandText}>
            <b>CRAFTED ATLAS</b>
            <small>{lang === 'zh' ? '界面行为图鉴' : 'A field guide to interfaces'}</small>
          </span>
        </Link>

        <nav className={`${styles.nav} ${open ? styles.navOpen : ''}`} aria-label={lang === 'zh' ? '主导航' : 'Main navigation'}>
          <div className={styles.navMain}>
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
            <a className={styles.navItem} href="https://github.com/Miyan0Shiho/crafted-atlas" target="_blank" rel="noreferrer">
              GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className={styles.mobileFoot}>
            <Link to="/atlas?focus=search" onClick={() => setOpen(false)} className={styles.mobileSearch}>
              {lang === 'zh' ? '搜索标本' : 'Search specimens'} <span aria-hidden="true">⌕</span>
            </Link>
            <span>{lang === 'zh' ? '1,069 件可运行标本' : '1,069 runnable specimens'}</span>
          </div>
        </nav>

        <div className={styles.actions}>
          <Link to="/atlas?focus=search" className={styles.search} aria-label={lang === 'zh' ? '搜索标本' : 'Search specimens'}>
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="7" cy="7" r="4.6" stroke="currentColor" strokeWidth="1.2" />
              <path d="m10.6 10.6 3.2 3.2" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            <span>{lang === 'zh' ? '搜索' : 'Search'}</span>
          </Link>
          <div className={styles.lang} role="group" aria-label={lang === 'zh' ? '切换语言' : 'Switch language'}>
            <button type="button" aria-pressed={lang === 'zh'} onClick={() => setLang('zh')}>中</button>
            <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
          </div>
          <button
            type="button"
            className={styles.menu}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? (lang === 'zh' ? '关闭菜单' : 'Close menu') : (lang === 'zh' ? '打开菜单' : 'Open menu')}
            onClick={() => setOpen((value) => !value)}
          >
            <span className={open ? styles.menuOpen : ''} /><span className={open ? styles.menuOpen : ''} />
          </button>
        </div>
      </div>
    </header>
  );
}