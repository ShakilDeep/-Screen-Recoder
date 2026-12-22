/**
 * Least-privilege media permission policy. Grants only microphone/camera/media
 * and display-capture, and only to the app's own first-party content (local file
 * or the dev server); every other permission and all third-party origins are
 * denied. Enabling media also lets Chromium populate device labels.
 */
import { session } from 'electron';

const ALLOWED = new Set(['media', 'audio', 'microphone', 'camera', 'display-capture']);

function isFirstParty(url) {
  if (!url) return true;
  const devServerUrl = process.env.ELECTRON_RENDERER_URL;
  if (devServerUrl && url.startsWith(devServerUrl)) return true;
  return url.startsWith('file://');
}

export function applyMediaPermissions(targetSession = session.defaultSession) {
  targetSession.setPermissionRequestHandler((_contents, permission, callback, details) => {
    callback(ALLOWED.has(permission) && isFirstParty(details?.requestingUrl));
  });
  targetSession.setPermissionCheckHandler((_contents, permission, requestingOrigin) => {
    return ALLOWED.has(permission) && isFirstParty(requestingOrigin);
  });
}
