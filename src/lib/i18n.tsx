import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export type Lang = 'zh' | 'en';

type I18nValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggle: () => void;
  t: (zh: string, en: string) => string;
};

const I18nContext = createContext<I18nValue | null>(null);
const STORAGE_KEY = 'crafted-atlas:lang';

function initialLang(): Lang {
  if (typeof window === 'undefined') return 'zh';
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === 'zh' || stored === 'en') return stored;
  return navigator.language?.toLowerCase().startsWith('zh') ? 'zh' : 'zh';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage can be unavailable in private mode */
    }
  }, []);

  const toggle = useCallback(() => setLang(lang === 'zh' ? 'en' : 'zh'), [lang, setLang]);

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  }, [lang]);

  const value = useMemo<I18nValue>(
    () => ({ lang, setLang, toggle, t: (zh, en) => (lang === 'zh' ? zh : en) }),
    [lang, setLang, toggle],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside I18nProvider');
  return value;
}

export function navItems(lang: Lang) {
  return [
    { to: '/atlas', label: lang === 'zh' ? '图鉴' : 'Atlas' },
    { to: '/route', label: lang === 'zh' ? '路径' : 'Route' },
    { to: '/sources', label: lang === 'zh' ? '来源' : 'Sources' },
    { to: '/about', label: lang === 'zh' ? '方法' : 'Method' },
  ];
}
