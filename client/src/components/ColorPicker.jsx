export default function ColorPicker({ label, value, onChange }) {
  return (
    <div className="form-group color-picker">
      <label htmlFor={label}>{label}</label>
      <div className="color-input-wrapper">
        <input
          type="color"
          id={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#000000"
          pattern="^#[0-9A-Fa-f]{6}$"
        />
      </div>
    </div>
  );
}
