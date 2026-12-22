/**
 * Static About-page content: the product tagline and the third-party components
 * with their licenses. Shown read-only on the About page so users can see what
 * the app is built on; FFmpeg's GPL build carries obligations recorded under
 * LICENSES/ (see the release checklist).
 */
export const APP_TAGLINE = 'Record • Edit • Share';

export const CREDITS = Object.freeze([
  { name: 'Electron', license: 'MIT' },
  { name: 'React', license: 'MIT' },
  { name: 'FFmpeg (GPL build)', license: 'GPL-3.0 — notices in LICENSES/' },
  { name: 'better-sqlite3', license: 'MIT' },
  { name: 'zustand', license: 'MIT' },
  { name: 'zod', license: 'MIT' },
  { name: 'lucide-react', license: 'ISC' },
]);
