/**
 * Bounded writable sink for encoded capture chunks. Appends MediaRecorder output
 * to the session's temp file through a Node write stream, honoring stream
 * backpressure so a slow disk applies pressure upstream instead of growing an
 * unbounded in-memory buffer. Encoded chunks only; never raw frames.
 */
import { createWriteStream } from 'node:fs';

export class ChunkSink {
  constructor(path) {
    this.path = path;
    this.stream = createWriteStream(path, { flags: 'w' });
    this.totalBytes = 0;
    this.errored = null;
    this.stream.on('error', (err) => (this.errored = err));
  }

  write(bytes) {
    if (this.errored) return Promise.reject(this.errored);
    this.totalBytes += bytes.byteLength;
    const ok = this.stream.write(Buffer.from(bytes));
    if (ok) return Promise.resolve(this.totalBytes);
    return new Promise((resolve, reject) => {
      const onDrain = () => {
        this.stream.off('error', onError);
        resolve(this.totalBytes);
      };
      const onError = (err) => {
        this.stream.off('drain', onDrain);
        reject(err);
      };
      this.stream.once('drain', onDrain);
      this.stream.once('error', onError);
    });
  }

  close() {
    return new Promise((resolve, reject) => {
      if (this.errored) return reject(this.errored);
      this.stream.end(() => resolve(this.totalBytes));
    });
  }

  destroy() {
    this.stream.destroy();
  }
}
