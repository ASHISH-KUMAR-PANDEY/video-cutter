import { useState } from 'react';

export default function VideoPreview({ url }) {
  const [error, setError] = useState(false);

  if (!url) return null;

  if (error) {
    return (
      <div className="video-preview video-error">
        <p>Unable to preview video (CORS blocked or invalid URL)</p>
        <p className="hint">You can still enter timestamps manually below.</p>
      </div>
    );
  }

  return (
    <div className="video-preview">
      <video
        src={url}
        controls
        onError={() => setError(true)}
        onLoadedData={() => setError(false)}
      >
        Your browser does not support the video tag.
      </video>
    </div>
  );
}
