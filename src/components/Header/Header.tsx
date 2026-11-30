import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import styles from './Header.module.css';

type HeaderProps = { variant?: 'hero' | 'page' };

const NAV = [
  { to: '/atlas', label: 'Atlas', zh: '图鉴' },
  { to: '/route', label: 'Route', zh: '路径' },
  { to: '/sources', label: 'Sources', zh: '来源' },
  { to: '/about', label: 'Method', zh: '方法' },
];

export function Header({ variant = 'page' }: HeaderProps) {
  const [open, setOpen] = useState(false);
  return (
    <header className={`${styles.header} ${variant === 'hero' ? styles.hero : styles.page}`}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand} aria-label="CRAFTED ATLAS 首页" onClick={() => setOpen(false)}>
          <span className={styles.mark} aria-hidden="true">
            <svg viewBox="0 0 32 32" width="26" height="26" fill="none">
              <circle cx="16" cy="16" r="10" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="16" cy="6" r="3" fill="#1f33ff" />
              <path d="M5 22h22" stroke="currentColor" strokeWidth="1" opacity="0.5" />
            </svg>
          </span>
          <span className={styles.brandText}>
            <b>CRAFTED ATLAS</b>
            <small>界面行为图鉴 / VOL. 01</small>
          </span>
        </Link>

        <nav className={`${styles.nav} ${open ? styles.navOpen : ''}`} aria-label="主导航">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
            >
              <span>{item.label}</span>
              <small>{item.zh}</small>
            </NavLink>
          ))}
          <a className={styles.navItem} href="https://github.com/Miyan0Shiho/crafted-atlas" target="_blank" rel="noreferrer">
            <span>GitHub</span><small>↗</small>
          </a>
        </nav>

        <div className={styles.actions}>
          <Link to="/atlas?focus=search" className={styles.search} aria-label="打开图鉴搜索">
            <span>SEARCH</span>
            <kbd>⌘K</kbd>
          </Link>
          <button
            type="button"
            className={styles.menu}
            aria-expanded={open}
            aria-label={open ? '关闭菜单' : '打开菜单'}
            onClick={() => setOpen((value) => !value)}
          >
            <span /><span />
          </button>
        </div>
      </div>
    </header>
  );
}
