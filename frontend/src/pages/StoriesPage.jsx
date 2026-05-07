import { useEffect, useState, useCallback, useMemo } from 'react';
import { fetchStories } from '../api/stories.js';
import StoryItem from '../components/StoryItem.jsx';
import SkeletonList from '../components/SkeletonList.jsx';
import SourceBar from '../components/SourceBar.jsx';
import Toolbar from '../components/Toolbar.jsx';
import StatusBar from '../components/StatusBar.jsx';
import TopProgress from '../components/TopProgress.jsx';
import { ChevronLeftIcon, ChevronRightIcon } from '../components/icons.jsx';

const sortStories = (stories, mode) => {
  const arr = [...stories];
  switch (mode) {
    case 'comments':
      return arr.sort((a, b) => (b.commentsCount || 0) - (a.commentsCount || 0));
    case 'newest':
      return arr.sort((a, b) => {
        const ta = a.postedAt ? new Date(a.postedAt).getTime() : 0;
        const tb = b.postedAt ? new Date(b.postedAt).getTime() : 0;
        return tb - ta;
      });
    case 'rank':
      return arr.sort((a, b) => (a.rank || 9999) - (b.rank || 9999));
    case 'points':
    default:
      return arr.sort((a, b) => (b.points || 0) - (a.points || 0));
  }
};

const StoriesPage = () => {
  const [data, setData] = useState({
    stories: [],
    page: 1,
    totalPages: 1,
    total: 0,
    limit: 10,
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('points');
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = useCallback(async (p, { silent = false } = {}) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const res = await fetchStories({ page: p, limit: 10 });
      setData(res);
      setLastUpdated(new Date());
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load stories');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page, load]);

  const handleToggle = (id, bookmarked) => {
    setData((d) => ({
      ...d,
      stories: d.stories.map((s) =>
        s._id === id ? { ...s, isBookmarked: bookmarked } : s
      ),
    }));
  };

  const handleRefreshed = () => {
    if (page === 1) load(1, { silent: true });
    else setPage(1);
  };

  const visibleStories = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? data.stories.filter(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            (s.author && s.author.toLowerCase().includes(q))
        )
      : data.stories;
    return sortStories(filtered, sort);
  }, [data.stories, search, sort]);

  const startIdx = (data.page - 1) * data.limit;

  return (
    <div className="container">
      <TopProgress active={refreshing} />

      <header className="page-header">
        <div>
          <h1>Top stories</h1>
          <p className="page-subtitle">Fresh from Hacker News, ranked by points</p>
        </div>
        {data.total > 0 && (
          <span className="count-pill">{data.total} stories</span>
        )}
      </header>

      <SourceBar onRefreshed={handleRefreshed} />

      {!loading && !error && data.stories.length > 0 && (
        <>
          <StatusBar
            total={data.stories.length}
            shown={visibleStories.length}
            lastUpdated={lastUpdated}
          />
          <Toolbar
            search={search}
            onSearchChange={setSearch}
            sort={sort}
            onSortChange={setSort}
          />
        </>
      )}

      {loading && <SkeletonList count={10} />}

      {!loading && error && <div className="alert">{error}</div>}

      {!loading && !error && data.stories.length === 0 && (
        <div className="empty">
          <div className="empty-icon">📭</div>
          <h3>No stories yet</h3>
          <p>The scraper will populate this list shortly. Try refreshing in a moment.</p>
        </div>
      )}

      {!loading && !error && data.stories.length > 0 && (
        <>
          {visibleStories.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">🔍</div>
              <h3>No matches</h3>
              <p>
                No stories match "<strong>{search}</strong>". Try a different
                search.
              </p>
            </div>
          ) : (
            <ul className="story-list">
              {visibleStories.map((s, i) => (
                <StoryItem
                  key={s._id}
                  story={s}
                  index={
                    sort === 'rank' && !search
                      ? s.rank || startIdx + i + 1
                      : startIdx + i + 1
                  }
                  onToggle={handleToggle}
                />
              ))}
            </ul>
          )}

          {data.totalPages > 1 && (
            <div className="pagination">
              <button
                type="button"
                className="btn-secondary"
                disabled={data.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeftIcon /> Prev
              </button>
              <span>
                Page <strong style={{ color: 'var(--fg)' }}>{data.page}</strong> of {data.totalPages}
              </span>
              <button
                type="button"
                className="btn-secondary"
                disabled={data.page >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next <ChevronRightIcon />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default StoriesPage;
