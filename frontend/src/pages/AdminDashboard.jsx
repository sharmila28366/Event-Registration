import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Trash2, Edit, Plus, Users, ShieldAlert, Tag, Search, RefreshCw } from 'lucide-react';
import { API_BASE_URL } from '../config';
import { AuthContext } from '../context/AuthContext';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('events'); // 'events' | 'registrations'
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Searches inside tables
  const [eventSearch, setEventSearch] = useState('');
  const [regSearch, setRegSearch] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, [activeTab]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      if (activeTab === 'events') {
        const res = await fetch(`${API_BASE_URL}/events`, {
          headers: { 'Authorization': `Bearer ${user?.token}` }
        });
        if (!res.ok) throw new Error('Failed to fetch events');
        const data = await res.json();
        setEvents(data);
      } else {
        const res = await fetch(`${API_BASE_URL}/registrations`, {
          headers: { 'Authorization': `Bearer ${user?.token}` }
        });
        if (!res.ok) throw new Error('Failed to fetch registrations');
        const data = await res.json();
        setRegistrations(data);
      }
    } catch (err) {
      setError(err.message || 'Error occurred connecting to the server.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEvent = async (id, title) => {
    if (!window.confirm(`Are you absolutely sure you want to delete the event: "${title}"?\nThis will remove the event and all associated bookings cannot be restored.`)) {
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/events/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user?.token}` },
      });
      if (!res.ok) {
        throw new Error('Failed to delete event');
      }
      setEvents(events.filter((e) => e._id !== id));
    } catch (err) {
      alert(err.message || 'Error occurred deleting the event.');
      console.error(err);
    }
  };

  const handleAdminCancelRegistration = async (regId, userName) => {
    if (!window.confirm(`Cancel registration for user "${userName}"?`)) {
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/registrations/${regId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user?.token}` },
      });
      if (!res.ok) {
        throw new Error('Failed to cancel registration');
      }
      setRegistrations(registrations.filter((r) => r._id !== regId));
    } catch (err) {
      alert(err.message || 'Error occurred cancelling registration.');
      console.error(err);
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

  // Filtered lists for simple searching
  const filteredEvents = events.filter((e) =>
    e.title.toLowerCase().includes(eventSearch.toLowerCase()) ||
    e.category.toLowerCase().includes(eventSearch.toLowerCase())
  );

  const filteredRegistrations = registrations.filter((r) =>
    r.userName.toLowerCase().includes(regSearch.toLowerCase()) ||
    r.userEmail.toLowerCase().includes(regSearch.toLowerCase()) ||
    r.eventId?.title?.toLowerCase().includes(regSearch.toLowerCase())
  );

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.25rem' }}>
            Admin{' '}
            <span style={{ background: 'var(--grad-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Dashboard
            </span>
          </h1>
          <p style={{ color: 'var(--text-sub)' }}>Configure events, check registry stats, and manage attendee bookings.</p>
        </div>
        
        {activeTab === 'events' && (
          <Link to="/admin/add-event" className="btn btn-primary">
            <Plus size={16} /> Add New Event
          </Link>
        )}
      </div>

      {/* Tabs */}
      <div className="tabs">
        <div
          className={`tab ${activeTab === 'events' ? 'active' : ''}`}
          onClick={() => setActiveTab('events')}
        >
          Manage Events ({events.length})
        </div>
        <div
          className={`tab ${activeTab === 'registrations' ? 'active' : ''}`}
          onClick={() => setActiveTab('registrations')}
        >
          Attendee Registry ({registrations.length})
        </div>
      </div>

      {error && (
        <div className="glass empty-state" style={{ padding: '2rem', marginBottom: '1.5rem', borderLeft: '4px solid #ef4444' }}>
          <ShieldAlert className="empty-state-icon" style={{ color: '#ef4444' }} size={32} />
          <h3 className="empty-state-title">Server Connection Failed</h3>
          <p className="empty-state-description">{error}</p>
          <button className="btn btn-secondary" onClick={fetchDashboardData}>
            <RefreshCw size={14} /> Retry Load
          </button>
        </div>
      )}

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
      ) : activeTab === 'events' ? (
        /* EVENTS TAB CONTENT */
        <div>
          {/* Table Toolbar */}
          <div className="admin-actions">
            <div className="search-bar-container" style={{ maxWidth: '400px', width: '100%' }}>
              <Search className="search-icon" size={16} />
              <input
                type="text"
                className="search-input"
                style={{ padding: '0.5rem 1rem 0.5rem 2.25rem', fontSize: '0.85rem', borderRadius: 'var(--radius-sm)' }}
                placeholder="Search events by title or category..."
                value={eventSearch}
                onChange={(e) => setEventSearch(e.target.value)}
              />
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="empty-state glass">
              <Tag className="empty-state-icon" size={48} />
              <h2 className="empty-state-title">No Events Available</h2>
              <p className="empty-state-description">There are no events matching your search or database is empty.</p>
              <Link to="/admin/add-event" className="btn btn-primary">
                Create First Event
              </Link>
            </div>
          ) : (
            <div className="table-responsive glass">
              <table className="app-table">
                <thead>
                  <tr>
                    <th>Title & Location</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Registrations</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.map((event) => {
                    const isFull = event.registeredCount >= event.totalSeats;
                    return (
                      <tr key={event._id}>
                        <td>
                          <div className="td-title">{event.title}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{event.location}</div>
                        </td>
                        <td>
                          <span className="event-category-badge" style={{ position: 'static' }}>
                            {event.category}
                          </span>
                        </td>
                        <td>{formatDate(event.date)}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ fontWeight: 600, color: isFull ? '#ef4444' : 'var(--text-main)' }}>
                              {event.registeredCount}
                            </span>
                            <span style={{ color: 'var(--text-muted)' }}>/ {event.totalSeats}</span>
                            {isFull && <span style={{ fontSize: '0.7rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '0.15rem 0.35rem', borderRadius: '4px', fontWeight: 600 }}>FULL</span>}
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <Link
                              to={`/admin/edit-event/${event._id}`}
                              className="btn btn-secondary btn-icon"
                              title="Edit Event"
                            >
                              <Edit size={14} />
                            </Link>
                            <button
                              className="btn btn-danger btn-icon"
                              title="Delete Event"
                              onClick={() => handleDeleteEvent(event._id, event.title)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* REGISTRATIONS TAB CONTENT */
        <div>
          {/* Table Toolbar */}
          <div className="admin-actions">
            <div className="search-bar-container" style={{ maxWidth: '400px', width: '100%' }}>
              <Search className="search-icon" size={16} />
              <input
                type="text"
                className="search-input"
                style={{ padding: '0.5rem 1rem 0.5rem 2.25rem', fontSize: '0.85rem', borderRadius: 'var(--radius-sm)' }}
                placeholder="Search registry by name, email, or event..."
                value={regSearch}
                onChange={(e) => setRegSearch(e.target.value)}
              />
            </div>
          </div>

          {filteredRegistrations.length === 0 ? (
            <div className="empty-state glass">
              <Users className="empty-state-icon" size={48} />
              <h2 className="empty-state-title">No Bookings Found</h2>
              <p className="empty-state-description">There are no registered attendees for any events yet.</p>
            </div>
          ) : (
            <div className="table-responsive glass">
              <table className="app-table">
                <thead>
                  <tr>
                    <th>Attendee</th>
                    <th>Email</th>
                    <th>Event Booked</th>
                    <th>Registered At</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRegistrations.map((reg) => (
                    <tr key={reg._id}>
                      <td className="td-title">{reg.userName}</td>
                      <td>{reg.userEmail}</td>
                      <td>
                        {reg.eventId ? (
                          <div>
                            <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{reg.eventId.title}</span>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {new Date(reg.eventId.date).toLocaleDateString()}
                            </div>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Deleted Event</span>
                        )}
                      </td>
                      <td>{new Date(reg.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button
                          className="btn btn-danger"
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', gap: '0.25rem' }}
                          onClick={() => handleAdminCancelRegistration(reg._id, reg.userName)}
                        >
                          <Trash2 size={12} /> Cancel Booking
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
