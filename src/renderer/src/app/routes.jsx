/**
 * Route registry for the shell: the sidebar navigation list and the mapping
 * from every route id to its page component. Every target is a working page;
 * More Options opens the settings, where advanced options live.
 */
import { Home, Folder, Wrench, Settings, Info } from 'lucide-react';
import HomePage from '../pages/HomePage.jsx';
import AboutPage from '../pages/AboutPage.jsx';
import SettingsPage from '../pages/SettingsPage.jsx';
import RecorderPage from '../pages/RecorderPage.jsx';
import AudioRecorderPage from '../pages/AudioRecorderPage.jsx';
import WebcamRecorderPage from '../pages/WebcamRecorderPage.jsx';
import ScreenWebcamRecorderPage from '../pages/ScreenWebcamRecorderPage.jsx';
import ScreenshotPage from '../pages/ScreenshotPage.jsx';
import LibraryPage from '../pages/LibraryPage.jsx';
import ToolsPage from '../pages/ToolsPage.jsx';

export const NAV = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'library', label: 'Library', icon: Folder },
  { id: 'tools', label: 'Tools', icon: Wrench },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'about', label: 'About', icon: Info },
];

const screenPage = () => <RecorderPage title="Screen Recorder" />;
const regionPage = () => <RecorderPage title="Custom Region" />;

const PAGES = {
  home: HomePage,
  about: AboutPage,
  settings: SettingsPage,
  library: LibraryPage,
  screen: screenPage,
  region: regionPage,
  tools: ToolsPage,
  audio: AudioRecorderPage,
  webcam: WebcamRecorderPage,
  'screen-webcam': ScreenWebcamRecorderPage,
  screenshot: ScreenshotPage,
  more: SettingsPage,
};

export function resolvePage(route) {
  return PAGES[route] ?? PAGES.home;
}
