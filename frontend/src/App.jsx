import { BrowserRouter as Router, Routes, Route, Link, NavLink } from 'react-router-dom';
import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Analytics from './pages/Analytics';
import Favorites from './pages/Favorites';
import History from './pages/History';
import Subscribe from './pages/Subscribe';
import AuthModal from './components/AuthModal';
import './index.css';

function AppContent() {
  const { user, logout } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);

  return (
    <Router>
      <div className="app">
        <header className="header">
          <div className="container header-content">
            <Link to="/" className="logo">
              ⚖️ Regulation Alert System
            </Link>
            <nav className="nav">
              <NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''}>
                🏠 Home
              </NavLink>
              <NavLink to="/analytics" className={({ isActive }) => isActive ? 'active' : ''}>
                📊 Analytics
              </NavLink>
              <NavLink to="/subscribe" className={({ isActive }) => isActive ? 'active' : ''}>
                🔔 Subscribe
              </NavLink>
              {user && (
                <>
                  <NavLink to="/favorites" className={({ isActive }) => isActive ? 'active' : ''}>
                    ⭐ Favorites
                  </NavLink>
                  <NavLink to="/history" className={({ isActive }) => isActive ? 'active' : ''}>
                    📚 History
                  </NavLink>
                </>
              )}
            </nav>
            <div className="user-section">
              {user ? (
                <div className="user-menu">
                  <span className="user-name">👤 {user.name || user.email}</span>
                  <button className="btn btn-secondary" onClick={logout}>
                    Logout
                  </button>
                </div>
              ) : (
                <button className="btn btn-primary" onClick={() => setShowAuthModal(true)}>
                  Login / Register
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/subscribe" element={<Subscribe />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/history" element={<History />} />
          </Routes>
        </main>

        <footer style={{ 
          textAlign: 'center', 
          padding: '2rem', 
          color: 'white',
          opacity: 0.8 
        }}>
          <p>© 2025 Regulation Alert System | Powered by PRS India BillTrack</p>
          <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
            Big Data Analytics Platform for Indian Parliamentary Bills
          </p>
        </footer>

        {showAuthModal && (
          <AuthModal onClose={() => setShowAuthModal(false)} />
        )}
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
