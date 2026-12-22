/**
 * Full-screen countdown overlay shown before capture begins (REC-009). Renders
 * the remaining seconds as a large number; the parent controls the value and
 * hides the overlay once it reaches zero. Purely presentational.
 */
export default function Countdown({ value }) {
  if (!value || value <= 0) return null;
  return (
    <div className="countdown">
      <span className="countdown__num">{value}</span>
    </div>
  );
}
