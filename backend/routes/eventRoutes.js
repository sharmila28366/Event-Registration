import express from 'express';
import Event from '../models/Event.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Get all events (optional category filter)
// @route   GET /api/events
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const filter = {};
    if (category) {
      filter.category = category;
    }
    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving events', error: error.message });
  }
});

// @desc    Get a single event by ID
// @route   GET /api/events/:id
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving event details', error: error.message });
  }
});

// @desc    Create a new event
// @route   POST /api/events
router.post('/', protect, admin, async (req, res) => {
  try {
    const { title, description, category, date, location, totalSeats, image } = req.body;

    if (!title || !description || !category || !date || !location || !totalSeats) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const event = new Event({
      title,
      description,
      category,
      date,
      location,
      totalSeats,
      image,
    });

    const createdEvent = await event.save();
    res.status(201).json(createdEvent);
  } catch (error) {
    res.status(400).json({ message: 'Invalid event data', error: error.message });
  }
});

// @desc    Update an event
// @route   PUT /api/events/:id
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const { title, description, category, date, location, totalSeats, image } = req.body;

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // If totalSeats is updated, ensure it's not less than already registered count
    if (totalSeats !== undefined && totalSeats < event.registeredCount) {
      return res.status(400).json({
        message: `Cannot reduce capacity to ${totalSeats}. There are already ${event.registeredCount} users registered.`
      });
    }

    event.title = title || event.title;
    event.description = description || event.description;
    event.category = category || event.category;
    event.date = date || event.date;
    event.location = location || event.location;
    if (totalSeats !== undefined) event.totalSeats = totalSeats;
    if (image !== undefined) event.image = image;

    const updatedEvent = await event.save();
    res.json(updatedEvent);
  } catch (error) {
    res.status(400).json({ message: 'Error updating event details', error: error.message });
  }
});

// @desc    Delete an event
// @route   DELETE /api/events/:id
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    await event.deleteOne();
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting event', error: error.message });
  }
});

export default router;
