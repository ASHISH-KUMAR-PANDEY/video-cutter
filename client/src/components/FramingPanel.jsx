import AspectRatioSelector from './AspectRatioSelector';
import ColorPicker from './ColorPicker';
import CaptionInput from './CaptionInput';
import FontSelector from './FontSelector';
import CaptionPositionSelector from './CaptionPositionSelector';
import LogoUpload from './LogoUpload';
import LogoPositionSelector from './LogoPositionSelector';

export default function FramingPanel({ options, onChange }) {
  const updateOption = (key, value) => {
    onChange({ ...options, [key]: value });
  };

  const showPaddingOptions = options.aspectRatio && options.aspectRatio !== 'original';

  return (
    <div className="framing-panel">
      <h3>Framing Options</h3>

      <AspectRatioSelector
        value={options.aspectRatio}
        onChange={(v) => updateOption('aspectRatio', v)}
      />

      {showPaddingOptions && (
        <ColorPicker
          label="Padding Color"
          value={options.paddingColor}
          onChange={(v) => updateOption('paddingColor', v)}
        />
      )}

      <div className="caption-section">
        <h4>Captions</h4>

        <CaptionInput
          label="Top Caption"
          value={options.topCaption}
          onChange={(v) => updateOption('topCaption', v)}
          placeholder="Text for top of video"
        />
        {options.topCaption && (
          <CaptionPositionSelector
            label="Top Caption"
            value={options.topCaptionY}
            onChange={(v) => updateOption('topCaptionY', v)}
            defaultPercent={10}
          />
        )}

        <CaptionInput
          label="Bottom Caption"
          value={options.bottomCaption}
          onChange={(v) => updateOption('bottomCaption', v)}
          placeholder="Text for bottom of video"
        />
        {options.bottomCaption && (
          <CaptionPositionSelector
            label="Bottom Caption"
            value={options.bottomCaptionY}
            onChange={(v) => updateOption('bottomCaptionY', v)}
            defaultPercent={90}
          />
        )}

        {(options.topCaption || options.bottomCaption) && (
          <div className="caption-options">
            <FontSelector
              value={options.captionFont}
              onChange={(v) => updateOption('captionFont', v)}
            />

            <div className="form-group">
              <label htmlFor="fontSize">Font Size</label>
              <input
                type="range"
                id="fontSize"
                min="16"
                max="72"
                value={options.captionFontSize}
                onChange={(e) => updateOption('captionFontSize', Number(e.target.value))}
              />
              <span className="range-value">{options.captionFontSize}px</span>
            </div>

            <ColorPicker
              label="Caption Color"
              value={options.captionColor}
              onChange={(v) => updateOption('captionColor', v)}
            />
          </div>
        )}
      </div>

      <div className="logo-section">
        <h4>Brand Logo</h4>
        <LogoUpload onLogoChange={(hasLogo) => updateOption('includeLogo', hasLogo)} />

        {options.includeLogo && (
          <LogoPositionSelector
            value={options.logoPosition}
            onChange={(v) => updateOption('logoPosition', v)}
          />
        )}
      </div>
    </div>
  );
}
