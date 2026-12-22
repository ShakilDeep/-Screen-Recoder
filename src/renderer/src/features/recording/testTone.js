/**
 * Test-only 440Hz tone generator used by the capture self-test to put a known
 * signal on the default output device (for system-audio loopback) and into the
 * room (for acoustic microphone capture). Returns a handle whose stop() ends it.
 */
export function startTone(frequency = 440, gain = 0.25) {
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  const vol = ctx.createGain();
  vol.gain.value = gain;
  osc.frequency.value = frequency;
  osc.connect(vol).connect(ctx.destination);
  osc.start();
  return {
    stop: () => {
      try {
        osc.stop();
        ctx.close();
      } catch {
        /* already stopped */
      }
    },
  };
}
