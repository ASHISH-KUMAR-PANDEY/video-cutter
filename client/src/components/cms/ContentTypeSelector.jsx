export default function ContentTypeSelector({ selected, onSelect }) {
  return (
    <div className="content-type-selector">
      <label>Select Content Type</label>
      <div className="content-type-options">
        <button
          type="button"
          className={`content-type-option ${selected === 'movie' ? 'active' : ''}`}
          onClick={() => onSelect('movie')}
        >
          <span className="content-type-icon">🎬</span>
          <span className="content-type-label">Movie</span>
        </button>
        <button
          type="button"
          className={`content-type-option ${selected === 'show' ? 'active' : ''}`}
          onClick={() => onSelect('show')}
        >
          <span className="content-type-icon">📺</span>
          <span className="content-type-label">Show</span>
        </button>
      </div>
    </div>
  );
}
