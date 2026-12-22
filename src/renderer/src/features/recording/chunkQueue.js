/**
 * Tracks encoded chunks in flight to the main process. Bounds the bytes held in
 * memory and reports the first failure once, so a full disk or stalled writer
 * stops the recording instead of silently truncating it.
 */
export const MAX_IN_FLIGHT_BYTES = 64 * 1024 * 1024;

export function createChunkQueue({ send, onFailure, limit = MAX_IN_FLIGHT_BYTES }) {
  const pending = new Set();
  let inFlight = 0;
  let failed = false;

  const fail = (message) => {
    if (failed) return;
    failed = true;
    onFailure(message);
  };

  return {
    push(bytes) {
      if (failed) return;
      const size = bytes.byteLength;
      inFlight += size;
      const task = send(bytes)
        .then((res) => {
          if (res && res.ok === false) fail('The recording file could not be written.');
        })
        .catch(() => fail('Writing the recording failed. Check free disk space.'))
        .finally(() => {
          inFlight -= size;
          pending.delete(task);
        });
      pending.add(task);
      if (inFlight > limit) fail('The disk is too slow to keep up with the recording.');
    },
    drain: () => Promise.allSettled([...pending]),
    size: () => pending.size,
  };
}
