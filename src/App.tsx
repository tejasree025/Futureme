import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { useApp } from './context/AppContext';

// ============================================
// LAZY-LOADED PAGES
// ============================================
const Login = lazy(() => import('./pages/Login'));
const Onboarding = lazy(() => import('./pages/Onboarding'));
const Home = lazy(() => import('./pages/Home'));
const Money = lazy(() => import('./pages/Money'));
const Wants = lazy(() => import('./pages/Wants'));
const Goals = lazy(() => import('./pages/Goals'));
const Budget = lazy(() => import('./pages/Budget'));
const Future = lazy(() => import('./pages/Future'));
const Me = lazy(() => import('./pages/Me'));
const Buckets = lazy(() => import('./pages/Buckets'));
const Insights = lazy(() => import('./pages/Insights'));
const Coach = lazy(() => import('./pages/Coach'));

// ============================================
// LOADING FALLBACK
// ============================================
const PageLoader = () => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    height: '60vh', gap: 12,
  }}>
    <div style={{ fontSize: 24 }}>🌱</div>
    <span style={{ fontSize: 14, color: 'var(--text-disabled)' }}>Loading...</span>
  </div>
);

// ============================================
// ONBOARDING GATE
// Redirects new users to /onboarding before entering the app
// ============================================
const OnboardingGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state } = useApp();
  if (!state.isOnboarded) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
};

// ============================================
// APP ROUTER
// ============================================
function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public — no auth required */}
        <Route path="/login" element={<Login />} />

        {/* Onboarding — auth required, but no onboarded check */}
        <Route path="/onboarding" element={
          <ProtectedRoute>
            <Onboarding />
          </ProtectedRoute>
        } />

        {/* Protected app routes */}
        <Route path="/*" element={
          <ProtectedRoute>
            <OnboardingGate>
              <AppShell>
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/money" element={<Money />} />
                    <Route path="/wants" element={<Wants />} />
                    <Route path="/goals" element={<Goals />} />
                    <Route path="/budget" element={<Budget />} />
                    <Route path="/future" element={<Future />} />
                    <Route path="/me" element={<Me />} />
                    {/* Legacy routes — keep working */}
                    <Route path="/buckets" element={<Buckets />} />
                    <Route path="/insights" element={<Insights />} />
                    <Route path="/coach" element={<Coach />} />
                    <Route path="/wishlist" element={<Navigate to="/wants" replace />} />
                    <Route path="/settings" element={<Navigate to="/me" replace />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Suspense>
              </AppShell>
            </OnboardingGate>
          </ProtectedRoute>
        } />
      </Routes>
    </Suspense>
  );
}

export default App;
