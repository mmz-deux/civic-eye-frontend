import React from 'react';
import { AnimatePresence } from 'motion/react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition';
import { useCivic } from '../context/CivicContext';
import { DashboardPage } from '../pages/DashboardPage';
import { HeatmapPage } from '../pages/HeatmapPage';
import { LoginPage } from '../pages/LoginPage';
import { ProfilePage } from '../pages/ProfilePage';
import { RegisterPage } from '../pages/RegisterPage';
import { ReportComplaintPage } from '../pages/ReportComplaintPage';
import { TrackComplaintPage } from '../pages/TrackComplaintPage';

export const AppRoutes: React.FC = () => {
  const { isAuthenticated } = useCivic();
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
        />
        <Route
          path="/login"
          element={
            <PageTransition>
              <LoginPage />
            </PageTransition>
          }
        />
        <Route
          path="/register"
          element={
            <PageTransition>
              <RegisterPage />
            </PageTransition>
          }
        />
        <Route
          path="/dashboard"
          element={
            <PageTransition>
              <DashboardPage />
            </PageTransition>
          }
        />
        <Route
          path="/report"
          element={
            <PageTransition>
              <ReportComplaintPage />
            </PageTransition>
          }
        />
        <Route
          path="/track"
          element={
            <PageTransition>
              <TrackComplaintPage />
            </PageTransition>
          }
        />
        <Route
          path="/track/:id"
          element={
            <PageTransition>
              <TrackComplaintPage />
            </PageTransition>
          }
        />
        <Route
          path="/heatmap"
          element={
            <PageTransition>
              <HeatmapPage />
            </PageTransition>
          }
        />
        <Route
          path="/profile"
          element={
            <PageTransition>
              <ProfilePage />
            </PageTransition>
          }
        />
        <Route
          path="*"
          element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
        />
      </Routes>
    </AnimatePresence>
  );
};
