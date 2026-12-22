/**
 * Builds the unified media-library list from the recordings and screenshots
 * tables. Each entry carries a kind (video / audio / screenshot), common
 * display fields, and a `missing` flag set by checking the file on disk, so the
 * UI can flag moved/deleted files instead of crashing. Sorted newest first.
 */
import { existsSync } from 'node:fs';
import { listRecordings } from '../../database/repositories/recordingsRepo.js';
import { listScreenshots } from '../../database/repositories/screenshotsRepo.js';

function recordingItem(r) {
  return {
    kind: r.mediaType === 'audio' ? 'audio' : 'video',
    id: r.id,
    filePath: r.filePath,
    fileName: r.fileName,
    createdAt: r.createdAt,
    width: r.width,
    height: r.height,
    durationMs: r.durationMs,
    fileSizeBytes: r.fileSizeBytes,
    thumbnailPath: r.thumbnailPath,
    mediaType: r.mediaType,
    recordingMode: r.recordingMode,
    status: r.status,
    encoder: r.encoder ?? null,
    missing: !existsSync(r.filePath),
  };
}

function screenshotItem(s) {
  return {
    kind: 'screenshot',
    id: s.id,
    filePath: s.filePath,
    fileName: s.fileName,
    createdAt: s.createdAt,
    width: s.width,
    height: s.height,
    durationMs: null,
    fileSizeBytes: s.fileSizeBytes,
    thumbnailPath: s.filePath,
    mediaType: 'screenshot',
    recordingMode: null,
    status: 'completed',
    encoder: null,
    missing: !existsSync(s.filePath),
  };
}

export function listLibraryItems() {
  const items = [...listRecordings().map(recordingItem), ...listScreenshots().map(screenshotItem)];
  return items.sort((a, b) => b.createdAt - a.createdAt);
}
