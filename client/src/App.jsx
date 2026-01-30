import { useState, useEffect } from 'react';
import VideoInput from './components/VideoInput';
import TimeInput from './components/TimeInput';
import VideoPreview from './components/VideoPreview';
import ClipButton from './components/ClipButton';
import FramingPanel from './components/FramingPanel';
import CMSContentPicker from './components/cms/CMSContentPicker';

const defaultFramingOptions = {
  aspectRatio: 'original',
  paddingColor: '#000000',
  topCaption: '',
  bottomCaption: '',
  captionFontSize: 32,
  captionColor: '#ffffff',
  captionFont: 'sans-serif',
  topCaptionX: '50',
  topCaptionY: '10',
  bottomCaptionX: '50',
  bottomCaptionY: '90',
  includeLogo: false,
  logoX: 85,
  logoY: 15,
  logoScale: 0.15
};

export default function App() {
  const [videoUrl, setVideoUrl] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [startSeconds, setStartSeconds] = useState(null);
  const [endSeconds, setEndSeconds] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [clipBlobUrl, setClipBlobUrl] = useState(null);

  // Framing state
  const [showFraming, setShowFraming] = useState(false);
  const [framingOptions, setFramingOptions] = useState(defaultFramingOptions);

  // CMS picker state
  const [showCMSPicker, setShowCMSPicker] = useState(false);

  // Cleanup blob URL on unmount or when creating new one
  useEffect(() => {
    return () => {
      if (clipBlobUrl) {
        URL.revokeObjectURL(clipBlobUrl);
      }
    };
  }, [clipBlobUrl]);

  const validateForm = () => {
    if (!videoUrl.trim()) {
      return 'Please enter a video URL';
    }

    try {
      const url = new URL(videoUrl);
      if (url.protocol !== 'https:') {
        return 'URL must use HTTPS';
      }
    } catch {
      return 'Invalid URL format';
    }

    if (startSeconds === null) {
      return 'Please enter a valid start time';
    }

    if (endSeconds === null) {
      return 'Please enter a valid end time';
    }

    if (startSeconds < 0) {
      return 'Start time must be >= 0';
    }

    if (endSeconds <= startSeconds) {
      return 'End time must be after start time';
    }

    const duration = endSeconds - startSeconds;
    if (duration > 600) {
      return 'Max clip duration is 10 minutes';
    }

    return null;
  };

  const handleShowFraming = () => {
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setShowFraming(true);
  };

  const handleProcess = async () => {
    setError('');

    // Revoke previous blob URL
    if (clipBlobUrl) {
      URL.revokeObjectURL(clipBlobUrl);
      setClipBlobUrl(null);
    }

    setLoading(true);

    try {
      const hasFramingChanges =
        framingOptions.aspectRatio !== 'original' ||
        framingOptions.topCaption ||
        framingOptions.bottomCaption ||
        framingOptions.includeLogo;

      const response = await fetch('/api/clip', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          videoUrl,
          startSeconds,
          endSeconds,
          framing: hasFramingChanges ? framingOptions : null
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Processing failed');
      }

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      setClipBlobUrl(blobUrl);
    } catch (err) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!clipBlobUrl) return;

    const a = document.createElement('a');
    a.href = clipBlobUrl;
    a.download = 'clip.mp4';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleReset = () => {
    setShowFraming(false);
    setFramingOptions(defaultFramingOptions);
    if (clipBlobUrl) {
      URL.revokeObjectURL(clipBlobUrl);
      setClipBlobUrl(null);
    }
  };

  const isFormValid = validateForm() === null;

  return (
    <div className="container">
      <h1>Video Clip Cutter</h1>

      {showCMSPicker && (
        <div className="cms-picker-modal">
          <div className="cms-picker-backdrop" onClick={() => setShowCMSPicker(false)} />
          <div className="cms-picker-content">
            <CMSContentPicker
              onSelectUrl={(url) => {
                setVideoUrl(url);
                setShowCMSPicker(false);
              }}
              onCancel={() => setShowCMSPicker(false)}
            />
          </div>
        </div>
      )}

      {!showFraming ? (
        <>
          <div className="video-source-toggle">
            <button
              type="button"
              className="cms-picker-button"
              onClick={() => setShowCMSPicker(true)}
            >
              Pick from CMS
            </button>
            <span className="or-divider">or enter URL manually</span>
          </div>

          <VideoInput value={videoUrl} onChange={setVideoUrl} />

          <VideoPreview url={videoUrl} />

          <div className="time-inputs">
            <TimeInput
              label="Start Time"
              value={startTime}
              onChange={setStartTime}
              onSecondsChange={setStartSeconds}
            />
            <TimeInput
              label="End Time"
              value={endTime}
              onChange={setEndTime}
              onSecondsChange={setEndSeconds}
            />
          </div>

          {error && <div className="error">{error}</div>}

          <ClipButton
            onClick={handleShowFraming}
            loading={false}
            disabled={!isFormValid}
          />
        </>
      ) : (
        <>
          <div className="clip-summary">
            <p><strong>Video:</strong> {videoUrl.substring(0, 50)}...</p>
            <p><strong>Clip:</strong> {startTime || startSeconds}s → {endTime || endSeconds}s</p>
            <button type="button" className="back-button" onClick={handleReset}>
              ← Back to clip settings
            </button>
          </div>

          <FramingPanel
            options={framingOptions}
            onChange={setFramingOptions}
            videoUrl={videoUrl}
          />

          {error && <div className="error">{error}</div>}

          <button
            className="clip-button process-button"
            onClick={handleProcess}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Processing...
              </>
            ) : (
              'Process & Download'
            )}
          </button>

          {clipBlobUrl && (
            <div className="download-section">
              <p>Video ready!</p>
              <button className="download-button" onClick={handleDownload}>
                Download Video
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
