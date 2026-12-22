/**
 * Live microphone input-level meter. Renders a horizontal bar whose fill tracks
 * the real RMS level (dB-scaled) of the selected input device and a marker at
 * the recent peak, both driven by actual audio samples via useLevelMeter. Shown
 * only while its source is enabled; it plays no audio, so it cannot feed back.
 */
import { useLevelMeter } from '../../hooks/useLevelMeter.js';
import { rmsToPercent } from '../../features/recording/audioMeter.js';

export default function LevelMeter({ active, deviceId }) {
  const { rms, peak } = useLevelMeter({ active, deviceId });
  const fill = rmsToPercent(rms);
  const peakPct = rmsToPercent(peak);

  return (
    <div className="meter" role="meter" aria-valuenow={fill} aria-valuemin={0} aria-valuemax={100}>
      <div className="meter__fill" style={{ width: `${fill}%` }} />
      {peakPct > 0 && <div className="meter__peak" style={{ left: `${peakPct}%` }} />}
    </div>
  );
}
