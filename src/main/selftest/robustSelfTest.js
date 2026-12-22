/**
 * Entry for the Milestone 7 robustness self-tests. SHAKIL_SELFTEST_SCENARIO
 * names one scenario, run against an isolated data folder so the user's library
 * and settings are never touched. Prints PASS or FAIL and exits.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { app } from 'electron';
import { writeSetting } from '../services/settingsService.js';
import { openApp } from './robust/driver.js';
import * as live from './robust/liveScenarios.js';
import * as failure from './robust/failureScenarios.js';
import * as capture from './robust/captureScenarios.js';
import * as secure from './robust/securityScenario.js';
import * as devices from './robust/deviceScenarios.js';
import * as features from './robust/featureScenarios.js';
import * as pages from './robust/pageScenarios.js';
import * as options from './robust/settingsScenarios.js';
import * as system from './robust/systemScenarios.js';
import * as tray from './robust/trayScenarios.js';
import * as starts from './robust/startScenarios.js';
import * as screens from './robust/screenScenarios.js';

const SCENARIOS = { ...live, ...failure, ...capture, ...secure, ...screens, ...devices, ...features, ...pages, ...options, ...system, ...tray, ...starts };

export async function runRobustSelfTest() {
  const name = process.env.SHAKIL_SELFTEST_SCENARIO;
  try {
    if (!process.env.SHAKIL_SELFTEST_DATA) throw new Error('set SHAKIL_SELFTEST_DATA to an isolated folder');
    const output = join(app.getPath('userData'), 'output');
    if (name !== 'afterCrash') {
      mkdirSync(output, { recursive: true });
      writeSetting('savePath', output);
      writeSetting('showCountdown', 'false');
    }
    const context = name === 'afterCrash' ? null : await openApp();
    const summary = await SCENARIOS[name](context);
    console.log(`SELFTEST PASS ${name}: ${summary}`);
    app.exit(0);
  } catch (err) {
    console.log(`SELFTEST FAIL ${name}: ${err.message}`);
    app.exit(1);
  }
}
