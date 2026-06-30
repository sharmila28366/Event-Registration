import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, AlertCircle, Calendar, MapPin } from 'lucide-react';
import { API_BASE_URL } from '../config';

const RegisterForm = ({ currentUser, onRegisterSuccess }) => {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form Fields
  const [userName, setUserName] = useState(currentUser?.name || '');
  const [userEmail, setUserEmail] = useState(currentUser?.email || '');

  // Form Errors
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchEventSummary();
  }, [eventId]);

  // Sync with currentUser changes
  useEffect(() => {
    if (currentUser) {
      setUserName(currentUser.name || '');
      setUserEmail(currentUser.email || '');
    }
  }, [currentUser]);

  const fetchEventSummary = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/events/${eventId}`);
      if (!res.ok) {
        throw new Error('Event not found');
      }
      const data = await res.json();
      setEvent(data);
      if (data.totalSeats - data.registeredCount <= 0) {
        setError('This event is fully booked.');
      }
    } catch (err) {
      setError('Failed to fetch event summary details.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const tempErrors = {};
    if (!userName.trim()) {
      tempErrors.userName = 'Full name is required';
    } else if (userName.trim().length < 2) {
      tempErrors.userName = 'Name must be at least 2 characters';
    }

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!userEmail.trim()) {
      tempErrors.userEmail = 'Email address is required';
    } else if (!emailRegex.test(userEmail.trim())) {
      tempErrors.userEmail = 'Please enter a valid email address';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      setError('');
      
      const res = await fetch(`${API_BASE_URL}/registrations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentUser?.token}`,
        },
        body: JSON.stringify({
          eventId,
          userName: userName.trim(),
          userEmail: userEmail.trim().toLowerCase(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      setSuccess(true);
      if (onRegisterSuccess) {
        onRegisterSuccess(userEmail.trim().toLowerCase(), userName.trim());
      }
      
      // Navigate to My Registrations after 2 seconds
      setTimeout(() => {
        navigate('/my-registrations');
      }, 2500);

    } catch (err) {
      setError(err.message || 'An error occurred during registration.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
        <div style={{
          border: '4px solid rgba(255, 255, 255, 0.1)',
          borderLeftColor: 'var(--accent-indigo)',
          borderRadius: '50%',
          width: '40px',
          height: '40px',
          animation: 'spin 1s linear infinite'
        }}></div>
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <Link to={event ? `/events/${event._id}` : '/'} className="btn btn-secondary" style={{ marginBottom: '2rem' }}>
        <ArrowLeft size={16} /> Back to Details
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
        
        {success ? (
          <div className="glass" style={{ padding: '3rem', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
            <CheckCircle size={64} style={{ color: '#10b981', marginBottom: '1.5rem' }} />
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>Registration Successful!</h2>
            <p style={{ color: 'var(--text-sub)', marginBottom: '1.5rem' }}>
              Your seat has been reserved for <strong>{event?.title}</strong>.
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Redirecting you to your registrations list in a moment...
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
            {/* Event Summary Card */}
            {event && (
              <div className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--accent-purple)' }}>
                <span className="event-category-badge" style={{ position: 'static', display: 'inline-block', marginBottom: '0.5rem' }}>
                  {event.category}
                </span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>{event.title}</h3>
                
                <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-sub)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Calendar size={14} />
                    <span>{new Date(event.date).toLocaleDateString()}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <MapPin size={14} />
                    <span>{event.location}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <span style={{ color: 'var(--text-glow)', fontWeight: 600 }}>
                      {event.totalSeats - event.registeredCount} seats left
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Registration Form */}
            <div className="glass form-container" style={{ margin: 0, maxWidth: '100%' }}>
              <h2 className="form-title">Reserve Your Seat</h2>
              <p className="form-subtitle">Please enter your contact details below to secure your registration.</p>

              {error && (
                <div
                  style={{
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.2)',
                    color: '#f87171',
                    padding: '1rem',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.9rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginBottom: '1.5rem',
                  }}
                >
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="userName" className="form-label">Full Name</label>
                  <input
                    type="text"
                    id="userName"
                    className="form-input"
                    placeholder="Enter your name"
                    value={userName}
                    onChange={(e) => {
                      setUserName(e.target.value);
                      if (errors.userName) setErrors({ ...errors, userName: '' });
                    }}
                  />
                  {errors.userName && <span className="invalid-feedback">{errors.userName}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="userEmail" className="form-label">Email Address</label>
                  <input
                    type="email"
                    id="userEmail"
                    className="form-input"
                    placeholder="Enter your email address"
                    value={userEmail}
                    onChange={(e) => {
                      setUserEmail(e.target.value);
                      if (errors.userEmail) setErrors({ ...errors, userEmail: '' });
                    }}
                  />
                  {errors.userEmail && <span className="invalid-feedback">{errors.userEmail}</span>}
                </div>

                <div className="form-actions">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    disabled={submitting || (event && event.totalSeats - event.registeredCount <= 0)}
                  >
                    {submitting ? 'Processing...' : 'Confirm Registration'}
                  </button>
                  <Link to={`/events/${eventId}`} className="btn btn-secondary">
                    Cancel
                  </Link>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RegisterForm;
