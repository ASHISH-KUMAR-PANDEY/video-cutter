import { useState, useEffect } from 'react';
import AspectRatioSelector from './AspectRatioSelector';
import ColorPicker from './ColorPicker';
import CaptionInput from './CaptionInput';
import FontSelector from './FontSelector';
import LogoUpload from './LogoUpload';
import VideoFramePreview from './VideoFramePreview';

export default function FramingPanel({ options, onChange, videoUrl }) {
  const [logoPreviewUrl, setLogoPreviewUrl] = useState(null);

  const updateOption = (key, value) => {
    onChange({ ...options, [key]: value });
  };

  // Fetch logo preview URL
  useEffect(() => {
    if (options.includeLogo) {
      fetch('/api/logo')
        .then(res => res.json())
        .then(data => {
          if (data.exists) {
            setLogoPreviewUrl(`/api/logo/image/${data.filename}`);
          }
        })
        .catch(() => setLogoPreviewUrl(null));
    } else {
      setLogoPreviewUrl(null);
    }
  }, [options.includeLogo]);

  const handleCaptionPositionChange = (caption, pos) => {
    if (caption === 'topCaption') {
      onChange({
        ...options,
        topCaptionX: String(Math.round(pos.x)),
        topCaptionY: String(Math.round(pos.y))
      });
    } else {
      onChange({
        ...options,
        bottomCaptionX: String(Math.round(pos.x)),
        bottomCaptionY: String(Math.round(pos.y))
      });
    }
  };

  const handleLogoPositionChange = (pos) => {
    onChange({
      ...options,
      logoX: Math.round(pos.x),
      logoY: Math.round(pos.y)
    });
  };

  const showPaddingOptions = options.aspectRatio && options.aspectRatio !== 'original';

  return (
    <div className="framing-panel">
      <h3>Framing Options</h3>

      {/* Live Preview */}
      <VideoFramePreview
        videoUrl={videoUrl}
        aspectRatio={options.aspectRatio}
        paddingColor={options.paddingColor}
        topCaption={options.topCaption}
        bottomCaption={options.bottomCaption}
        captionFontSize={options.captionFontSize}
        captionColor={options.captionColor}
        captionFont={options.captionFont}
        logoUrl={logoPreviewUrl}
        topCaptionX={options.topCaptionX}
        topCaptionY={options.topCaptionY}
        bottomCaptionX={options.bottomCaptionX}
        bottomCaptionY={options.bottomCaptionY}
        logoX={options.logoX}
        logoY={options.logoY}
        onCaptionPositionChange={handleCaptionPositionChange}
        onLogoPositionChange={handleLogoPositionChange}
      />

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
        <p className="hint">Type captions below, then drag them on the preview to position</p>

        <CaptionInput
          label="Top Caption"
          value={options.topCaption}
          onChange={(v) => updateOption('topCaption', v)}
          placeholder="Text for top of video"
        />

        <CaptionInput
          label="Bottom Caption"
          value={options.bottomCaption}
          onChange={(v) => updateOption('bottomCaption', v)}
          placeholder="Text for bottom of video"
        />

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
        <p className="hint">Upload a logo, then drag it on the preview to position</p>
        <LogoUpload onLogoChange={(hasLogo) => updateOption('includeLogo', hasLogo)} />
      </div>
    </div>
  );
}
