/**
 * In-app media player for a library item. Renders a native video or audio
 * element with full controls (play/pause, seek, volume) pointed at the real
 * file, or an image viewer for screenshots. Verifies playback of app-produced
 * recordings. Closeable; shows a clear message when the file is missing.
 */
import { X } from 'lucide-react';

export default function MediaPlayer({ item, onClose }) {
  const src = `file://${item.filePath}`;
  return (
    <div className="player">
      <div className="player__head">
        <span className="player__title">{item.fileName}</span>
        <button className="btn btn--ghost" onClick={onClose}><X size={15} /> Close</button>
      </div>
      {item.missing ? (
        <p className="player__missing">This file is missing — it may have been moved or deleted.</p>
      ) : item.kind === 'audio' ? (
        <audio className="player__audio" src={src} controls autoPlay />
      ) : item.kind === 'screenshot' ? (
        <img className="player__image" src={src} alt={item.fileName} />
      ) : (
        <video className="player__video" src={src} controls autoPlay />
      )}
    </div>
  );
}
