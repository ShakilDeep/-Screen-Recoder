/**
 * Renderer self-test routine for the screenshot milestone (plan 5.4). Captures
 * one real full-screen screenshot through the production IPC path, saving it to
 * the configured folder, and logs a SELFTEST line with the file and dimensions
 * so the main harness can confirm a genuine image was written.
 */
export async function runShot(setStatus) {
  try {
    const settings = await window.shakil.settings.getAll();
    const res = await window.shakil.screenshot.capture({
      mode: 'fullscreen',
      format: 'png',
      savePath: settings.savePath,
    });
    if (res.ok && res.screenshot) {
      console.log(`SELFTEST PASS screenshot: ${res.screenshot.filePath} ${res.screenshot.width}x${res.screenshot.height}`);
      setStatus(`done: ${res.screenshot.filePath}`);
    } else {
      console.log(`SELFTEST FAIL screenshot: ${res.error ?? 'no file produced'}`);
      setStatus('fail');
    }
  } catch (err) {
    console.log(`SELFTEST FAIL screenshot: ${err.message}`);
    setStatus('fail');
  }
}
