/**
 * Recording clock. Tracks real elapsed capture time from the moment capture
 * actually started, excluding paused spans, so the displayed timer reflects true
 * recorded duration and never a fabricated count. Pure and unit-testable; the
 * tick interval is driven externally by the manager.
 */
export class RecordingClock {
  constructor(now = () => Date.now()) {
    this.now = now;
    this.startedAt = null;
    this.pausedAccumMs = 0;
    this.pauseStartedAt = null;
  }

  start() {
    this.startedAt = this.now();
    this.pausedAccumMs = 0;
    this.pauseStartedAt = null;
  }

  pause() {
    if (this.startedAt != null && this.pauseStartedAt == null) {
      this.pauseStartedAt = this.now();
    }
  }

  resume() {
    if (this.pauseStartedAt != null) {
      this.pausedAccumMs += this.now() - this.pauseStartedAt;
      this.pauseStartedAt = null;
    }
  }

  elapsedMs() {
    if (this.startedAt == null) return 0;
    const pausedNow = this.pauseStartedAt != null ? this.now() - this.pauseStartedAt : 0;
    return Math.max(0, this.now() - this.startedAt - this.pausedAccumMs - pausedNow);
  }

  reset() {
    this.startedAt = null;
    this.pausedAccumMs = 0;
    this.pauseStartedAt = null;
  }
}
