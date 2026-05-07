import { SearchIcon } from './icons.jsx';

const Toolbar = ({ search, onSearchChange, sort, onSortChange }) => {
  return (
    <div className="toolbar">
      <div className="search-wrap">
        <SearchIcon width={14} height={14} />
        <input
          type="search"
          placeholder="Search stories by title or author…"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search stories"
        />
        {search && (
          <button
            type="button"
            className="search-clear"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>
      <div className="select-wrap">
        <select
          className="select"
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort stories"
        >
          <option value="points">Most points</option>
          <option value="comments">Most comments</option>
          <option value="newest">Newest</option>
          <option value="rank">HN rank</option>
        </select>
      </div>
    </div>
  );
};

export default Toolbar;
