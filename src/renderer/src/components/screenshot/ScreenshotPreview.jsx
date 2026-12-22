/**
 * Screenshot result preview. Shows the most recently captured image (loaded
 * from its real saved path), its dimensions and save location, or a clipboard
 * confirmation when the capture was copy-only. Renders nothing before the first
 * capture, and surfaces any capture error.
 */
import { Check, ImageOff } from 'lucide-react';
import { useScreenshotStore } from '../../store/screenshotStore.js';

export default function ScreenshotPreview() {
  const { lastShot, copied, error } = useScreenshotStore();

  if (error) {
    return (
      <div className="shotpreview shotpreview--error">
        <ImageOff size={20} /> <span>{error}</span>
      </div>
    );
  }
  if (copied && !lastShot) {
    return (
      <div className="shotpreview shotpreview--copied">
        <Check size={18} /> <span>Copied to clipboard.</span>
      </div>
    );
  }
  if (!lastShot) return null;

  return (
    <div className="shotpreview">
      <img className="shotpreview__img" src={`file://${lastShot.filePath}`} alt={lastShot.fileName} />
      <div className="shotpreview__meta">
        <span className="shotpreview__name">{lastShot.fileName}</span>
        <span className="shotpreview__sub">
          {lastShot.width}×{lastShot.height}
          {copied ? ' · copied to clipboard' : ''}
        </span>
      </div>
    </div>
  );
}
