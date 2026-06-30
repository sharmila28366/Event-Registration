import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, MapPin, Users, Tag, ArrowLeft, AlertTriangle } from 'lucide-react';
import { API_BASE_URL } from '../config';
import EventImage from '../components/EventImage';

const EventDetail = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/events/${id}`);
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error('Event not found');
        }
        throw new Error('Failed to retrieve event details');
      }
      const data = await res.json();
      setEvent(data);
    } catch (err) {
      setError(err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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

  if (error || !event) {
    return (
      <div className="empty-state glass fade-in">
        <AlertTriangle className="empty-state-icon" size={48} style={{ color: '#ef4444' }} />
        <h2 className="empty-state-title">Event Error</h2>
        <p className="empty-state-description">{error || 'Event could not be loaded.'}</p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} /> Back to Events
        </Link>
      </div>
    );
  }

  const seatsLeft = Math.max(0, event.totalSeats - event.registeredCount);
  const isFull = seatsLeft === 0;

  return (
    <div className="fade-in">
      <Link to="/" className="btn btn-secondary" style={{ marginBottom: '2rem' }}>
        <ArrowLeft size={16} /> Back to Events
      </Link>

      <div className="event-details-layout">
        {/* Main Details Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="details-image-wrapper">
            <EventImage category={event.category} imageUrl={event.image} title={event.title} />
          </div>

          <div className="details-info">
            <span
              className="event-category-badge"
              style={{ position: 'static', alignSelf: 'flex-start', marginBottom: '1rem' }}
            >
              {event.category}
            </span>
            <h1 className="details-title">{event.title}</h1>

            <div className="details-meta-grid">
              <div className="details-meta-card">
                <Calendar size={20} />
                <div>
                  <div className="details-meta-label">Date & Time</div>
                  <div className="details-meta-val">{formatDate(event.date)}</div>
                </div>
              </div>

              <div className="details-meta-card">
                <MapPin size={20} />
                <div>
                  <div className="details-meta-label">Location</div>
                  <div className="details-meta-val">{event.location}</div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '1rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem' }}>About this Event</h3>
              <p className="details-description">{event.description}</p>
            </div>
          </div>
        </div>

        {/* Sticky Booking Widget */}
        <div className="details-sidebar-card glass fade-in">
          <h3 className="widget-title">Registration Panel</h3>

          <div className="widget-row">
            <span className="widget-label">Availability</span>
            <span
              className="widget-value"
              style={{
                color: isFull ? '#ef4444' : seatsLeft <= 5 ? '#f59e0b' : '#10b981',
                fontWeight: 700,
              }}
            >
              {isFull ? 'Fully Booked' : seatsLeft <= 5 ? 'Limited Spots' : 'Seats Available'}
            </span>
          </div>

          <div className="widget-row">
            <span className="widget-label">Total Seats</span>
            <span className="widget-value">{event.totalSeats}</span>
          </div>

          <div className="widget-row">
            <span className="widget-label">Registered Members</span>
            <span className="widget-value">{event.registeredCount}</span>
          </div>

          <div className="widget-row" style={{ borderTop: '1px solid var(--border-light)', paddingTop: '1.25rem', marginTop: '1.25rem' }}>
            <span className="widget-label" style={{ fontWeight: 700, color: 'var(--text-main)' }}>Remaining Seats</span>
            <span className="widget-value" style={{ fontSize: '1.2rem', fontWeight: 800, color: isFull ? '#ef4444' : 'var(--text-glow)' }}>
              {seatsLeft}
            </span>
          </div>

          <div style={{ marginTop: '2rem' }}>
            {isFull ? (
              <div
                style={{
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                  color: '#f87171',
                  padding: '1rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.9rem',
                  textAlign: 'center',
                  marginBottom: '1rem',
                }}
              >
                Booking is closed for this event.
              </div>
            ) : null}

            <Link
              to={`/register/${event._id}`}
              className={`btn btn-primary ${isFull ? 'disabled' : ''}`}
              style={{ width: '100%', padding: '0.9rem', display: 'flex' }}
              onClick={(e) => isFull && e.preventDefault()}
            >
              {isFull ? 'Sold Out' : 'Reserve Spot'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetail;
