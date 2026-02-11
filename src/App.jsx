
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import ErrorBoundary from './components/ErrorBoundary';
import MainLayout from './layouts/MainLayout';

// Views
import AuthView from './views/AuthView';
import OnboardingView from './views/OnboardingView';
import DailyView from './views/DailyView';
import TasksView from './views/TasksView';
import DSATrackerView from './views/DSATrackerView';
import ProfileView from './views/ProfileView';
import ReferralsView from './views/ReferralsView';
import SettingsView from './views/SettingsView';
import ProjectsView from './views/ProjectsView';
import AdminPanelView from './views/AdminPanelView';

// Basic Auth Check (just needs to be logged in)
const RequireAuth = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading...</div>;
  if (!user) return <Navigate to="/auth" replace />;
  return children;
};

// Full Profile Check (needs login + profile setup)
const ProtectedRoute = ({ children }) => {
  const { user, profile, loading } = useAuth();

  if (loading) return <div className="loading-screen">Loading...</div>;
  if (!user) return <Navigate to="/auth" replace />;

  // If user has no profile data (college_year is key), send to onboarding
  // We only run this check if we are NOT already on /onboarding
  if (profile && !profile.college_year) {
    // This is handled by routing structure (ProtectedRoute wraps main layout)
    return <Navigate to="/onboarding" replace />;
  }

  return children;
};

// Admin Route Wrapper
const AdminRoute = ({ children }) => {
  const { profile, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading...</div>;
  if (profile?.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
};

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ToastProvider>
          <div className="app-container">
            <Routes>
              {/* Public Routes */}
              <Route path="/auth" element={<AuthView />} />

              {/* Onboarding - Needs Auth but NOT Profile (since it creates the profile) */}
              <Route path="/onboarding" element={
                <RequireAuth>
                  <OnboardingView />
                </RequireAuth>
              } />

              {/* Main App Routes - Needs Auth AND Profile */}
              <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<DailyView />} />
                <Route path="tasks" element={<TasksView />} />
                <Route path="dsa" element={<DSATrackerView />} />
                <Route path="referrals" element={<ReferralsView />} />
                <Route path="profile" element={<ProfileView />} />
                <Route path="settings" element={<SettingsView />} />
                <Route path="projects" element={<ProjectsView />} />

                {/* Admin */}
                <Route path="admin" element={<AdminRoute><AdminPanelView /></AdminRoute>} />
              </Route>

              {/* Catch all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
