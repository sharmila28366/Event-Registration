import express from 'express';
import Registration from '../models/Registration.js';
import Event from '../models/Event.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Get all registrations
// @route   GET /api/registrations
router.get('/', protect, admin, async (req, res) => {
  try {
    const registrations = await Registration.find()
      .populate('eventId', 'title date location category')
      .sort({ createdAt: -1 });
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving registrations', error: error.message });
  }
});

// @desc    Get registrations by email ("My Registrations")
// @route   GET /api/registrations/my
router.get('/my', protect, async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ message: 'Email query parameter is required' });
    }

    const registrations = await Registration.find({ userEmail: email.toLowerCase() })
      .populate('eventId')
      .sort({ createdAt: -1 });

    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving registrations', error: error.message });
  }
});

// @desc    Get single registration details
// @route   GET /api/registrations/:id
router.get('/:id', async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id)
      .populate('eventId', 'title description date location category');
    
    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }
    
    res.json(registration);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving registration details', error: error.message });
  }
});

// @desc    Register for an event
// @route   POST /api/registrations
router.post('/', protect, async (req, res) => {
  try {
    const { eventId, userName, userEmail } = req.body;

    if (!eventId || !userName || !userEmail) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const normalizedEmail = userEmail.toLowerCase();

    // 1. Check if the event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // 2. Check if user is already registered for this event
    const existingRegistration = await Registration.findOne({ eventId, userEmail: normalizedEmail });
    if (existingRegistration) {
      return res.status(400).json({ message: 'You have already registered for this event' });
    }

    // 3. Atomically check seats and increment registeredCount
    // We filter by checking if registeredCount < totalSeats to prevent race conditions
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        $expr: { $lt: ['$registeredCount', '$totalSeats'] },
      },
      { $inc: { registeredCount: 1 } },
      { new: true }
    );

    if (!updatedEvent) {
      return res.status(400).json({ message: 'Registration failed: Event is fully booked!' });
    }

    // 4. Create the registration document
    try {
      const registration = new Registration({
        eventId,
        userName,
        userEmail: normalizedEmail,
      });

      await registration.save();
      
      // Populate event info for client response convenience
      const populatedRegistration = await Registration.findById(registration._id).populate('eventId');
      
      res.status(201).json(populatedRegistration);
    } catch (saveError) {
      // Rollback the count increment if registration fails
      await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: -1 } });
      throw saveError;
    }
  } catch (error) {
    res.status(400).json({ message: 'Registration failed', error: error.message });
  }
});

// @desc    Cancel / Delete registration
// @route   DELETE /api/registrations/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    const eventId = registration.eventId;

    // Remove the registration
    await registration.deleteOne();

    // Decrement the event registeredCount
    await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: -1 } });

    res.json({ message: 'Registration cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error cancelling registration', error: error.message });
  }
});

export default router;
