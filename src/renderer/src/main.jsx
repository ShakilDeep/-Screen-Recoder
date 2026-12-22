/**
 * Renderer entry point. Mounts the root React tree into the document. The full
 * application shell (navigation, pages, store) is built in milestone 1.4; this
 * bootstrap only proves the renderer process and React runtime are live.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import ControlPanelView from './views/ControlPanelView.jsx';
import RegionOverlayView from './views/RegionOverlayView.jsx';
import SelfTestView from './views/SelfTestView.jsx';
import './styles/index.css';

const view = new URLSearchParams(window.location.search).get('view');
const Root =
  view === 'control' ? ControlPanelView
  : view === 'region' ? RegionOverlayView
  : view === 'selftest' ? SelfTestView
  : App;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
