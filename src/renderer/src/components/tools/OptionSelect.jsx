/**
 * Small labelled select for the Tools panels. Renders [value, label] option
 * pairs (from toOptions) and reports the chosen value, keeping each export
 * panel free of repeated markup.
 */
export default function OptionSelect({ label, value, onChange, options }) {
  return (
    <label className="tool__field">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}
