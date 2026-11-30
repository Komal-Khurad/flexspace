import { useContext } from 'react';
import { Moon, Sun } from 'lucide-react';
import ThemeContext from './ThemeContext';

export default function ThemeToggle({ className = '' }) {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('ThemeToggle must be used within a ThemeProvider');
  }
  const { theme, toggleTheme } = context;
  const nextTheme = theme === 'dark' ? 'light' : 'dark';
  const Icon = theme === 'dark' ? Sun : Moon;

  return (
    <button
      type="button"
      aria-label={`Switch to ${nextTheme} mode`}
      aria-pressed={theme === 'dark'}
      title={`Switch to ${nextTheme} mode`}
      onClick={toggleTheme}
      className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-300 ${className}`}
    >
      <Icon className="size-4" aria-hidden="true" />
    </button>
  );
}
