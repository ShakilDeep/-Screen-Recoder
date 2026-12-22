/**
 * Theme switch button in the top bar. Reads and toggles the theme in the shared
 * UI store; the icon previews the theme the click will switch to.
 */
import { Sun, Moon } from 'lucide-react';
import { useUiStore } from '../store/uiStore.js';

export default function ThemeToggle() {
  const theme = useUiStore((s) => s.theme);
  const toggleTheme = useUiStore((s) => s.toggleTheme);
  const Icon = theme === 'light' ? Moon : Sun;

  return (
    <button className="iconbtn" onClick={toggleTheme} title="Toggle theme" aria-label="Toggle theme">
      <Icon size={18} />
    </button>
  );
}
