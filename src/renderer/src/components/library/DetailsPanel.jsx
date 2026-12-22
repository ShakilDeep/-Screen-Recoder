/**
 * File-details panel for the selected library item. Shows real persisted
 * metadata: kind, format, resolution, duration, size, creation time, source
 * path and status (including a missing-file note). Read-only; edits happen
 * through the row's rename/delete actions.
 */
import { formatTime, formatBytes } from '../../features/recording/formatTime.js';

function Row({ label, value }) {
  return value == null || value === '' ? null : (
    <div className="details__row">
      <span className="details__k">{label}</span>
      <span className="details__v">{value}</span>
    </div>
  );
}

export default function DetailsPanel({ item }) {
  if (!item) return <div className="details details--empty">Select an item to see its details.</div>;
  const dims = item.width && item.height ? `${item.width}×${item.height}` : null;
  const duration = item.durationMs != null ? formatTime(item.durationMs) : null;
  return (
    <div className="details">
      <h4 className="details__title">{item.fileName}</h4>
      <Row label="Type" value={item.kind} />
      <Row label="Mode" value={item.recordingMode} />
      <Row label="Resolution" value={dims} />
      <Row label="Duration" value={duration} />
      <Row label="Size" value={item.fileSizeBytes != null ? formatBytes(item.fileSizeBytes) : null} />
      <Row label="Encoder" value={item.encoder} />
      <Row label="Created" value={new Date(item.createdAt).toLocaleString()} />
      <Row label="Status" value={item.missing ? 'file missing' : item.status} />
      <Row label="Path" value={item.filePath} />
    </div>
  );
}
