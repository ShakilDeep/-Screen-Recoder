/**
 * Pure helpers for automatic-stop / scheduled-duration recording. Converts a
 * configured stop duration in seconds to a millisecond delay (0 disables it)
 * and decides whether the elapsed time has reached the limit. The recorder uses
 * the delay to schedule a real stop; the predicate keeps the rule unit-testable.
 */
export function autoStopDelayMs(autoStopSeconds) {
  const seconds = Number(autoStopSeconds);
  return Number.isFinite(seconds) && seconds > 0 ? Math.round(seconds * 1000) : 0;
}

export function shouldAutoStop(elapsedMs, limitMs) {
  return limitMs > 0 && elapsedMs >= limitMs;
}
