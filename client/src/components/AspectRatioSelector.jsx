export default function AspectRatioSelector({ value, onChange }) {
  const options = [
    { value: 'original', label: 'Original', icon: '📐' },
    { value: '1:1', label: '1:1 Square', icon: '⬜' },
    { value: '16:9', label: '16:9 Landscape', icon: '🖥️' },
    { value: '9:16', label: '9:16 Portrait', icon: '📱' }
  ];

  return (
    <div className="aspect-ratio-selector">
      <label>Aspect Ratio</label>
      <div className="ratio-options">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`ratio-option ${value === option.value ? 'active' : ''}`}
            onClick={() => onChange(option.value)}
          >
            <span className="ratio-icon">{option.icon}</span>
            <span className="ratio-label">{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
