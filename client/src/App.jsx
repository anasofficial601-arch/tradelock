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
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';


import PrivateRoute from './components/PrivateRoute';
import SplashScreen from './components/SplashScreen';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  const refreshUser = async (currentUser = user) => {
    if (!currentUser) return;
    try {
      console.log('🔄 Refreshing User Profile...');
      const res = await api.get('/users/me');
      // Ensure the ENTIRE backend user object replaces the state, along with standard firebase fields
      const freshUser = {
        uid: currentUser.uid,
        emailVerified: currentUser.emailVerified,
        ...res.data
      };

      setUser(freshUser);
      localStorage.setItem('tradelock_user', JSON.stringify(freshUser));
      console.log('✅ User Profile Refreshed');
      return freshUser;
    } catch (error) {
      console.error("❌ Failed to refresh user profile:", error);
    }
  };

  useEffect(() => {
    // 0. Instant Load from LocalStorage (Silent Start)
    const cachedUser = localStorage.getItem('tradelock_user');
    if (cachedUser) {
      console.log('⚡ Instant Load from Cache');
      setUser(JSON.parse(cachedUser));
      setLoading(false); // Show UI immediately
    }

    // Wake up the backend on initial load
    const wakeBackend = async () => {
      try {
        const res = await api.get('/users/me');
      } catch (error) {
        // We just want to wait for the server to respond (even with 401)
        console.log("Backend awake status:", error?.response?.status);
      } finally {
        setIsInitialLoading(false);
      }
    };
    wakeBackend();

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      // Don't set loading=true here if we already have cache to avoid flicker
      if (!cachedUser) setLoading(true);

      if (currentUser) {
        try {
          console.log('🔄 Silent Sync: Fetching fresh DB profile...');
          // 1. Fetch Fresh Data
          await refreshUser(currentUser);

        } catch (error) {
          // If 404, it just means the user isn't in MongoDB yet (new signup race condition).
          // This is expected and handled by Login.jsx later.
          if (error.response && error.response.status === 404) {
            console.log("ℹ️ Silent Sync: User profile not created yet.");
          } else {
            console.error("❌ Silent Sync Error:", error);
          }

          // Only fallback if we don't have cache
          if (!cachedUser) setUser(currentUser);
        }
      } else {
        // Logout / No Session
        setUser(null);
        localStorage.removeItem('tradelock_user');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading || isInitialLoading) {
    return <SplashScreen />;
  }

  // Wrapper helper to update user state from child components (like Settings)
  // Wrapper helper to update user state from child components (like Settings)
  const handleUserUpdate = (updates) => {
    setUser(prev => {
      const newUser = { ...prev, ...updates };
      localStorage.setItem('tradelock_user', JSON.stringify(newUser));
      return newUser;
    });
  };



  return (
    <div className="w-full min-h-screen px-0 bg-black text-gray-100 font-sans selection:bg-emerald-500/30 overflow-x-hidden">
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <LandingPage />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/signup" element={user ? <Navigate to="/dashboard" /> : <Signup />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsOfService />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute user={user}>
              <Dashboard user={user} onUpdate={handleUserUpdate} refreshUser={refreshUser} />
            </PrivateRoute>
          }
        />
        <Route
          path="/journal"
          element={
            <PrivateRoute user={user}>
              <Journal user={user} onUpdate={handleUserUpdate} />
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
