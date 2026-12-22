/**
 * Unit tests for the mixed-DPI and display-removed code paths in the pure
 * display mapper. The real-hardware robustness test for a second monitor needs
 * two displays; this test drives mapScreen / splitScreenAndWindow with
 * simulated inputs so the mixed-DPI math and dropped-display paths run.
 */
import assert from 'node:assert/strict';
import { mapScreen, splitScreenAndWindow } from '../../src/main/services/capture/sourceMap.js';

function fakeThumb(w, h) {
  return { getSize: () => ({ width: w, height: h }), toDataURL: () => `data:,${w}x${h}` };
}

function fakeScreenSource(id, name, displayId, thumb = fakeThumb(320, 180)) {
  return { id, name, display_id: displayId, thumbnail: thumb };
}

function fakeWindowSource(id, name, w = 800, h = 600) {
  return { id, name, thumbnail: fakeThumb(w, h) };
}

const d1 = { id: 2779098405, bounds: { x: 0, y: 0, width: 1920, height: 1080 }, scaleFactor: 1.0 };
const d2 = { id: 2528732444, bounds: { x: 1920, y: 0, width: 2560, height: 1440 }, scaleFactor: 1.5 };
const d3 = { id: 1915845920, bounds: { x: 0, y: 0, width: 3840, height: 2160 }, scaleFactor: 2.0 };

(function mixedDpiTwoMonitors() {
  const sources = [
    fakeScreenSource('screen:1:0', 'Entire screen', String(d1.id)),
    fakeScreenSource('screen:2:0', 'Entire screen', String(d2.id)),
  ];
  const { displays } = splitScreenAndWindow(sources, [d1, d2], String(d1.id));

  assert.equal(displays.length, 2, 'both displays emitted');

  const p = displays.find((d) => d.displayId === String(d1.id));
  assert.equal(p.primary, true, 'display 1 is primary');
  assert.equal(p.scaleFactor, 1.0);
  assert.equal(p.width, 1920);
  assert.equal(p.height, 1080);

  const s = displays.find((d) => d.displayId === String(d2.id));
  assert.equal(s.primary, false, 'display 2 is secondary');
  assert.equal(s.scaleFactor, 1.5, 'secondary display reports its own scale factor');
  assert.equal(s.width, Math.round(2560 * 1.5), 'secondary width multiplied by its own scaleFactor');
  assert.equal(s.height, Math.round(1440 * 1.5), 'secondary height multiplied by its own scaleFactor');
})();

(function mixedDpiPrimaryHighSecondaryLow() {
  const hi = { ...d3, id: 111 };
  const lo = { ...d1, id: 222 };
  const sources = [
    fakeScreenSource('screen:3:0', 'Entire screen', String(hi.id)),
    fakeScreenSource('screen:4:0', 'Entire screen', String(lo.id)),
  ];
  const { displays } = splitScreenAndWindow(sources, [hi, lo], String(hi.id));
  const highDpi = displays.find((d) => d.displayId === '111');
  const lowDpi = displays.find((d) => d.displayId === '222');

  assert.equal(highDpi.scaleFactor, 2.0);
  assert.equal(highDpi.width, 7680, '4K display 2x scale → 7680');
  assert.equal(lowDpi.scaleFactor, 1.0);
  assert.equal(lowDpi.width, 1920, 'co-connected 1080p display keeps its own scale');
  assert.notEqual(highDpi.scaleFactor, lowDpi.scaleFactor, 'scale factors do not bleed across displays');
})();

(function displayDisappearsFromEnumeration() {
  const beforeSources = [
    fakeScreenSource('screen:1:0', 'Entire screen', String(d1.id)),
    fakeScreenSource('screen:2:0', 'Entire screen', String(d2.id)),
  ];
  const before = splitScreenAndWindow(beforeSources, [d1, d2], String(d1.id));
  assert.equal(before.displays.length, 2, 'two displays listed before disconnect');

  const afterSources = [fakeScreenSource('screen:1:0', 'Entire screen', String(d1.id))];
  const after = splitScreenAndWindow(afterSources, [d1], String(d1.id));
  assert.equal(after.displays.length, 1, 'only the remaining display is listed after disconnect');
  assert.equal(after.displays[0].displayId, String(d1.id), 'surviving display is the primary');
})();

(function orphanedSourceFallsBackSafely() {
  const sources = [fakeScreenSource('screen:9:0', 'Entire screen', '99999')];
  const { displays } = splitScreenAndWindow(sources, [d1], String(d1.id));
  assert.equal(displays.length, 1, 'orphaned source still mapped (falls back to first display)');
  assert.equal(displays[0].width, 1920, 'fallback uses first display bounds');
})();

(function reconnectAddsDisplayBack() {
  const after = splitScreenAndWindow([fakeScreenSource('screen:1:0', 'Entire screen', String(d1.id))], [d1], String(d1.id));
  assert.equal(after.displays.length, 1, 'start with primary alone');

  const reconnected = splitScreenAndWindow(
    [fakeScreenSource('screen:1:0', 'Entire screen', String(d1.id)), fakeScreenSource('screen:2:0', 'Entire screen', String(d2.id))],
    [d1, d2],
    String(d1.id),
  );
  assert.equal(reconnected.displays.length, 2, 'reconnected display appears in next enumeration');
})();

(function windowsSurviveDisplayRemoval() {
  const sources = [
    fakeScreenSource('screen:1:0', 'Entire screen', String(d1.id)),
    fakeWindowSource('window:42:0', 'Shakil Screen Recoder'),
    fakeWindowSource('window:43:0', ''),
  ];
  const result = splitScreenAndWindow(sources, [d1], String(d1.id));
  assert.equal(result.windows.length, 1, 'untitled windows are dropped');
  assert.equal(result.windows[0].name, 'Shakil Screen Recoder');
})();

(function emptyDisplayListNoCrash() {
  const sources = [fakeScreenSource('screen:1:0', 'Entire screen', '0')];
  assert.doesNotThrow(() => mapScreen(sources[0], [], ''), 'empty display list does not throw');
})();

console.log('PASS sourceMap.test.mjs (mixed-DPI, display-disconnect, reconnect)');
