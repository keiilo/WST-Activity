import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useProfile } from '../api/ProfileContext';
import { useTheme } from '../api/ThemeContext';
import Icon from './icons';

// Sidebar navigation (stacks into a top bar on small screens — see Layout.css)
export default function Navbar() {
  const { profile } = useProfile();
  const { theme, toggleTheme } = useTheme();

  // NavLink passes { isActive } so the current page can be highlighted
  const linkClass = ({ isActive }) => 'side-link' + (isActive ? ' is-active' : '');
  const initial = profile.name ? profile.name.charAt(0).toUpperCase() : '?';

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-badge">LR</span>
        <span>Laravel + React</span>
        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
        </button>
      </div>

      <div className="sidebar-section">Menu</div>
      <nav className="sidebar-links">
        <NavLink to="/dashboard" className={linkClass}><Icon name="dashboard" />Dashboard</NavLink>
        {/* "end" keeps this link from staying active on /product/create */}
        <NavLink to="/product" end className={linkClass}><Icon name="box" />Product Catalog</NavLink>
        <NavLink to="/product/create" className={linkClass}><Icon name="plus" />Add Product</NavLink>
        <NavLink to="/about" className={linkClass}><Icon name="user" />About Me</NavLink>
      </nav>

      <Link to="/about" className="sidebar-user" title="Edit your profile">
        <span className="user-avatar">{initial}</span>
        <div className="user-meta">
          <strong>{profile.name}</strong>
          <span>{profile.title || 'View profile'}</span>
        </div>
        <span className="logout-btn" aria-hidden="true">
          <Icon name="edit" size={16} />
        </span>
      </Link>
    </aside>
  );
}
