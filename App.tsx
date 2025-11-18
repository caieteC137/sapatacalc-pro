
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import NewCalculationPage from './pages/NewCalculationPage';
import ResultsPage from './pages/ResultsPage';
import Layout from './components/Layout';
import Spinner from './components/Spinner';

const PrivateRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Spinner />
      </div>
    );
  }

  return session ? children : <Navigate to="/auth" />;
};

const AppRoutes: React.FC = () => {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Spinner />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/auth" element={session ? <Navigate to="/dashboard" /> : <AuthPage />} />
      <Route path="/dashboard" element={<PrivateRoute><Layout><DashboardPage /></Layout></PrivateRoute>} />
      <Route path="/new-calculation" element={<PrivateRoute><Layout><NewCalculationPage /></Layout></PrivateRoute>} />
      <Route path="/results/:id" element={<PrivateRoute><Layout><ResultsPage /></Layout></PrivateRoute>} />
      <Route path="*" element={<Navigate to={session ? "/dashboard" : "/auth"} />} />
    </Routes>
  )
}

const App: React.FC = () => {
  return (
    <AuthProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AuthProvider>
  );
};

export default App;
