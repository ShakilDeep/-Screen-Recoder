/**
 * Grabs one native-resolution frame of a window through its live capture stream
 * in the app renderer, because desktopCapturer thumbnails are stretched to the
 * requested size. The source id is strictly validated before injection.
 */
import { nativeImage } from 'electron';
import { getMainWindow } from '../../windows/mainWindow.js';

const SOURCE_ID = /^window:\d+:\d+$/;

const grabScript = (sourceId) => `(async () => {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { mandatory: {
    chromeMediaSource: 'desktop', chromeMediaSourceId: ${JSON.stringify(sourceId)},
    maxWidth: 7680, maxHeight: 4320 } } });
  const video = document.createElement('video');
  video.muted = true;
  video.srcObject = stream;
  try {
    await video.play();
    await new Promise((resolve, reject) => {
      video.requestVideoFrameCallback(resolve);
      setTimeout(() => reject(new Error('The window produced no image. Is it minimized?')), 5000);
    });
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    return canvas.toDataURL('image/png');
  } finally {
    stream.getTracks().forEach((track) => track.stop());
    video.srcObject = null;
  }
})()`;

export async function grabWindow(sourceId) {
  const window = getMainWindow();
  if (!window || !SOURCE_ID.test(sourceId ?? '')) return null;
  const dataUrl = await window.webContents.executeJavaScript(grabScript(sourceId), true);
  return nativeImage.createFromDataURL(dataUrl);
}
