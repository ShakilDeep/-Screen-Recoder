/**
 * Builds the video MediaStream for a recording from its options: a desktop
 * source (optionally region-cropped), a webcam source, or a screen + webcam
 * picture-in-picture composite. Returns the stream, its dimensions, the live
 * camera track (for mute), and a stop() that releases every underlying stream.
 */
import { createCroppedStream } from './cropStream.js';
import { createCompositeStream } from './compositeStream.js';

export function openCamera({ deviceId, width, height, frameRate } = {}) {
  return navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      deviceId: deviceId ? { exact: deviceId } : undefined,
      width: width || undefined,
      height: height || undefined,
      frameRate: frameRate || undefined,
    },
  });
}

function openDesktop(sourceId, frameRate) {
  return navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { mandatory: { chromeMediaSource: 'desktop', chromeMediaSourceId: sourceId, maxFrameRate: frameRate } },
  });
}

export async function buildVideoStream(opts) {
  const streams = [];
  let cropper = null;
  let compositor = null;
  const stop = () => {
    cropper?.stop();
    compositor?.stop();
    streams.forEach((s) => s.getTracks().forEach((t) => t.stop()));
  };
  try {
    if (opts.camera && !opts.screenCamera) {
      const cam = await openCamera(opts.camera);
      streams.push(cam);
      const track = cam.getVideoTracks()[0] ?? null;
      return { stream: cam, dims: dimsOf(cam), cameraTrack: track, sourceTrack: track, stop };
    }
    const desktop = await openDesktop(opts.sourceId, opts.frameRate);
    streams.push(desktop);
    let stream = desktop;
    let dims = dimsOf(desktop);
    if (opts.mode === 'region' && opts.region) {
      cropper = createCroppedStream(desktop, opts.region, opts.frameRate);
      stream = await cropper.ready;
      dims = { width: opts.region.width, height: opts.region.height };
    }
    let cameraTrack = null;
    if (opts.screenCamera && opts.camera) {
      const cam = await openCamera(opts.camera);
      streams.push(cam);
      cameraTrack = cam.getVideoTracks()[0] ?? null;
      compositor = createCompositeStream(stream, cam, { overlay: opts.overlay, dims, frameRate: opts.frameRate });
      stream = await compositor.ready;
    }
    return { stream, dims, cameraTrack, sourceTrack: desktop.getVideoTracks()[0] ?? null, stop };
  } catch (err) {
    stop();
    throw err;
  }
}

function dimsOf(stream) {
  const s = stream.getVideoTracks()[0]?.getSettings?.() ?? {};
  return { width: s.width || 1280, height: s.height || 720 };
}
