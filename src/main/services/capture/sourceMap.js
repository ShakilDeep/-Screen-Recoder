/**
 * Pure helpers that correlate desktopCapturer sources with Electron displays
 * and compute per-source geometry. Extracted so mixed-DPI and
 * display-removed scenarios can be unit-tested without a real second monitor.
 */
export function mapScreen(source, displays, primaryId) {
  const display = displays.find((d) => String(d.id) === source.display_id) ?? displays[0];
  const scaleFactor = display?.scaleFactor ?? 1;
  const bounds = display?.bounds ?? { width: 0, height: 0 };
  return {
    id: source.id,
    name: source.name || 'Display',
    kind: 'screen',
    displayId: String(display?.id ?? ''),
    width: Math.round(bounds.width * scaleFactor),
    height: Math.round(bounds.height * scaleFactor),
    scaleFactor,
    primary: String(display?.id ?? '') === primaryId,
    thumbnail: source.thumbnail?.toDataURL?.() ?? '',
  };
}

export function mapWindow(source) {
  const size = source.thumbnail?.getSize?.() ?? { width: 0, height: 0 };
  return {
    id: source.id,
    name: source.name ?? '',
    kind: 'window',
    width: size.width,
    height: size.height,
    thumbnail: source.thumbnail?.toDataURL?.() ?? '',
  };
}

export function splitScreenAndWindow(sources, displays, primaryId) {
  const screens = sources.filter((s) => s.id.startsWith('screen')).map((s) => mapScreen(s, displays, primaryId));
  const windows = sources.filter((s) => s.id.startsWith('window')).map(mapWindow).filter((w) => w.name.length > 0);
  return { displays: screens, windows };
}
