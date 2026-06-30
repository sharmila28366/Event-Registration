import React, { useState, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { Compass, User, LogOut, CheckCircle, XCircle } from 'lucide-react';
import { AuthProvider, AuthContext } from './context/AuthContext';

import EventList from './pages/EventList';
import EventDetail from './pages/EventDetail';
import RegisterForm from './pages/RegisterForm';
import MyRegistrations from './pages/MyRegistrations';
import AdminDashboard from './pages/AdminDashboard';
import AddEvent from './pages/AddEvent';
import EditEvent from './pages/EditEvent';
import Login from './pages/Login';
import Signup from './pages/Signup';

const Navigation = () => {
  const location = useLocation();
  const { user, logout } = useContext(AuthContext);

  return (
    <header className="app-header">
      <nav className="navbar">
        <Link to="/" className="nav-brand">
          <Compass size={24} style={{ strokeWidth: 3 }} />
          <span>VibeRegistry</span>
        </Link>
        <div className="nav-links">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
            Explore Events
          </Link>
          {user && (
            <Link
              to="/my-registrations"
              className={`nav-link ${location.pathname === '/my-registrations' ? 'active' : ''}`}
            >
              My Bookings
            </Link>
          )}
          {user && user.role === 'admin' && (
            <Link to="/admin" className={`nav-link ${location.pathname.startsWith('/admin') ? 'active' : ''}`}>
              Admin Panel
            </Link>
          )}
          
          {user ? (
            <div className="nav-user-badge" style={{ gap: '1rem', cursor: 'pointer' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <User size={14} />
                <span>{user.name}</span>
              </div>
              <LogOut size={16} onClick={logout} title="Logout" />
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <Link to="/login" className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>Login</Link>
              <Link to="/signup" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>Sign Up</Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return null;

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/" />;
  }

  return children;
};

const AppContent = () => {
  const { user } = useContext(AuthContext);
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 4000);
  };

  const handleRegisterSuccess = (email, name) => {
    showToast('Registration complete! Your seat is secured.', 'success');
  };

  const handleCancelSuccess = () => {
    showToast('Registration successfully cancelled.', 'success');
  };

  return (
    <div className="app-container">
      <Navigation />

      <main className="main-content">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          <Route path="/" element={<EventList />} />
          <Route path="/events/:id" element={<EventDetail />} />
          
          {/* Protected Routes */}
          <Route
            path="/register/:eventId"
            element={
              <ProtectedRoute>
                <RegisterForm
                  currentUser={user}
                  onRegisterSuccess={handleRegisterSuccess}
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-registrations"
            element={
              <ProtectedRoute>
                <MyRegistrations
                  currentUserEmail={user?.email}
                  onCancelSuccess={handleCancelSuccess}
                />
              </ProtectedRoute>
            }
          />
          
          {/* Admin Routes */}
          <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/add-event" element={<ProtectedRoute adminOnly><AddEvent /></ProtectedRoute>} />
          <Route path="/admin/edit-event/:id" element={<ProtectedRoute adminOnly><EditEvent /></ProtectedRoute>} />
        </Routes>
      </main>

      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            {toast.type === 'success' ? <CheckCircle size={16} /> : <XCircle size={16} />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
};

export default App;
