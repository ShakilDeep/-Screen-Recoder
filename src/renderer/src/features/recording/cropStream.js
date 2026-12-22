/**
 * Crops a full-display capture MediaStream to a region by drawing the chosen
 * rectangle onto an off-screen canvas each frame and capturing that canvas as a
 * new stream. Enables real custom-region recording without re-encoding later.
 * Region coordinates are in captured device pixels.
 */
export function createCroppedStream(sourceStream, region, fps) {
  const video = document.createElement('video');
  video.srcObject = sourceStream;
  video.muted = true;

  const canvas = document.createElement('canvas');
  canvas.width = region.width;
  canvas.height = region.height;
  const ctx = canvas.getContext('2d');

  let raf = null;
  const draw = () => {
    if (video.readyState >= 2) {
      ctx.drawImage(video, region.x, region.y, region.width, region.height, 0, 0, region.width, region.height);
    }
    raf = requestAnimationFrame(draw);
  };

  const ready = video.play().then(() => {
    draw();
    return canvas.captureStream(fps);
  });

  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    video.pause();
    video.srcObject = null;
  };

  return { ready, stop };
}
