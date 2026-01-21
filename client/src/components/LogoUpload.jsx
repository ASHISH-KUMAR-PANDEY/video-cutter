import { useState, useEffect } from 'react';

export default function LogoUpload({ onLogoChange }) {
  const [logoInfo, setLogoInfo] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  // Check for existing logo on mount
  useEffect(() => {
    checkExistingLogo();
  }, []);

  const checkExistingLogo = async () => {
    try {
      const response = await fetch('/api/logo');
      const data = await response.json();
      if (data.exists) {
        setLogoInfo(data);
        onLogoChange(true);
      }
    } catch (err) {
      console.error('Error checking logo:', err);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Only PNG, JPEG, and WebP images are allowed');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    setError('');
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('logo', file);

      const response = await fetch('/api/logo', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Upload failed');
      }

      const data = await response.json();
      setLogoInfo({
        exists: true,
        filename: data.filename,
        path: data.path
      });
      onLogoChange(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    try {
      await fetch('/api/logo', { method: 'DELETE' });
      setLogoInfo(null);
      onLogoChange(false);
    } catch (err) {
      setError('Failed to remove logo');
    }
  };

  return (
    <div className="logo-upload">
      <label>Brand Logo</label>

      {logoInfo?.exists ? (
        <div className="logo-preview">
          <img src={logoInfo.path} alt="Brand logo" />
          <button type="button" onClick={handleRemove} className="remove-logo">
            Remove
          </button>
        </div>
      ) : (
        <div className="logo-upload-area">
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleUpload}
            disabled={uploading}
            id="logo-input"
          />
          <label htmlFor="logo-input" className="upload-label">
            {uploading ? 'Uploading...' : 'Click to upload logo'}
          </label>
          <span className="hint">PNG, JPEG, or WebP (max 5MB)</span>
        </div>
      )}

      {error && <div className="error-text">{error}</div>}
    </div>
  );
}
