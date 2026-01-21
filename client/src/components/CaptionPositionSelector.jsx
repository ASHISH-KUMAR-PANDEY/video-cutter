export default function CaptionPositionSelector({ label, value, onChange, defaultPercent }) {
  const isAuto = value === 'auto';
  const percentValue = isAuto ? defaultPercent : parseInt(value, 10);

  const handleToggle = () => {
    if (isAuto) {
      onChange(String(defaultPercent));
    } else {
      onChange('auto');
    }
  };

  const handleSliderChange = (e) => {
    onChange(e.target.value);
  };

  return (
    <div className="caption-position">
      <div className="position-header">
        <label>{label} Position</label>
        <button
          type="button"
          className={`auto-toggle ${isAuto ? 'active' : ''}`}
          onClick={handleToggle}
        >
          {isAuto ? 'Auto' : 'Custom'}
        </button>
      </div>
      {!isAuto && (
        <div className="position-slider">
          <input
            type="range"
            min="5"
            max="95"
            value={percentValue}
            onChange={handleSliderChange}
          />
          <span className="range-value">{percentValue}%</span>
        </div>
      )}
    </div>
  );
}
