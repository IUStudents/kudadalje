import { useEffect, useState } from 'react';
import IconButton from '../ui/IconButton';
import IconMoon from '../icons/IconMoon';
import IconSun from '../icons/IconSun';

type Theme = 'light' | 'dark';
const STORAGE_KEY = 'kudadalje-theme';

export default function ThemeSwitcher() {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const initial: Theme = stored === 'dark' ? 'dark' : 'light';
    setTheme(initial);
    document.documentElement.classList.toggle('dark', initial === 'dark');
  }, []);

  const toggleTheme = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    localStorage.setItem(STORAGE_KEY, next);
  };

  return (
    <IconButton aria-label="Toggle theme" onClick={toggleTheme} variant="plain">
      {theme === 'light' ? <IconMoon className="size-6" /> : <IconSun className="size-6" />}
    </IconButton>
  );
}
