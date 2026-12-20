const express = require('express');
const crypto = require('crypto');
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Show = require('../models/Show');
const { protect } = require('../middleware/auth');

const router = express.Router();

const VALID_SEAT_REGEX = /^[A-F](10|[1-9])$/;

const generateBookingCode = () => {
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `IMV-${random}`;
};

// @route   POST /api/bookings
// @desc    Book seats atomically, prevent double-booking, and return ticket confirmation
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { showId, seats } = req.body;

    if (!showId || !mongoose.Types.ObjectId.isValid(showId)) {
      return res.status(400).json({ message: 'Valid showId is required' });
    }

    if (!Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({ message: 'Please select at least one seat' });
    }

    const normalizedSeats = [...new Set(seats.map((s) => String(s).trim().toUpperCase()))];
    const invalidSeat = normalizedSeats.find((s) => !VALID_SEAT_REGEX.test(s));
    if (invalidSeat) {
      return res.status(400).json({ message: `Invalid seat code: ${invalidSeat}. Valid seats are A1-F10.` });
    }

    const existingShow = await Show.findById(showId);
    if (!existingShow) {
      return res.status(404).json({ message: 'Show not found' });
    }

    // Atomic check-and-update: only succeeds if NONE of normalizedSeats are already in bookedSeats
    const updatedShow = await Show.findOneAndUpdate(
      {
        _id: showId,
        bookedSeats: { $nin: normalizedSeats },
      },
      {
        $addToSet: { bookedSeats: { $each: normalizedSeats } },
      },
      { new: true }
    );

    if (!updatedShow) {
      return res.status(409).json({
        message: 'One or more selected seats have already been booked. Please refresh and choose different seats.',
      });
    }

    const totalAmount = normalizedSeats.length * updatedShow.ticketPrice;

    let booking;
    try {
      booking = await Booking.create({
        user: req.user._id,
        show: updatedShow._id,
        movie: updatedShow.movie,
        seats: normalizedSeats,
        totalAmount,
        bookingStatus: 'Confirmed',
        bookingId: generateBookingCode(),
      });
    } catch (createError) {
      // Rollback reserved seats if booking creation fails
      await Show.findByIdAndUpdate(showId, {
        $pullAll: { bookedSeats: normalizedSeats },
      });
      throw createError;
    }

    const populatedBooking = await Booking.findById(booking._id)
      .populate('movie')
      .populate('show');

    res.status(201).json(populatedBooking);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create booking' });
  }
});

// @route   GET /api/bookings/my-bookings
// @desc    Fetch logged-in user's booking history
// @access  Private
router.get('/my-bookings', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('movie')
      .populate('show')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch bookings' });
  }
});

// @route   PUT /api/bookings/:id/cancel
// @desc    Cancel a booking and release seats back to the show
// @access  Private
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid booking ID' });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    if (booking.bookingStatus === 'Cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }

    booking.bookingStatus = 'Cancelled';
    await booking.save();

    await Show.findByIdAndUpdate(booking.show, {
      $pullAll: { bookedSeats: booking.seats },
    });

    const updatedBooking = await Booking.findById(booking._id)
      .populate('movie')
      .populate('show');

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: 'Failed to cancel booking' });
  }
});

module.exports = router;
