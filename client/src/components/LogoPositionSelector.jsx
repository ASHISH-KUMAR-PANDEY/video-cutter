export default function LogoPositionSelector({ value, onChange }) {
  const positions = [
    { value: 'top-left', label: 'TL' },
    { value: 'top-right', label: 'TR' },
    { value: 'bottom-left', label: 'BL' },
    { value: 'bottom-right', label: 'BR' }
  ];

  return (
    <div className="logo-position-selector">
      <label>Logo Position</label>
      <div className="position-grid">
        {positions.map((pos) => (
          <button
            key={pos.value}
            type="button"
            className={`position-option ${value === pos.value ? 'active' : ''}`}
            onClick={() => onChange(pos.value)}
            title={pos.value.replace('-', ' ')}
          >
            {pos.label}
          </button>
        ))}
      </div>
    </div>
  );
}
