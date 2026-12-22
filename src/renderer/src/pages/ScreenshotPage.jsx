/**
 * Screenshot page (spec §5.1). Captures a real screen image in the chosen mode
 * (full screen, a selected monitor, a window, or a dragged region), saves it in
 * the chosen format to the chosen folder or copies it to the clipboard, and
 * previews the result. Works while a recording is in progress.
 */
import { useEffect, useState } from 'react';
import { Camera, Clipboard, Crop, XCircle } from 'lucide-react';
import { useScreenshotStore } from '../store/screenshotStore.js';
import SourceSelector from '../components/recording/SourceSelector.jsx';
import ScreenshotModeBar from '../components/screenshot/ScreenshotModeBar.jsx';
import ScreenshotPreview from '../components/screenshot/ScreenshotPreview.jsx';

export default function ScreenshotPage() {
  const { mode, format, region, selectedSourceId, savePath, busy } = useScreenshotStore();
  const s = useScreenshotStore.getState();
  const [sources, setSources] = useState({ displays: [], windows: [] });

  useEffect(() => {
    window.shakil.capture.listSources().then((list) => {
      setSources(list);
      if (!selectedSourceId && list.displays[0]) s.selectSource(list.displays[0].id);
    });
    window.shakil.settings.getAll().then((cfg) => s.setSavePath(cfg.savePath || ''));
  }, []);

  const offered = mode === 'window' ? sources.windows : sources.displays;
  const selected = offered.find((x) => x.id === selectedSourceId) ?? (mode === 'window' ? null : offered[0] ?? null);
  const needsSource = mode === 'window' || mode === 'display' || mode === 'region';
  const shown = mode === 'window' ? { displays: [], windows: sources.windows } : { displays: sources.displays, windows: [] };
  const ready = mode === 'fullscreen' || (mode === 'region' ? Boolean(region) : Boolean(selected));

  const options = (clipboardOnly) => ({
    mode, format, clipboardOnly, toClipboard: false,
    savePath: clipboardOnly ? undefined : savePath,
    sourceId: mode === 'window' ? selected?.id : undefined,
    displayId: mode === 'display' || mode === 'region' ? selected?.displayId || undefined : undefined,
    region: mode === 'region' ? region || undefined : undefined,
  });

  const capture = async (clipboardOnly) => {
    s.setBusy(true);
    const res = await window.shakil.screenshot
      .capture(options(clipboardOnly))
      .catch((err) => ({ ok: false, screenshot: null, copiedToClipboard: false, error: err.message }));
    s.setResult({ lastShot: res.screenshot, copied: res.copiedToClipboard, error: res.ok ? null : res.error });
  };

  const pickRegion = async () => {
    const res = await window.shakil.capture.selectRegion(selected?.displayId);
    if (!res.canceled && res.region) s.setRegion(res.region);
  };

  const changeFolder = async () => {
    const res = await window.shakil.settings.chooseSaveDir();
    if (!res.canceled && res.path) s.setSavePath(res.path);
  };

  return (
    <div className="recorder">
      <h2>Screenshot</h2>
      <ScreenshotModeBar onChangeFolder={changeFolder} disabled={busy} />
      {needsSource && (
        <SourceSelector sources={shown} selectedId={selected?.id} onSelect={(src) => s.selectSource(src.id)} />
      )}
      {mode === 'region' && (
        <div className="recorder__region">
          <button className="btn" onClick={pickRegion} disabled={busy}>
            <Crop size={16} /> Select Region
          </button>
          {region && (
            <span className="recorder__chip">
              {region.width}×{region.height}
              <button className="recorder__chipx" onClick={() => s.setRegion(null)} aria-label="Clear region">
                <XCircle size={14} />
              </button>
            </span>
          )}
        </div>
      )}
      <div className="shotactions">
        <button className="btn btn--record" onClick={() => capture(false)} disabled={!ready || !savePath || busy}>
          <Camera size={16} /> {busy ? 'Capturing…' : 'Capture'}
        </button>
        <button className="btn" onClick={() => capture(true)} disabled={!ready || busy}>
          <Clipboard size={16} /> Copy to clipboard
        </button>
      </div>
      <ScreenshotPreview />
    </div>
  );
}
