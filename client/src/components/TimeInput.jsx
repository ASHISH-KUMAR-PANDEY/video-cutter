function parseTimeToSeconds(timeStr) {
  if (!timeStr) return null;

  // If already a number (seconds)
  const asNumber = Number(timeStr);
  if (!isNaN(asNumber) && timeStr.match(/^\d+\.?\d*$/)) {
    return asNumber;
  }

  // Parse HH:MM:SS or MM:SS format
  const parts = timeStr.split(':').map(Number);

  if (parts.some(isNaN)) return null;

  if (parts.length === 3) {
    // HH:MM:SS
    const [hours, minutes, seconds] = parts;
    return hours * 3600 + minutes * 60 + seconds;
  } else if (parts.length === 2) {
    // MM:SS
    const [minutes, seconds] = parts;
    return minutes * 60 + seconds;
  }

  return null;
}

export default function TimeInput({ label, value, onChange, onSecondsChange }) {
  const handleChange = (e) => {
    const newValue = e.target.value;
    onChange(newValue);

    const seconds = parseTimeToSeconds(newValue);
    if (seconds !== null) {
      onSecondsChange(seconds);
    }
  };

  const seconds = parseTimeToSeconds(value);
  const isValid = value === '' || seconds !== null;

  return (
    <div className="form-group">
      <label htmlFor={label}>{label}</label>
      <input
        type="text"
        id={label}
        value={value}
        onChange={handleChange}
        placeholder="HH:MM:SS or seconds"
        className={!isValid ? 'invalid' : ''}
      />
      {!isValid && (
        <span className="hint">Use format HH:MM:SS or seconds (e.g., 90)</span>
      )}
      {isValid && seconds !== null && (
        <span className="hint">{seconds} seconds</span>
      )}
    </div>
  );
}
