export default function DialectSelector({ dialects, selected, onSelect }) {
  const dialectLabels = {
    har: 'Haryanvi',
    raj: 'Rajasthani',
    bho: 'Bhojpuri',
    guj: 'Gujarati'
  };

  return (
    <div className="dialect-selector">
      <label>Select Dialect</label>
      <div className="dialect-options">
        {dialects.map((dialect) => (
          <button
            key={dialect.abbreviation}
            type="button"
            className={`dialect-option ${selected === dialect.abbreviation ? 'active' : ''}`}
            onClick={() => onSelect(dialect.abbreviation)}
          >
            <span className="dialect-name">
              {dialectLabels[dialect.abbreviation] || dialect.name}
            </span>
            <span className="dialect-abbr">{dialect.abbreviation.toUpperCase()}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
