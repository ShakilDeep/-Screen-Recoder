/**
 * Renderer-side capture engine. Builds the video stream (desktop, region, webcam
 * or screen + webcam PiP) via the video pipeline, mixes audio sources into one
 * track via the Web Audio mixer, records with MediaRecorder (encoded chunks only),
 * and supports audio-only capture. Keeps raw frames in the media stack, never IPC.
 */
import { buildVideoStream } from './videoPipeline.js';
import { combineAudioTracks, pickAudioMime } from './audioMixer.js';

const MIME_CANDIDATES = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];

function pickMime() {
  return MIME_CANDIDATES.find((m) => MediaRecorder.isTypeSupported(m)) ?? 'video/webm';
}

export class CaptureEngine {
  constructor({ onChunk, onError, onAudioEnded, onVideoEnded, onCameraEnded }) {
    this.onChunk = onChunk;
    this.onError = onError;
    this.onAudioEnded = onAudioEnded;
    this.onVideoEnded = onVideoEnded;
    this.onCameraEnded = onCameraEnded;
    this.recorder = null;
    this.video = null;
    this.audioStream = null;
    this.micStream = null;
    this.micTrack = null;
    this.cameraTrack = null;
    this.audioCtx = null;
    this.emitting = Promise.resolve();
  }

  async start(opts) {
    const audioTrack = await this.#collectAudio(opts);
    if (opts.audioOnly) return this.#startAudioOnly(audioTrack, opts.audioBitrate);
    return this.#startVideo(audioTrack, opts);
  }

  async #collectAudio({ systemAudio, mic, micDeviceId }) {
    const tracks = [];
    if (systemAudio) tracks.push(await this.#openSystemAudio());
    if (mic) {
      this.micTrack = await this.#openMic(micDeviceId);
      tracks.push(this.micTrack);
    }
    tracks.filter(Boolean).forEach((t) => t.addEventListener('ended', () => this.onAudioEnded?.(t.label)));
    const { track, context } = combineAudioTracks(tracks);
    this.audioCtx = context;
    return track;
  }

  async #startVideo(audioTrack, opts) {
    this.video = await buildVideoStream(opts);
    this.cameraTrack = this.video.cameraTrack;
    this.video.sourceTrack?.addEventListener('ended', () => this.onVideoEnded?.());
    if (this.cameraTrack && this.cameraTrack !== this.video.sourceTrack) {
      this.cameraTrack.addEventListener('ended', () => this.onCameraEnded?.());
    }
    const { stream, dims } = this.video;
    if (audioTrack) stream.addTrack(audioTrack);
    this.#launch(stream, {
      mimeType: pickMime(),
      videoBitsPerSecond: Math.round(dims.width * dims.height * (opts.frameRate || 30) * 0.1),
      audioBitsPerSecond: opts.audioBitrate || 160000,
    });
    return dims;
  }

  #startAudioOnly(audioTrack, audioBitrate) {
    const stream = new MediaStream(audioTrack ? [audioTrack] : []);
    this.#launch(stream, { mimeType: pickAudioMime(), audioBitsPerSecond: audioBitrate || 160000 });
    return { width: 0, height: 0 };
  }

  #launch(stream, config) {
    this.recorder = new MediaRecorder(stream, config);
    this.recorder.ondataavailable = (e) => e.data?.size && this.#emit(e.data);
    this.recorder.onerror = (e) => this.onError?.(e.error ?? new Error('Recorder error'));
    this.recorder.start(1000);
  }

  async #openSystemAudio() {
    try {
      this.audioStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      this.audioStream.getVideoTracks().forEach((t) => t.stop());
      return this.audioStream.getAudioTracks()[0] ?? null;
    } catch (err) {
      this.onError?.(err);
      return null;
    }
  }

  async #openMic(deviceId) {
    try {
      this.micStream = await navigator.mediaDevices.getUserMedia({
        audio: deviceId ? { deviceId: { exact: deviceId } } : true,
      });
      return this.micStream.getAudioTracks()[0] ?? null;
    } catch (err) {
      this.onError?.(err);
      return null;
    }
  }

  setMicMuted(muted) {
    if (this.micTrack) this.micTrack.enabled = !muted;
    return Boolean(muted);
  }

  setCameraMuted(muted) {
    if (this.cameraTrack) this.cameraTrack.enabled = !muted;
    return Boolean(muted);
  }

  #emit(blob) {
    this.emitting = this.emitting
      .then(async () => this.onChunk(new Uint8Array(await blob.arrayBuffer())))
      .catch((err) => this.onError?.(err));
  }

  pause() {
    if (this.recorder?.state === 'recording') this.recorder.pause();
  }

  resume() {
    if (this.recorder?.state === 'paused') this.recorder.resume();
  }

  stop() {
    return new Promise((resolve) => {
      const recorder = this.recorder;
      if (!recorder || recorder.state === 'inactive') {
        this.#cleanup();
        return this.emitting.then(resolve);
      }
      recorder.onstop = () => {
        this.#cleanup();
        this.emitting.then(resolve);
      };
      recorder.stop();
    });
  }

  #cleanup() {
    this.video?.stop();
    this.audioStream?.getTracks().forEach((t) => t.stop());
    this.micStream?.getTracks().forEach((t) => t.stop());
    this.audioCtx?.close().catch(() => {});
    this.video = this.audioStream = this.micStream = this.micTrack = this.cameraTrack = this.audioCtx = null;
  }
}
