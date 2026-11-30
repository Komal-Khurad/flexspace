import { useEffect, useLayoutEffect, useState } from 'react';
import ThemeContext from './ThemeContext';

const THEME_STORAGE_KEY = 'flexspace_theme';

function getStoredTheme() {
  const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  return storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : null;
}

function getSystemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => getStoredTheme() || getSystemTheme());
  const [followsSystem, setFollowsSystem] = useState(() => getStoredTheme() === null);

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    if (!followsSystem) return undefined;

    const systemPreference = window.matchMedia('(prefers-color-scheme: dark)');
    const syncTheme = (event) => setTheme(event.matches ? 'dark' : 'light');

    syncTheme(systemPreference);
    systemPreference.addEventListener('change', syncTheme);
    return () => systemPreference.removeEventListener('change', syncTheme);
  }, [followsSystem]);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    setFollowsSystem(false);
    setTheme(nextTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
