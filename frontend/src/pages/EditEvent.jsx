import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import { API_BASE_URL, CATEGORIES } from '../config';
import { AuthContext } from '../context/AuthContext';

const EditEvent = () => {
  const { user } = React.useContext(AuthContext);
  const { id } = useParams();
  const navigate = useNavigate();

  // Form Fields State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [totalSeats, setTotalSeats] = useState('');
  const [image, setImage] = useState('');
  const [registeredCount, setRegisteredCount] = useState(0);

  // Status States
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/events/${id}`);
      if (!res.ok) {
        throw new Error('Event not found');
      }
      const data = await res.json();
      
      setTitle(data.title);
      setDescription(data.description);
      setCategory(data.category);
      
      // Convert date to datetime-local input format (YYYY-MM-DDTHH:MM)
      if (data.date) {
        const d = new Date(data.date);
        const formattedDate = d.toISOString().slice(0, 16);
        setDate(formattedDate);
      }
      
      setLocation(data.location);
      setTotalSeats(data.totalSeats.toString());
      setImage(data.image || '');
      setRegisteredCount(data.registeredCount || 0);

    } catch (err) {
      setErrorMsg('Failed to load event details.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const tempErrors = {};
    if (!title.trim()) tempErrors.title = 'Event title is required';
    if (!description.trim()) tempErrors.description = 'Description is required';
    if (!category || category === 'All') tempErrors.category = 'Please choose a valid category';
    if (!date) tempErrors.date = 'Event date is required';
    if (!location.trim()) tempErrors.location = 'Location or video link is required';
    
    if (!totalSeats) {
      tempErrors.totalSeats = 'Seat capacity is required';
    } else {
      const seatsNum = Number(totalSeats);
      if (!Number.isInteger(seatsNum) || seatsNum <= 0) {
        tempErrors.totalSeats = 'Seat capacity must be a positive integer';
      } else if (seatsNum < registeredCount) {
        tempErrors.totalSeats = `Seat capacity cannot be less than registered users (${registeredCount})`;
      }
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      setErrorMsg('');
      
      const res = await fetch(`${API_BASE_URL}/events/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
          date,
          location: location.trim(),
          totalSeats: Number(totalSeats),
          image: image.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to update event');
      }

      navigate('/admin');
    } catch (err) {
      setErrorMsg(err.message || 'Error occurred while updating event.');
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
    <div className="fade-in" style={{ maxWidth: '700px', margin: '0 auto' }}>
      <Link to="/admin" className="btn btn-secondary" style={{ marginBottom: '2rem' }}>
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>

      <div className="glass form-container" style={{ margin: 0, maxWidth: '100%' }}>
        <h2 className="form-title">Edit Event</h2>
        <p className="form-subtitle">Modify the details for <strong>{title || 'this event'}</strong>.</p>

        {errorMsg && (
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
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title" className="form-label">Event Title</label>
            <input
              type="text"
              id="title"
              className="form-input"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors({ ...errors, title: '' });
              }}
            />
            {errors.title && <span className="invalid-feedback">{errors.title}</span>}
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="category" className="form-label">Category</label>
              <select
                id="category"
                className="form-select"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  if (errors.category) setErrors({ ...errors, category: '' });
                }}
              >
                {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && <span className="invalid-feedback">{errors.category}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="totalSeats" className="form-label">Total Seat Capacity</label>
              <input
                type="number"
                id="totalSeats"
                className="form-input"
                value={totalSeats}
                onChange={(e) => {
                  setTotalSeats(e.target.value);
                  if (errors.totalSeats) setErrors({ ...errors, totalSeats: '' });
                }}
              />
              <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                Currently: {registeredCount} registered spots.
              </p>
              {errors.totalSeats && <span className="invalid-feedback">{errors.totalSeats}</span>}
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="date" className="form-label">Date & Time</label>
              <input
                type="datetime-local"
                id="date"
                className="form-input"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors({ ...errors, date: '' });
                }}
              />
              {errors.date && <span className="invalid-feedback">{errors.date}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="location" className="form-label">Location</label>
              <input
                type="text"
                id="location"
                className="form-input"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  if (errors.location) setErrors({ ...errors, location: '' });
                }}
              />
              {errors.location && <span className="invalid-feedback">{errors.location}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="image" className="form-label">Image URL (Optional)</label>
            <input
              type="text"
              id="image"
              className="form-input"
              value={image}
              onChange={(e) => setImage(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="description" className="form-label">Description</label>
            <textarea
              id="description"
              className="form-textarea"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors({ ...errors, description: '' });
              }}
            />
            {errors.description && <span className="invalid-feedback">{errors.description}</span>}
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={submitting}>
              <Save size={16} /> {submitting ? 'Saving Changes...' : 'Save Changes'}
            </button>
            <Link to="/admin" className="btn btn-secondary">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditEvent;
