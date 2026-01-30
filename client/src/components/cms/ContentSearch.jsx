import { useState, useEffect, useCallback } from 'react';

export default function ContentSearch({
  dialect,
  contentType,
  onSelect
}) {
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const searchContent = useCallback(async (searchKeyword, pageNum = 1, append = false) => {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams({
        contentType,
        dialect,
        page: String(pageNum),
        perPage: '10'
      });

      if (searchKeyword.trim()) {
        params.set('keyword', searchKeyword);
      }

      const response = await fetch(`/api/cms/content?${params}`, {
        credentials: 'include'
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to fetch content');
      }

      const data = await response.json();
      const items = data.items || [];

      if (append) {
        setResults(prev => [...prev, ...items]);
      } else {
        setResults(items);
      }

      setHasMore(pageNum < (data.totalPages || 1));
      setPage(pageNum);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [dialect, contentType]);

  // Initial load
  useEffect(() => {
    searchContent('', 1);
  }, [dialect, contentType, searchContent]);

  // Debounced search on keyword change
  useEffect(() => {
    const timeout = setTimeout(() => {
      searchContent(keyword, 1);
    }, 300);

    return () => clearTimeout(timeout);
  }, [keyword, searchContent]);

  const loadMore = () => {
    if (!loading && hasMore) {
      searchContent(keyword, page + 1, true);
    }
  };

  const getTitle = (item) => {
    // Try to get English title from meta
    if (item.movie?.meta?.en?.title) return item.movie.meta.en.title;
    if (item.show?.meta?.en?.title) return item.show.meta.en.title;
    return item.title || 'Untitled';
  };

  const getThumbnail = (item) => {
    if (item.thumbnailURL) return item.thumbnailURL;
    // Try to get from meta
    const meta = item.movie?.meta?.en || item.show?.meta?.en;
    if (meta?.thumbnails?.horizontal?.ratio1?.sourceLink) {
      return meta.thumbnails.horizontal.ratio1.sourceLink;
    }
    return null;
  };

  return (
    <div className="content-search">
      <div className="search-input-wrapper">
        <input
          type="text"
          placeholder={`Search ${contentType === 'movie' ? 'movies' : 'shows'}...`}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="search-input"
        />
        {loading && <span className="search-spinner"></span>}
      </div>

      {error && <div className="search-error">{error}</div>}

      <div className="content-results">
        {results.length === 0 && !loading && (
          <div className="no-results">
            No {contentType === 'movie' ? 'movies' : 'shows'} found
          </div>
        )}

        {results.map((item) => (
          <div
            key={item.slug || item._id}
            className="content-item"
            onClick={() => onSelect(item)}
          >
            <div className="content-thumbnail">
              {getThumbnail(item) ? (
                <img src={getThumbnail(item)} alt={getTitle(item)} />
              ) : (
                <div className="thumbnail-placeholder">
                  {contentType === 'movie' ? '🎬' : '📺'}
                </div>
              )}
            </div>
            <div className="content-info">
              <div className="content-title">{getTitle(item)}</div>
              {item.releaseDate && (
                <div className="content-meta">
                  {new Date(item.releaseDate).getFullYear()}
                </div>
              )}
              {item.format && (
                <span className="content-format">{item.format}</span>
              )}
            </div>
          </div>
        ))}

        {hasMore && (
          <button
            type="button"
            className="load-more-button"
            onClick={loadMore}
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Load More'}
          </button>
        )}
      </div>
    </div>
  );
}
