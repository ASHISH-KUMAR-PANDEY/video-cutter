export default function CaptionInput({ label, value, onChange, placeholder }) {
  return (
    <div className="form-group">
      <label htmlFor={label}>{label}</label>
      <input
        type="text"
        id={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || 'Enter caption text'}
        maxLength={100}
      />
    </div>
  );
}
