import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import { API_BASE_URL, CATEGORIES } from '../config';
import { AuthContext } from '../context/AuthContext';

const AddEvent = () => {
  const { user } = React.useContext(AuthContext);
  const navigate = useNavigate();

  // Form Fields State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[1] || 'Technology'); // Skip 'All'
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [totalSeats, setTotalSeats] = useState('');
  const [image, setImage] = useState('');

  // Validation & Error States
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const validateForm = () => {
    const tempErrors = {};
    if (!title.trim()) tempErrors.title = 'Event title is required';
    if (!description.trim()) tempErrors.description = 'Description is required';
    if (!category || category === 'All') tempErrors.category = 'Please choose a valid category';
    if (!date) {
      tempErrors.date = 'Event date is required';
    } else {
      const selectedDate = new Date(date);
      const currentDate = new Date();
      if (selectedDate < currentDate) {
        tempErrors.date = 'Event date must be in the future';
      }
    }
    if (!location.trim()) tempErrors.location = 'Location or video link is required';
    
    if (!totalSeats) {
      tempErrors.totalSeats = 'Seat capacity is required';
    } else {
      const seatsNum = Number(totalSeats);
      if (!Number.isInteger(seatsNum) || seatsNum <= 0) {
        tempErrors.totalSeats = 'Seat capacity must be a positive integer';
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
      
      const res = await fetch(`${API_BASE_URL}/events`, {
        method: 'POST',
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
        throw new Error(data.message || 'Failed to create event');
      }

      navigate('/admin');
    } catch (err) {
      setErrorMsg(err.message || 'Error occurred while creating event.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fade-in" style={{ maxWidth: '700px', margin: '0 auto' }}>
      <Link to="/admin" className="btn btn-secondary" style={{ marginBottom: '2rem' }}>
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>

      <div className="glass form-container" style={{ margin: 0, maxWidth: '100%' }}>
        <h2 className="form-title">Create New Event</h2>
        <p className="form-subtitle">Fill in the fields below to publish a new event listing.</p>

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
              placeholder="e.g. NextGen Web Summit 2026"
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
                placeholder="e.g. 50"
                value={totalSeats}
                onChange={(e) => {
                  setTotalSeats(e.target.value);
                  if (errors.totalSeats) setErrors({ ...errors, totalSeats: '' });
                }}
              />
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
                placeholder="e.g. San Francisco, CA or Zoom Link"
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
              placeholder="e.g. https://example.com/banner.jpg"
              value={image}
              onChange={(e) => setImage(e.target.value)}
            />
            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
              If left blank, a beautiful abstract vector illustration based on the chosen category will be shown.
            </p>
          </div>

          <div className="form-group">
            <label htmlFor="description" className="form-label">Description</label>
            <textarea
              id="description"
              className="form-textarea"
              placeholder="Outline what this event is about..."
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
              <Save size={16} /> {submitting ? 'Publishing...' : 'Publish Event'}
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

export default AddEvent;
