/**
 * Automated audio device-discovery self-test (plan 3.1). Env-gated: loads the
 * app renderer, applies the media permission policy, runs the real enumerate
 * script, normalizes the result, writes it to the result file and exits. Proves
 * genuine device enumeration end to end without a recording. Test harness only.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { app, BrowserWindow } from 'electron';
import { hardenWebContents } from '../security/navigation.js';
import { applyMediaPermissions } from '../security/permissions.js';
import { splitAudioDevices } from '../services/audio/mapDevices.js';
import { ENUMERATE_AUDIO_DEVICES } from '../services/audio/enumerateScript.js';
import { ENUMERATE_CAMERA_DEVICES } from '../services/camera/enumerateScript.js';
import { listRenderEndpoints, wasapiAvailable } from '../services/audio/wasapiHelper.js';

export async function runAudioDeviceSelfTest() {
  const outPath = process.env.SHAKIL_SELFTEST_OUT || '';
  applyMediaPermissions();
  const window = createWindow();
  await new Promise((resolve) => window.webContents.once('did-finish-load', resolve));

  let result;
  try {
    const raw = await window.webContents.executeJavaScript(ENUMERATE_AUDIO_DEVICES, true);
    const { outputs, inputs } = splitAudioDevices(raw);
    const nativeEndpoints = await listRenderEndpoints();
    const cameras = await window.webContents.executeJavaScript(ENUMERATE_CAMERA_DEVICES, true);
    result = {
      ok: outputs.length + inputs.length > 0,
      outputs,
      inputs,
      cameras,
      wasapiAvailable: wasapiAvailable(),
      nativeEndpoints,
      error: null,
    };
  } catch (err) {
    result = { ok: false, outputs: [], inputs: [], error: err.message };
  }

  if (outPath) writeFileSync(outPath, JSON.stringify(result, null, 2));
  console.log(
    result.ok
      ? `SELFTEST PASS audiodevices: ${result.outputs.length} output / ${result.inputs.length} input / ${result.cameras?.length ?? 0} camera`
      : `SELFTEST FAIL audiodevices: ${result.error || 'no devices enumerated'}`,
  );
  app.exit(result.ok ? 0 : 1);
}

function createWindow() {
  const base = app.getAppPath();
  const window = new BrowserWindow({
    width: 600,
    height: 400,
    show: false,
    webPreferences: {
      preload: join(base, 'out', 'preload', 'index.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  hardenWebContents(window.webContents);
  window.loadFile(join(base, 'out', 'renderer', 'index.html'), {
    search: 'view=selftest&mode=audiodevices',
  });
  return window;
}
