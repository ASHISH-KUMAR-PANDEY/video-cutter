import { useState, useEffect } from 'react';

// Transform sourceLink to full S3 URL
const S3_BASE = 'https://stagemediavideo.s3.ap-south-1.amazonaws.com';

function buildVideoUrl(sourceLink) {
  if (!sourceLink) return null;
  return `${S3_BASE}/show/main-video/1080/${sourceLink}`;
}

export default function EpisodePicker({ show, dialect, onSelect, onBack }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSeason, setSelectedSeason] = useState(0);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      setError('');

      try {
        const params = new URLSearchParams({
          contentType: 'show',
          dialect
        });

        const response = await fetch(`/api/cms/content/${show.slug}?${params}`, {
          credentials: 'include'
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || 'Failed to fetch show details');
        }

        const data = await response.json();
        setDetails(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [show.slug, dialect]);

  const getShowTitle = () => {
    if (details?.show?.meta?.en?.title) return details.show.meta.en.title;
    return show.title || 'Show';
  };

  const getSeasons = () => {
    return details?.show?.seasons || [];
  };

  const getSeasonTitle = (season, index) => {
    if (season.meta?.en?.title) return season.meta.en.title;
    return `Season ${index + 1}`;
  };

  const getEpisodeTitle = (episode) => {
    if (episode.meta?.en?.title) return episode.meta.en.title;
    return `Episode ${episode.episodeOrder || episode.order || '?'}`;
  };

  const getEpisodeVideoUrl = (episode) => {
    // videoFile contains the filename for S3 URL
    const videoFile = episode.videoFile;
    return buildVideoUrl(videoFile);
  };

  if (loading) {
    return (
      <div className="episode-picker">
        <div className="episode-picker-loading">
          <span className="spinner"></span>
          Loading episodes...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="episode-picker">
        <div className="episode-picker-error">
          {error}
          <button type="button" onClick={onBack} className="back-link">
            Go back
          </button>
        </div>
      </div>
    );
  }

  const seasons = getSeasons();

  if (seasons.length === 0) {
    return (
      <div className="episode-picker">
        <div className="episode-picker-empty">
          No episodes found for this show.
          <button type="button" onClick={onBack} className="back-link">
            Go back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="episode-picker">
      <div className="episode-picker-header">
        <button type="button" onClick={onBack} className="back-button">
          ← Back
        </button>
        <h4>{getShowTitle()}</h4>
      </div>

      {seasons.length > 1 && (
        <div className="season-tabs">
          {seasons.map((season, index) => (
            <button
              key={index}
              type="button"
              className={`season-tab ${selectedSeason === index ? 'active' : ''}`}
              onClick={() => setSelectedSeason(index)}
            >
              {getSeasonTitle(season, index)}
            </button>
          ))}
        </div>
      )}

      <div className="episodes-list">
        {(seasons[selectedSeason]?.episodes || []).map((episode, index) => {
          const videoUrl = getEpisodeVideoUrl(episode);
          const hasVideo = !!videoUrl;

          return (
            <div
              key={episode._id || index}
              className={`episode-item ${!hasVideo ? 'disabled' : ''}`}
              onClick={() => hasVideo && onSelect(videoUrl, getEpisodeTitle(episode))}
            >
              <div className="episode-number">
                {episode.episodeOrder || episode.order || index + 1}
              </div>
              <div className="episode-info">
                <div className="episode-title">{getEpisodeTitle(episode)}</div>
                {!hasVideo && (
                  <div className="episode-status">Video not available</div>
                )}
              </div>
              {hasVideo && (
                <div className="episode-select-icon">→</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
