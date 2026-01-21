export default function FontSelector({ value, onChange }) {
  const fonts = [
    { value: 'sans-serif', label: 'Sans Serif' },
    { value: 'serif', label: 'Serif' },
    { value: 'monospace', label: 'Monospace' },
    { value: 'arial', label: 'Arial' },
    { value: 'helvetica', label: 'Helvetica' },
    { value: 'times', label: 'Times New Roman' },
    { value: 'georgia', label: 'Georgia' },
    { value: 'impact', label: 'Impact' }
  ];

  return (
    <div className="form-group">
      <label htmlFor="fontSelector">Font</label>
      <select
        id="fontSelector"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="font-select"
      >
        {fonts.map((font) => (
          <option key={font.value} value={font.value}>
            {font.label}
          </option>
        ))}
      </select>
    </div>
  );
}
