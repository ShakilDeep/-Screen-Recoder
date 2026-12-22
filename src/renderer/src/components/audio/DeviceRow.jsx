/**
 * One audio device row: an enable toggle plus a dropdown of the real devices
 * for that direction (output or input). The dropdown is disabled when the row
 * is off or no device exists, and shows an explicit empty state rather than a
 * fabricated entry.
 */
export default function DeviceRow({ title, devices, value, enabled, onToggle, onChange }) {
  const empty = devices.length === 0;
  return (
    <div className="audiorow">
      <label className="audiorow__toggle">
        <input type="checkbox" checked={enabled} onChange={(e) => onToggle(e.target.checked)} />
        <span>{title}</span>
      </label>
      <select
        className="audiorow__select"
        value={value ?? ''}
        disabled={!enabled || empty}
        onChange={(e) => onChange(e.target.value)}
      >
        {empty ? (
          <option value="">No devices found</option>
        ) : (
          devices.map((d) => (
            <option key={`${d.deviceId}:${d.groupId}`} value={d.deviceId}>
              {d.label}
            </option>
          ))
        )}
      </select>
    </div>
  );
}
