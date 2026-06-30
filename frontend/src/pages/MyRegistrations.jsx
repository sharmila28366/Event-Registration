import React, { useState, useEffect, useContext } from 'react';
import { Mail, Calendar, MapPin, XCircle, Search, AlertCircle, RefreshCw } from 'lucide-react';
import { API_BASE_URL } from '../config';
import { AuthContext } from '../context/AuthContext';

const MyRegistrations = ({ currentUserEmail, onCancelSuccess }) => {
  const { user } = useContext(AuthContext);
  const [emailInput, setEmailInput] = useState(currentUserEmail || '');
  const [activeEmail, setActiveEmail] = useState(currentUserEmail || '');
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  // Sync with global user switcher email
  useEffect(() => {
    if (currentUserEmail) {
      setEmailInput(currentUserEmail);
      setActiveEmail(currentUserEmail);
    }
  }, [currentUserEmail]);

  useEffect(() => {
    if (activeEmail) {
      fetchRegistrations();
    } else {
      setRegistrations([]);
    }
  }, [activeEmail]);

  const fetchRegistrations = async () => {
    if (!activeEmail) return;
    try {
      setLoading(true);
      setError('');
      const res = await fetch(`${API_BASE_URL}/registrations/my?email=${encodeURIComponent(activeEmail)}`, {
        headers: {
          'Authorization': `Bearer ${user?.token}`,
        },
      });
      if (!res.ok) {
        throw new Error('Failed to retrieve registrations');
      }
      const data = await res.json();
      setRegistrations(data);
    } catch (err) {
      setError('Error fetching registrations. Please ensure the backend is connected.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setActiveEmail(emailInput.trim().toLowerCase());
    }
  };

  const handleCancelRegistration = async (regId) => {
    if (!window.confirm('Are you sure you want to cancel this registration? This will free up your seat for other attendees.')) {
      return;
    }

    try {
      setCancellingId(regId);
      const res = await fetch(`${API_BASE_URL}/registrations/${regId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${user?.token}`,
        },
      });

      if (!res.ok) {
        throw new Error('Failed to cancel registration');
      }

      // Success
      setRegistrations(registrations.filter((r) => r._id !== regId));
      if (onCancelSuccess) {
        onCancelSuccess();
      }
    } catch (err) {
      alert(err.message || 'Error occurred during cancellation.');
      console.error(err);
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="fade-in">
      <div style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          My{' '}
          <span style={{ background: 'var(--grad-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Registrations
          </span>
        </h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '1.1rem' }}>
          Manage your booked spots, cancel reservations, or search tickets by email.
        </p>
      </div>

      {/* Email Search Widget */}
      <div className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', marginBottom: '2.5rem', maxWidth: '600px', margin: '0 auto 2.5rem' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Mail style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-sub)' }} size={16} />
            <input
              type="email"
              className="search-input"
              style={{ padding: '0.65rem 1rem 0.65rem 2.5rem', fontSize: '0.9rem', borderRadius: 'var(--radius-sm)' }}
              placeholder="Enter registration email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ padding: '0.65rem 1.5rem' }}>
            Search
          </button>
        </form>
      </div>

      {/* Main Content Area */}
      {loading ? (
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
      ) : error ? (
        <div className="empty-state glass">
          <AlertCircle className="empty-state-icon" size={48} style={{ color: '#ef4444' }} />
          <h2 className="empty-state-title">Connection Error</h2>
          <p className="empty-state-description">{error}</p>
          <button className="btn btn-secondary" onClick={fetchRegistrations}>
            <RefreshCw size={14} style={{ marginRight: '0.25rem' }} /> Retry
          </button>
        </div>
      ) : !activeEmail ? (
        <div className="empty-state glass" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <Mail className="empty-state-icon" size={48} />
          <h2 className="empty-state-title">Enter Email to Search</h2>
          <p className="empty-state-description">
            Type in an email address above to pull up all booked reservations associated with it.
          </p>
        </div>
      ) : registrations.length === 0 ? (
        <div className="empty-state glass" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <XCircle className="empty-state-icon" size={48} />
          <h2 className="empty-state-title">No Registrations Found</h2>
          <p className="empty-state-description">
            There are no active registrations found for the email: <strong style={{ color: 'var(--text-glow)' }}>{activeEmail}</strong>
          </p>
        </div>
      ) : (
        /* Registrations Table / List */
        <div className="table-responsive glass fade-in">
          <table className="app-table">
            <thead>
              <tr>
                <th>Event Details</th>
                <th>Category</th>
                <th>Booked Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((reg) => {
                const event = reg.eventId;
                if (!event) {
                  return (
                    <tr key={reg._id}>
                      <td colSpan="4" style={{ color: 'var(--text-muted)' }}>
                        [Deleted Event Record] (Registration Ref: {reg._id})
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={reg._id}>
                    <td>
                      <div className="td-title">{event.title}</div>
                      <div style={{ display: 'flex', gap: '1rem', marginTop: '0.25rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.15rem' }}>
                          <Calendar size={12} /> {formatDate(event.date)}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.15rem' }}>
                          <MapPin size={12} /> {event.location}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="event-category-badge" style={{ position: 'static' }}>
                        {event.category}
                      </span>
                    </td>
                    <td>{new Date(reg.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="btn btn-danger btn-secondary"
                        style={{ padding: '0.45rem 1rem', fontSize: '0.8rem', gap: '0.35rem' }}
                        onClick={() => handleCancelRegistration(reg._id)}
                        disabled={cancellingId === reg._id}
                      >
                        <XCircle size={14} />
                        {cancellingId === reg._id ? 'Cancelling...' : 'Cancel Reservation'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyRegistrations;
