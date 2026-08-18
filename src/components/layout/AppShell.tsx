import React from 'react';
import { Sidebar, BottomNav } from './Sidebar';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-base)' }}>
      {/* Desktop sidebar — hidden on mobile */}
      <div style={{ display: 'none' }} className="desktop-sidebar-wrapper">
        <Sidebar />
      </div>

      {/* Actual sidebar always rendered, CSS controls visibility */}
      <Sidebar />

      {/* Main content area */}
      <main
        style={{
          flex: 1,
          marginLeft: 240,
          minHeight: '100vh',
          overflowY: 'auto',
        }}
        className="app-main"
      >
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.5rem 5rem' }}>
          {children}
        </div>
      </main>

      {/* Mobile bottom nav */}
      <div className="mobile-bottom-nav">
        <BottomNav />
      </div>

      <style>{`
        @media (max-width: 768px) {
          .sidebar {
            display: none !important;
          }
          .app-main {
            margin-left: 0 !important;
          }
          .mobile-bottom-nav {
            display: block;
          }
        }
        @media (min-width: 769px) {
          .mobile-bottom-nav {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};
