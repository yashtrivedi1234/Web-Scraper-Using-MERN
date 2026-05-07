import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { toggleBookmark } from '../api/stories.js';
import { ArrowUpIcon, BookmarkIcon, CommentIcon } from './icons.jsx';

const getDomain = (url) => {
  try {
    return url ? new URL(url).hostname.replace(/^www\./, '') : '';
  } catch {
    return '';
  }
};

const StoryItem = ({ story, index, onToggle }) => {
  const { user } = useAuth();
  const toast = useToast();
  const [bookmarked, setBookmarked] = useState(!!story.isBookmarked);
  const [busy, setBusy] = useState(false);

  const handleBookmark = async () => {
    if (!user || busy) return;
    setBusy(true);
    const prev = bookmarked;
    setBookmarked(!prev);
    try {
      const res = await toggleBookmark(story._id);
      setBookmarked(res.bookmarked);
      onToggle?.(story._id, res.bookmarked);
      toast.success(res.bookmarked ? 'Saved to bookmarks' : 'Removed from bookmarks');
    } catch (err) {
      setBookmarked(prev);
      toast.error(err.response?.data?.message || 'Could not update bookmark');
    } finally {
      setBusy(false);
    }
  };

  const domain = getDomain(story.url);

  return (
    <li className="story">
      <span className="story-rank">{index}.</span>
      <div className="story-body">
        <div>
          {story.url ? (
            <a
              href={story.url}
              target="_blank"
              rel="noopener noreferrer"
              className="story-title"
            >
              {story.title}
            </a>
          ) : (
            <span className="story-title">{story.title}</span>
          )}
          {domain && <span className="story-domain">{domain}</span>}
        </div>
        <div className="story-meta">
          <span className="story-meta-item">
            <ArrowUpIcon width={12} height={12} />
            <strong>{story.points}</strong>
          </span>
          <span className="story-meta-item">
            by <strong>{story.author}</strong>
          </span>
          {story.postedTime && (
            <span
              className="story-meta-item"
              title={
                story.postedAt
                  ? new Date(story.postedAt).toLocaleString()
                  : story.postedTime
              }
            >
              {story.postedTime}
            </span>
          )}
          {story.commentsCount > 0 && (
            <span className="story-meta-item">
              <CommentIcon width={12} height={12} />
              {story.commentsCount}
            </span>
          )}
        </div>
      </div>
      {user && (
        <button
          className={`bookmark-btn ${bookmarked ? 'active' : ''}`}
          onClick={handleBookmark}
          disabled={busy}
          aria-pressed={bookmarked}
          aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark this story'}
        >
          <BookmarkIcon filled={bookmarked} />
          {bookmarked ? 'Saved' : 'Save'}
        </button>
      )}
    </li>
  );
};

export default StoryItem;
