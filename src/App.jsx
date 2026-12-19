// src/App.jsx - Yorkshire Digital Monie React App Entry & SPA Router
import React, { useState, useEffect } from 'react';
import { store } from './services/store';
import Landing from './views/Landing';
import Login from './views/Login';
import Register from './views/Register';
import Dashboard from './views/Dashboard';
import Admin from './views/Admin';
import AdminLogin from './views/AdminLogin';
import FirebaseLoginDemo from './views/FirebaseLoginDemo';
import OnlineHelp from './views/OnlineHelp';


const normalizePath = (path) => {
  if (!path) return '/';
  let p = path.trim();
  // Strip trailing dots (e.g. copied from text)
  p = p.replace(/\.+$/, '');
  // Strip /unity base prefix if present
  if (p === '/unity' || p === '/unity/') {
    return '/';
  }
  if (p.startsWith('/unity/')) {
    p = p.slice('/unity'.length);
  }
  // Strip trailing slash if it's not the root path
  if (p.length > 1 && p.endsWith('/')) {
    p = p.slice(0, -1);
  }
  return p || '/';
};

function App() {
  const [currentPath, setCurrentPath] = useState(normalizePath(window.location.pathname));
  const [currentUser, setCurrentUser] = useState(store.getCurrentUser());
  const [loading, setLoading] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeOut(true);
      const removeTimer = setTimeout(() => {
        setLoading(false);
      }, 500);
      return () => clearTimeout(removeTimer);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);


  // Listen to browser navigation buttons (Back / Forward)
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
      setCurrentUser(store.getCurrentUser());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (path) => {
    const normalized = normalizePath(path);
    const hasUnityBase = window.location.pathname === '/unity' || window.location.pathname.startsWith('/unity/');
    const targetUrl = hasUnityBase
      ? (normalized === '/' ? '/unity/' : `/unity${normalized}`)
      : normalized;
    window.history.pushState({}, '', targetUrl);
    setCurrentPath(normalized);
    setCurrentUser(store.getCurrentUser());
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    if (user.role === 'admin') {
      navigateTo('/admin');
    } else {
      navigateTo('/dashboard');
    }
  };

  const handleLogout = () => {
    store.logoutUser();
    setCurrentUser(null);
    navigateTo('/');
  };

  useEffect(() => {
    if (currentUser?.status === 'suspended') {
      alert('Your vault has been suspended. Please contact security support.');
      store.logoutUser();
      setCurrentUser(null);
      navigateTo('/login');
    }
  }, [currentUser]);

  // Routing Logic & Route Guards
  const renderView = () => {
    // If not authenticated, redirect secure routes to login/admin-login
    if (currentPath === '/dashboard' && !currentUser) {
      return <Login onNavigate={navigateTo} onLoginSuccess={handleLoginSuccess} />;
    }
    if (currentPath === '/admin' && !currentUser) {
      return <AdminLogin onNavigate={navigateTo} onLoginSuccess={handleLoginSuccess} />;
    }

    // Route checks
    switch (currentPath) {
      case '/':
        return <Landing user={currentUser} onNavigate={navigateTo} />;

      case '/login':
        if (currentUser) {
          return currentUser.role === 'admin'
            ? <Admin user={currentUser} onLogout={handleLogout} onNavigate={navigateTo} />
            : <Dashboard user={currentUser} onLogout={handleLogout} onNavigate={navigateTo} />;
        }
        return <Login onNavigate={navigateTo} onLoginSuccess={handleLoginSuccess} />;

      case '/AdminLogin':
        if (currentUser) {
          return currentUser.role === 'admin'
            ? <Admin user={currentUser} onLogout={handleLogout} onNavigate={navigateTo} />
            : <Dashboard user={currentUser} onLogout={handleLogout} onNavigate={navigateTo} />;
        }
        return <AdminLogin onNavigate={navigateTo} onLoginSuccess={handleLoginSuccess} />;

      case '/register':
        if (currentUser) {
          return <Dashboard user={currentUser} onLogout={handleLogout} onNavigate={navigateTo} />;
        }
        return <Register onNavigate={navigateTo} onLoginSuccess={handleLoginSuccess} />;

      case '/dashboard':
        // Guard against Admin trying to view user dashboard directly
        if (currentUser.role === 'admin') {
          return <Admin user={currentUser} onLogout={handleLogout} onNavigate={navigateTo} />;
        }
        return <Dashboard user={currentUser} onLogout={handleLogout} onNavigate={navigateTo} />;

      case '/admin':
        // Guard against standard User trying to view Admin panel
        if (currentUser.role !== 'admin') {
          return <Dashboard user={currentUser} onLogout={handleLogout} onNavigate={navigateTo} />;
        }
        return <Admin user={currentUser} onLogout={handleLogout} onNavigate={navigateTo} />;

      case '/firebase-demo':
        return <FirebaseLoginDemo onNavigate={navigateTo} />;

      case '/online-help':
        return <OnlineHelp user={currentUser} onNavigate={navigateTo} />;

      default:
        // Fallback to landing
        return <Landing user={currentUser} onNavigate={navigateTo} />;
    }
  };

  return (
    <div className="app-container">
      {loading && (
        <div className={`preloader ${fadeOut ? 'fade-out' : ''}`}>
          <div className="preloader-logo-container">
            <div className="preloader-spinner"></div>
            <div className="preloader-logo-glow">
              <svg width="60" height="60" viewBox="0 0 100 100" fill="none">
                <circle cx="50" cy="50" r="45" fill="#008839" />
                <path d="M28 25V50C28 62.15 37.85 72 50 72C62.15 72 72 62.15 72 50V25" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" fill="none" />
                <path d="M42 25V50C42 54.42 45.58 58 50 58C54.42 58 58 54.42 58 50V25" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" fill="none" />
              </svg>
            </div>
          </div>
          <h1 className="preloader-brand">Unity Trust</h1>
          <p className="preloader-subtext">Banking that makes a difference</p>
        </div>
      )}
      {renderView()}
    </div>
  );
}

export default App;
