/**
 * Electron main entry for Shakil Screen Recoder. Enforces a single running
 * instance, creates the hardened main window when the app is ready, focuses the
 * existing window on a second launch, and manages platform window lifecycle.
 */
import { app, BrowserWindow } from 'electron';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { createMainWindow } from './windows/mainWindow.js';
import { applyMediaPermissions } from './security/permissions.js';
import { registerDisplayMediaHandler } from './services/capture/displayMedia.js';
import { registerIpcHandlers } from './ipc/registerIpc.js';
import { initializeDatabase, closeDatabase } from './database/index.js';
import { shutdownRecording } from './services/recording/manager.js';
import { getSettings } from './services/settingsService.js';
import { applyAllSettingEffects } from './services/settingsEffects.js';
import { destroyTray } from './services/tray.js';
import { watchPowerEvents } from './services/recording/guards.js';
import { failInterruptedJobs } from './database/repositories/exportJobsRepo.js';

const testData = process.env.SHAKIL_SELFTEST && process.env.SHAKIL_SELFTEST_DATA;
if (testData) {
  mkdirSync(join(testData, 'videos'), { recursive: true });
  app.setPath('userData', testData);
  app.setPath('videos', join(testData, 'videos'));
  mkdirSync(join(testData, 'temp'), { recursive: true });
  app.setPath('temp', join(testData, 'temp'));
}

const hasSingleInstanceLock = app.requestSingleInstanceLock();

if (!hasSingleInstanceLock) {
  app.quit();
} else {
  let mainWindow = null;

  app.on('second-instance', () => focusExisting(mainWindow));

  app.whenReady().then(async () => {
    initializeDatabase();
    failInterruptedJobs();
    applyAllSettingEffects(getSettings());
    applyMediaPermissions();
    registerDisplayMediaHandler();
    registerIpcHandlers();
    watchPowerEvents();

    if (process.env.SHAKIL_SELFTEST && (!app.isPackaged || testData)) {
      const selfTestMode = process.env.SHAKIL_SELFTEST_MODE || '';
      if (selfTestMode === 'audiodevices') {
        const { runAudioDeviceSelfTest } = await import('./selftest/audioDeviceSelfTest.js');
        runAudioDeviceSelfTest();
      } else if (selfTestMode === 'meter') {
        const { runMeterSelfTest } = await import('./selftest/meterSelfTest.js');
        runMeterSelfTest();
      } else if (selfTestMode === 'screenshot') {
        const { runScreenshotSelfTest } = await import('./selftest/screenshotSelfTest.js');
        runScreenshotSelfTest();
      } else if (selfTestMode === 'library') {
        const { runLibrarySelfTest } = await import('./selftest/librarySelfTest.js');
        runLibrarySelfTest();
      } else if (selfTestMode === 'recover') {
        const { runRecoverSelfTest } = await import('./selftest/recoverSelfTest.js');
        runRecoverSelfTest();
      } else if (selfTestMode === 'robust') {
        const { runRobustSelfTest } = await import('./selftest/robustSelfTest.js');
        runRobustSelfTest();
      } else if (selfTestMode === 'process') {
        const { runProcessSelfTest } = await import('./selftest/processSelfTest.js');
        runProcessSelfTest();
      } else {
        const { runCaptureSelfTest } = await import('./selftest/captureSelfTest.js');
        runCaptureSelfTest();
      }
      return;
    }

    mainWindow = createMainWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        mainWindow = createMainWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });

  app.on('will-quit', () => {
    shutdownRecording();
    destroyTray();
    closeDatabase();
  });
}

function focusExisting(window) {
  if (!window || window.isDestroyed()) {
    return;
  }
  if (window.isMinimized()) {
    window.restore();
  }
  window.focus();
}
