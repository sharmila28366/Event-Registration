import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Calendar, MapPin, Users, Tag, AlertCircle } from 'lucide-react';
import { API_BASE_URL, CATEGORIES } from '../config';
import EventImage from '../components/EventImage';

const EventList = () => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    filterEventsList();
  }, [events, searchQuery, activeCategory]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/events`);
      if (!res.ok) {
        throw new Error('Failed to fetch events');
      }
      const data = await res.json();
      setEvents(data);
      setError('');
    } catch (err) {
      setError('Could not connect to the backend server. Please verify the API server is active.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filterEventsList = () => {
    let result = [...events];

    // Filter by Category
    if (activeCategory !== 'All') {
      result = result.filter(
        (event) => event.category.toLowerCase() === activeCategory.toLowerCase()
      );
    }

    // Filter by Search text
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (event) =>
          event.title.toLowerCase().includes(q) ||
          event.description.toLowerCase().includes(q) ||
          event.location.toLowerCase().includes(q)
      );
    }

    setFilteredEvents(result);
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getSeatStatus = (registered, total) => {
    const left = total - registered;
    if (left === 0) return { text: 'Fully Booked', className: 'full', percent: 100 };
    if (left <= 5) return { text: `${left} Seats Left`, className: 'limited', percent: (registered / total) * 100 };
    return { text: `${left} / ${total} Seats Available`, className: 'available', percent: (registered / total) * 100 };
  };

  return (
    <div className="fade-in">
      <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Discover Extraordinary{' '}
          <span style={{ background: 'var(--grad-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Events
          </span>
        </h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '1.1rem' }}>
          Reserve your seats in seconds. Join workshops, concerts, and tech meetups.
        </p>
      </div>

      {/* Controls Section: Search & Categories */}
      <div className="controls-section">
        <div className="search-bar-container">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            className="search-input"
            placeholder="Search by title, description, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filters-wrapper">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              className={`filter-btn ${activeCategory === category ? 'active' : ''}`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Loading & Error States */}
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
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : error ? (
        <div className="empty-state glass">
          <AlertCircle className="empty-state-icon" size={48} style={{ color: '#ef4444' }} />
          <h2 className="empty-state-title">Server Connection Error</h2>
          <p className="empty-state-description">{error}</p>
          <button className="btn btn-primary" onClick={fetchEvents}>
            Retry Connection
          </button>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="empty-state glass">
          <Tag className="empty-state-icon" size={48} />
          <h2 className="empty-state-title">No Events Found</h2>
          <p className="empty-state-description">
            We couldn't find any events matching your filters. Try search keywords or different category filters.
          </p>
          {(activeCategory !== 'All' || searchQuery !== '') && (
            <button
              className="btn btn-secondary"
              onClick={() => {
                setActiveCategory('All');
                setSearchQuery('');
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        /* Events Grid */
        <div className="events-grid">
          {filteredEvents.map((event) => {
            const seats = getSeatStatus(event.registeredCount, event.totalSeats);
            const isFull = event.registeredCount >= event.totalSeats;

            return (
              <div key={event._id} className="event-card glass glass-interactive fade-in">
                <div className="event-image-container">
                  <EventImage category={event.category} imageUrl={event.image} title={event.title} />
                  <span className="event-category-badge">{event.category}</span>
                </div>

                <div className="event-card-content">
                  <h3 className="event-title">{event.title}</h3>

                  <div className="event-meta">
                    <div className="meta-item">
                      <Calendar size={14} />
                      <span>{formatDate(event.date)}</span>
                    </div>
                    <div className="meta-item">
                      <MapPin size={14} />
                      <span>{event.location}</span>
                    </div>
                  </div>

                  <p className="event-description-truncated">{event.description}</p>

                  <div style={{ marginBottom: '1.25rem' }}>
                    <div className="widget-row" style={{ marginBottom: '0.25rem' }}>
                      <span className={`seats-badge ${seats.className}`}>
                        <Users size={14} />
                        {seats.text}
                      </span>
                    </div>
                    <div className="seats-bar-bg">
                      <div
                        className="seats-bar-fill"
                        style={{
                          width: `${seats.percent}%`,
                          background:
                            seats.className === 'full'
                              ? 'var(--grad-danger)'
                              : seats.className === 'limited'
                              ? '#f59e0b'
                              : 'var(--grad-success)',
                        }}
                      ></div>
                    </div>
                  </div>

                  <div className="event-card-footer">
                    <Link to={`/events/${event._id}`} className="btn btn-secondary">
                      Details
                    </Link>
                    <Link
                      to={`/register/${event._id}`}
                      className={`btn btn-primary ${isFull ? 'disabled' : ''}`}
                      onClick={(e) => isFull && e.preventDefault()}
                      style={{ pointerEvents: isFull ? 'none' : 'auto' }}
                    >
                      {isFull ? 'Full Booked' : 'Register Now'}
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default EventList;
