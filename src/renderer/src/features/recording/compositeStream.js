/**
 * Composites a webcam stream as a picture-in-picture overlay on top of a screen
 * stream by drawing both onto an off-screen canvas each frame and capturing the
 * canvas as a new stream. The overlay corner and size fraction are configurable.
 * Enables real screen + webcam recording in a single encoded video track.
 */
import { overlayRect, overlayWidth } from './overlayLayout.js';

export function createCompositeStream(screenStream, cameraStream, { overlay, dims, frameRate }) {
  const screen = attach(screenStream);
  const camera = attach(cameraStream);
  const canvas = document.createElement('canvas');
  canvas.width = dims.width;
  canvas.height = dims.height;
  const ctx = canvas.getContext('2d');

  const camW = overlayWidth(dims.width, overlay?.sizePct ?? 0.25);

  let raf = null;
  const draw = () => {
    if (screen.readyState >= 2) ctx.drawImage(screen, 0, 0, dims.width, dims.height);
    if (camera.readyState >= 2 && camera.videoWidth) {
      const camH = Math.round(camW * (camera.videoHeight / camera.videoWidth));
      const [x, y] = overlayRect(overlay?.position, camW, camH, dims.width, dims.height);
      ctx.drawImage(camera, x, y, camW, camH);
    }
    raf = requestAnimationFrame(draw);
  };

  const ready = Promise.all([screen.play(), camera.play()]).then(() => {
    draw();
    return canvas.captureStream(frameRate);
  });

  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    [screen, camera].forEach((v) => {
      v.pause();
      v.srcObject = null;
    });
  };

  return { ready, stop };
}

function attach(stream) {
  const video = document.createElement('video');
  video.srcObject = stream;
  video.muted = true;
  return video;
}
