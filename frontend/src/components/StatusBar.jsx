const formatRelative = (date) => {
  if (!date) return 'just now';
  const seconds = Math.max(1, Math.round((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
};

const StatusBar = ({ total, shown, lastUpdated }) => {
  return (
    <div className="status-bar" role="status">
      <span className="status-dot" aria-hidden="true" />
      <span>
        Live · updated <strong>{formatRelative(lastUpdated)}</strong>
      </span>
      <span className="status-divider" aria-hidden="true" />
      <span>
        Showing <strong>{shown}</strong>
        {typeof total === 'number' && total !== shown && (
          <>
            {' '}of <strong>{total}</strong>
          </>
        )}{' '}
        stor{shown === 1 ? 'y' : 'ies'}
      </span>
    </div>
  );
};

export default StatusBar;
