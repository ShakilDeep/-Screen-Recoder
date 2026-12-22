/**
 * Real-sample audio level meter. Taps a live MediaStream through a Web Audio
 * AnalyserNode and computes RMS and peak amplitude from the actual time-domain
 * samples on each read. The analyser is never connected to the output, so the
 * meter introduces no monitoring playback and therefore no feedback loop.
 */
export function createLevelMeter(stream) {
  const context = new AudioContext();
  const source = context.createMediaStreamSource(stream);
  const analyser = context.createAnalyser();
  analyser.fftSize = 2048;
  source.connect(analyser);
  const buffer = new Float32Array(analyser.fftSize);

  return {
    read() {
      analyser.getFloatTimeDomainData(buffer);
      let sumSquares = 0;
      let peak = 0;
      for (let i = 0; i < buffer.length; i += 1) {
        const sample = buffer[i];
        sumSquares += sample * sample;
        const magnitude = Math.abs(sample);
        if (magnitude > peak) peak = magnitude;
      }
      return { rms: Math.sqrt(sumSquares / buffer.length), peak };
    },
    stop() {
      source.disconnect();
      context.close().catch(() => {});
    },
  };
}

export function rmsToPercent(rms, floorDb = -60) {
  if (!(rms > 0)) return 0;
  const db = 20 * Math.log10(rms);
  if (db <= floorDb) return 0;
  if (db >= 0) return 100;
  return Math.round(((db - floorDb) / -floorDb) * 100);
}
