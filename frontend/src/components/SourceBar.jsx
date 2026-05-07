import { useState } from 'react';
import { refreshStories } from '../api/stories.js';
import { useToast } from '../context/ToastContext.jsx';
import { RefreshIcon } from './icons.jsx';

const HN_BASE = 'https://news.ycombinator.com';
const PRESETS = [
  { label: 'Front', path: '/' },
  { label: 'Newest', path: '/newest' },
  { label: 'Best', path: '/best' },
  { label: 'Ask', path: '/ask' },
  { label: 'Show', path: '/show' },
];

const SourceBar = ({ onRefreshed }) => {
  const toast = useToast();
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState('Front');

  const submit = async (targetUrl, presetLabel) => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await refreshStories(targetUrl ? { url: targetUrl } : {});
      toast.success(`Refreshed ${res.count} stories`);
      if (presetLabel) setActive(presetLabel);
      else if (targetUrl) setActive('Custom');
      onRefreshed?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Refresh failed');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      toast.error('Please enter a URL');
      return;
    }
    submit(trimmed);
  };

  const handlePreset = (preset) => {
    setUrl('');
    submit(`${HN_BASE}${preset.path}`, preset.label);
  };

  return (
    <section className="source-bar" aria-label="Story source">
      <form className="source-input-row" onSubmit={handleSubmit}>
        <div className="source-input-wrap">
          <span className="source-input-prefix">URL</span>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://news.ycombinator.com/newest"
            disabled={busy}
            aria-label="Source URL"
          />
        </div>
        <button
          type="submit"
          className="btn-primary source-fetch"
          disabled={busy}
        >
          <RefreshIcon className={busy ? 'spin' : ''} />
          {busy ? 'Fetching…' : 'Fetch'}
        </button>
      </form>

      <div className="source-chips">
        <span className="source-chips-label">Quick pick:</span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            className={`chip ${active === p.label ? 'active' : ''}`}
            onClick={() => handlePreset(p)}
            disabled={busy}
          >
            {p.label}
          </button>
        ))}
      </div>
    </section>
  );
};

export default SourceBar;
