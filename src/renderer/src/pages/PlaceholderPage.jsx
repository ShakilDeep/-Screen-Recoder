/**
 * Generic placeholder for routes whose feature is not built yet. Clearly labels
 * the page as pending so a release build never ships a silent dead end, and
 * names the milestone where the real page arrives.
 */
export default function PlaceholderPage({ title, note }) {
  return (
    <div className="placeholder">
      <h2>{title}</h2>
      <span className="placeholder__badge">Not implemented yet</span>
      <p>{note}</p>
    </div>
  );
}
