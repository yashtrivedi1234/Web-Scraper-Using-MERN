import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchBookmarks } from '../api/stories.js';
import StoryItem from '../components/StoryItem.jsx';
import SkeletonList from '../components/SkeletonList.jsx';

const BookmarksPage = () => {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await fetchBookmarks();
        if (alive) setStories(data.stories);
      } catch (e) {
        if (alive)
          setError(e.response?.data?.message || 'Failed to load bookmarks');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const handleToggle = (id, bookmarked) => {
    if (!bookmarked) {
      setStories((arr) => arr.filter((s) => s._id !== id));
    }
  };

  return (
    <div className="container">
      <header className="page-header">
        <div>
          <h1>Your bookmarks</h1>
          <p className="page-subtitle">Stories you've saved to read later</p>
        </div>
        {stories.length > 0 && (
          <span className="count-pill">{stories.length} saved</span>
        )}
      </header>

      {loading && <SkeletonList count={4} />}

      {!loading && error && <div className="alert">{error}</div>}

      {!loading && !error && stories.length === 0 && (
        <div className="empty">
          <div className="empty-icon">🔖</div>
          <h3>No bookmarks yet</h3>
          <p>
            Tap <strong>Save</strong> on any story from{' '}
            <Link to="/" style={{ color: 'var(--accent)' }}>Top stories</Link> to keep it here.
          </p>
        </div>
      )}

      {!loading && stories.length > 0 && (
        <ul className="story-list">
          {stories.map((s, i) => (
            <StoryItem
              key={s._id}
              story={s}
              index={i + 1}
              onToggle={handleToggle}
            />
          ))}
        </ul>
      )}
    </div>
  );
};

export default BookmarksPage;
