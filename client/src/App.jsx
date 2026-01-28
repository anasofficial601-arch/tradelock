import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";
import api from './api';

import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Journal from './pages/Journal';
import Analytics from './pages/Analytics';
import Calendar from './pages/Calendar';
import Settings from './pages/Settings';
import Notebook from './pages/Notebook';
import ResetPassword from './pages/ResetPassword';


import PrivateRoute from './components/PrivateRoute';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);
      if (currentUser) {
        try {
          // 1. Set basic firebase user
          // 2. Fetch DB profile to get currency/settings
          const res = await api.get('/users/profile');
          setUser({ ...currentUser, ...res.data });
        } catch (error) {
          console.error("Error fetching user profile:", error);
          // Fallback to firebase user only if DB fails (e.g. first login before creation completes)
          setUser(currentUser);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-black text-white font-mono">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-emerald-500 tracking-widest uppercase text-sm">Initializing Protocol...</span>
        </div>
      </div>
    );
  }

  // Wrapper helper to update user state from child components (like Settings)
  const handleUserUpdate = (updates) => {
    setUser(prev => ({ ...prev, ...updates }));
  };

  return (
    <div className="bg-black min-h-screen text-gray-100 font-sans selection:bg-emerald-500/30">
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/signup" element={user ? <Navigate to="/dashboard" /> : <Signup />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute user={user}>
              <Dashboard user={user} onUpdate={handleUserUpdate} />
            </PrivateRoute>
          }
        />
        <Route
          path="/journal"
          element={
            <PrivateRoute user={user}>
              <Journal user={user} />
            </PrivateRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <PrivateRoute user={user}>
              <Analytics user={user} />
            </PrivateRoute>
          }
        />
        <Route
          path="/calendar"
          element={
            <PrivateRoute user={user}>
              <Calendar user={user} />
            </PrivateRoute>
          }
        />
        <Route
          path="/notebook"
          element={
            <PrivateRoute user={user}>
              <Notebook user={user} />
            </PrivateRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <PrivateRoute user={user}>
              <Settings user={user} onUpdate={handleUserUpdate} />
            </PrivateRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
