/**
 * Reusable settings row primitives: a labelled row shell plus select, checkbox
 * and text controls. Sections compose these so each stays small and the rows
 * render consistently with the shared settings styles.
 */
function Row({ label, hint, children }) {
  return (
    <div className="setrow">
      <div className="setrow__label">
        <label>{label}</label>
        {hint && <span className="setrow__hint">{hint}</span>}
      </div>
      <div className="setrow__control">{children}</div>
    </div>
  );
}

export function SelectRow({ label, hint, value, onChange, options }) {
  return (
    <Row label={label} hint={hint}>
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>{optionLabel}</option>
        ))}
      </select>
    </Row>
  );
}

export function CheckRow({ label, hint, checked, onChange }) {
  return (
    <Row label={label} hint={hint}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </Row>
  );
}

export function TextRow({ label, hint, value, onChange, placeholder }) {
  return (
    <Row label={label} hint={hint}>
      <input value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Row>
  );
}

export { Row };
