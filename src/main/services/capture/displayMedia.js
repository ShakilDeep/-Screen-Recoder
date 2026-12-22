/**
 * Registers the getDisplayMedia handler so the renderer can obtain a real
 * system-audio loopback track (WASAPI loopback under the hood on Windows, the
 * documented Electron 45 path). It grants the first screen for video and
 * 'loopback' for audio; the renderer discards the video and keeps only audio.
 */
import { session, desktopCapturer } from 'electron';

export function registerDisplayMediaHandler(targetSession = session.defaultSession) {
  targetSession.setDisplayMediaRequestHandler((_request, callback) => {
    desktopCapturer.getSources({ types: ['screen'] }).then(
      (sources) => {
        if (sources.length === 0) return callback(null);
        callback({ video: sources[0], audio: 'loopback' });
      },
      () => callback(null),
    );
  });
}
