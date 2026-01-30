import { useState, useEffect } from 'react';
import CMSLogin from './CMSLogin';
import DialectSelector from './DialectSelector';
import ContentTypeSelector from './ContentTypeSelector';
import ContentSearch from './ContentSearch';
import EpisodePicker from './EpisodePicker';

// Transform sourceLink to full S3 URL
const S3_BASE = 'https://stagemediavideo.s3.ap-south-1.amazonaws.com';

function buildVideoUrl(sourceLink) {
  if (!sourceLink) return null;
  // All videos use episode/main-video/1080 path
  return `${S3_BASE}/episode/main-video/1080/${sourceLink}`;
}

export default function CMSContentPicker({ onSelectUrl, onCancel }) {
  const [step, setStep] = useState('checking'); // checking, login, dialect, type, search, episode
  const [user, setUser] = useState(null);
  const [dialects, setDialects] = useState([]);
  const [selectedDialect, setSelectedDialect] = useState('har');
  const [selectedType, setSelectedType] = useState('movie');
  const [selectedShow, setSelectedShow] = useState(null);
  const [error, setError] = useState('');

  // Check authentication status on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/cms/auth-status', {
          credentials: 'include'
        });
        const data = await response.json();

        if (data.authenticated) {
          setUser(data.user);
          setStep('dialect');
          fetchDialects();
        } else {
          setStep('login');
        }
      } catch (err) {
        setStep('login');
      }
    };

    checkAuth();
  }, []);

  const fetchDialects = async () => {
    try {
      const response = await fetch('/api/cms/dialects', {
        credentials: 'include'
      });
      const data = await response.json();
      setDialects(data);
    } catch (err) {
      // Use default dialects if fetch fails
      setDialects([
        { name: 'Haryanvi', abbreviation: 'har' },
        { name: 'Rajasthani', abbreviation: 'raj' },
        { name: 'Bhojpuri', abbreviation: 'bho' },
        { name: 'Gujarati', abbreviation: 'guj' }
      ]);
    }
  };

  const handleLogin = (userData) => {
    setUser(userData);
    setStep('dialect');
    fetchDialects();
  };

  const handleDialectSelect = (dialect) => {
    setSelectedDialect(dialect);
    setStep('type');
  };

  const handleTypeSelect = (type) => {
    setSelectedType(type);
    setStep('search');
  };

  const handleContentSelect = async (item) => {
    if (selectedType === 'movie') {
      // For movies, need to fetch details to get sourceLink
      try {
        setError('');
        const params = new URLSearchParams({
          contentType: 'movie',
          dialect: selectedDialect
        });

        const response = await fetch(`/api/cms/content/${item.slug}?${params}`, {
          credentials: 'include'
        });

        if (!response.ok) {
          throw new Error('Failed to fetch movie details');
        }

        const details = await response.json();
        console.log('Movie details:', details);

        // videoFile contains the filename for S3 URL
        const videoFile = details.videoFile;

        if (videoFile) {
          const videoUrl = buildVideoUrl(videoFile);
          onSelectUrl(videoUrl);
        } else {
          setError('Video URL not available for this movie');
        }
      } catch (err) {
        setError(err.message || 'Failed to fetch movie details');
      }
    } else {
      // For shows, need to pick episode
      setSelectedShow(item);
      setStep('episode');
    }
  };

  const handleEpisodeSelect = (videoUrl, episodeTitle) => {
    onSelectUrl(videoUrl);
  };

  const handleBack = () => {
    if (step === 'episode') {
      setSelectedShow(null);
      setStep('search');
    } else if (step === 'search') {
      setStep('type');
    } else if (step === 'type') {
      setStep('dialect');
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/cms/logout', {
        method: 'POST',
        credentials: 'include'
      });
    } catch (err) {
      // Ignore errors
    }
    setUser(null);
    setStep('login');
  };

  if (step === 'checking') {
    return (
      <div className="cms-picker">
        <div className="cms-picker-loading">
          <span className="spinner"></span>
          Checking authentication...
        </div>
      </div>
    );
  }

  if (step === 'login') {
    return (
      <div className="cms-picker">
        <CMSLogin onLogin={handleLogin} onCancel={onCancel} />
      </div>
    );
  }

  return (
    <div className="cms-picker">
      <div className="cms-picker-header">
        <h3>Select Content from CMS</h3>
        {user && (
          <div className="cms-user-info">
            <span>{user.email}</span>
            <button type="button" onClick={handleLogout} className="logout-button">
              Logout
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="cms-error">
          {error}
          <button type="button" onClick={() => setError('')}>×</button>
        </div>
      )}

      {/* Progress indicator */}
      <div className="cms-steps">
        <div className={`cms-step ${step === 'dialect' ? 'active' : step !== 'dialect' ? 'completed' : ''}`}>
          1. Dialect
        </div>
        <div className={`cms-step ${step === 'type' ? 'active' : ['search', 'episode'].includes(step) ? 'completed' : ''}`}>
          2. Type
        </div>
        <div className={`cms-step ${step === 'search' ? 'active' : step === 'episode' ? 'completed' : ''}`}>
          3. Search
        </div>
        {selectedType === 'show' && (
          <div className={`cms-step ${step === 'episode' ? 'active' : ''}`}>
            4. Episode
          </div>
        )}
      </div>

      {/* Step content */}
      <div className="cms-step-content">
        {step === 'dialect' && (
          <DialectSelector
            dialects={dialects}
            selected={selectedDialect}
            onSelect={handleDialectSelect}
          />
        )}

        {step === 'type' && (
          <>
            <button type="button" onClick={handleBack} className="back-button">
              ← Back to dialect
            </button>
            <ContentTypeSelector
              selected={selectedType}
              onSelect={handleTypeSelect}
            />
          </>
        )}

        {step === 'search' && (
          <>
            <button type="button" onClick={handleBack} className="back-button">
              ← Back to type
            </button>
            <ContentSearch
              dialect={selectedDialect}
              contentType={selectedType}
              onSelect={handleContentSelect}
            />
          </>
        )}

        {step === 'episode' && selectedShow && (
          <EpisodePicker
            show={selectedShow}
            dialect={selectedDialect}
            onSelect={handleEpisodeSelect}
            onBack={handleBack}
          />
        )}
      </div>

      <div className="cms-picker-footer">
        <button type="button" className="cancel-button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}
