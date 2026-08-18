import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

interface Props {
  children: React.ReactNode;
}

// ============================================
// PROTECTED ROUTE
// Redirects to /login if user is not authenticated
// Shows loading while auth state resolves
// ============================================

export const ProtectedRoute: React.FC<Props> = ({ children }) => {
  const { user, loading, isFirebaseReady } = useAuth();
  const location = useLocation();

  // While auth state is resolving, show a subtle loader
  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', background: 'var(--bg-base)',
        flexDirection: 'column', gap: 16,
      }}>
        <div style={{ fontSize: 36 }}>🌱</div>
        <p style={{ fontSize: 14, color: 'var(--text-disabled)' }}>Loading your space...</p>
      </div>
    );
  }

  // If Firebase is not configured, allow access (dev mode)
  if (!isFirebaseReady) {
    return <>{children}</>;
  }

  // Not authenticated → redirect to login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
