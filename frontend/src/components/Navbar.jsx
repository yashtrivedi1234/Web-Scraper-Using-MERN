import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { SunIcon, MoonIcon, LogoutIcon } from './icons.jsx';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.show('Logged out');
    navigate('/');
  };

  const initial = user?.username?.[0] || '?';

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand" aria-label="HN Reader home">
          <span className="brand-mark">Y</span>
          <span>HN Reader</span>
        </Link>

        <NavLink
          to="/"
          end
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          Top
        </NavLink>
        {user && (
          <NavLink
            to="/bookmarks"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Bookmarks
          </NavLink>
        )}

        <span className="spacer" />

        <button
          type="button"
          onClick={toggle}
          className="icon-btn"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>

        {user ? (
          <>
            <span className="user-pill" title={user.email}>
              <span className="avatar">{initial}</span>
              {user.username}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="icon-btn"
              aria-label="Log out"
              title="Log out"
            >
              <LogoutIcon />
            </button>
          </>
        ) : (
          <>
            <NavLink
              to="/login"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Log in
            </NavLink>
            <NavLink
              to="/register"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              style={{ color: 'var(--accent)' }}
            >
              Sign up
            </NavLink>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
