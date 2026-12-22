/**
 * Capture-source selector. Lists the real displays and open windows returned by
 * the main process, each with its live snapshot thumbnail, and highlights the
 * chosen source. Shows only genuine OS sources — never a fabricated entry.
 */
export default function SourceSelector({ sources, selectedId, onSelect }) {
  const groups = [
    { label: 'Displays', items: sources.displays },
    { label: 'Windows', items: sources.windows },
  ];
  return (
    <div className="srcsel">
      {groups.map((group) =>
        group.items.length === 0 ? null : (
          <section key={group.label} className="srcsel__group">
            <h4>{group.label}</h4>
            <div className="srcsel__grid">
              {group.items.map((src) => (
                <button
                  key={src.id}
                  className={`srccard${selectedId === src.id ? ' srccard--active' : ''}`}
                  onClick={() => onSelect(src)}
                  title={src.name}
                >
                  {src.thumbnail ? (
                    <img src={src.thumbnail} alt="" className="srccard__thumb" />
                  ) : (
                    <span className="srccard__thumb srccard__thumb--empty" />
                  )}
                  <span className="srccard__name">
                    {src.name}
                    {src.primary ? ' (Primary)' : ''}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ),
      )}
    </div>
  );
}
