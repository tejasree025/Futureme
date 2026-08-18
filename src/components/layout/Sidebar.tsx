import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Wallet, Heart, Target, PieChart, Sparkles, User } from 'lucide-react';

// ============================================
// NAV ITEMS — 7-item navigation
// ============================================
const NAV_ITEMS = [
  { path: '/',       label: 'Home',   icon: Home },
  { path: '/money',  label: 'Money',  icon: Wallet },
  { path: '/budget', label: 'Budget', icon: PieChart },
  { path: '/wants',  label: 'Wants',  icon: Heart },
  { path: '/goals',  label: 'Goals',  icon: Target },
  { path: '/future', label: 'Future', icon: Sparkles },
  { path: '/me',     label: 'Me',     icon: User },
];

// ============================================
// DESKTOP SIDEBAR — minimal, floating feel
// ============================================
export const Sidebar: React.FC = () => {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <div style={{ padding: '1.75rem 1.25rem 1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>🌱</span>
          <span style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--text-primary)' }}>
            FutureMe
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '0 0.75rem', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <Icon size={17} strokeWidth={1.75} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

// ============================================
// MOBILE BOTTOM NAV
// ============================================
export const BottomNav: React.FC = () => {
  const location = useLocation();

  return (
    <nav className="bottom-nav">
      {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
        const isActive = path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);
        return (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={`bottom-nav-item${isActive ? ' active' : ''}`}
          >
            <Icon size={20} strokeWidth={isActive ? 2.25 : 1.75} />
            <span>{label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};
