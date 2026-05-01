import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const nav = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/projects', label: 'Projects', icon: '📁' },
  { to: '/tasks', label: 'Tasks', icon: '✅' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">T</div>
        <h1>TaskFlow</h1>
      </div>
      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Menu</div>
        {nav.map(item => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <span>{item.icon}</span> {item.label}
          </NavLink>
        ))}
        {user?.role === 'admin' && (
          <>
            <div className="sidebar-section-label">Admin</div>
            <NavLink to="/team" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <span>👥</span> Team
            </NavLink>
          </>
        )}
      </nav>
      <div className="sidebar-user">
        <div className="sidebar-user-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
        <div className="sidebar-user-info">
          <div className="sidebar-user-name">{user?.name}</div>
          <div className="sidebar-user-role">{user?.role}</div>
        </div>
        <button className="btn-icon" onClick={logout} title="Logout">🚪</button>
      </div>
    </aside>
  );
}
