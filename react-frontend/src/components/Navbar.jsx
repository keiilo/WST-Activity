import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../api/AuthContext';
import { useTheme } from '../api/ThemeContext';
import Icon from './icons';

// Sidebar navigation (stacks into a top bar on small screens — see Layout.css)
export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // NavLink passes { isActive } so the current page can be highlighted
  const linkClass = ({ isActive }) => 'side-link' + (isActive ? ' is-active' : '');
  const initial = user && user.name ? user.name.charAt(0).toUpperCase() : '?';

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

      <div className="sidebar-user">
        <span className="user-avatar">{initial}</span>
        <div className="user-meta">
          <strong>{user && user.name}</strong>
          <span>Signed in</span>
        </div>
        <button onClick={handleLogout} className="logout-btn" title="Logout" aria-label="Logout">
          <Icon name="logout" />
        </button>
      </div>
    </aside>
  );
}
