const express = require('express');
const mongoose = require('mongoose');
const Show = require('../models/Show');
const Movie = require('../models/Movie');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/shows/:id
// @desc    Get show details including real-time bookedSeats
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid show ID' });
    }

    const show = await Show.findById(req.params.id).populate('movie');
    if (!show) {
      return res.status(404).json({ message: 'Show not found' });
    }

    res.json(show);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch show details' });
  }
});

// @route   POST /api/shows
// @desc    Add a new show for a movie
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { movie, theatreName, city, date, time, ticketPrice, totalSeats } = req.body;

    if (!movie || !theatreName || !city || !date || !time || !ticketPrice) {
      return res.status(400).json({ message: 'Please provide all required show fields' });
    }

    if (!mongoose.Types.ObjectId.isValid(movie)) {
      return res.status(400).json({ message: 'Invalid movie ID' });
    }

    const existingMovie = await Movie.findById(movie);
    if (!existingMovie) {
      return res.status(404).json({ message: 'Referenced movie not found' });
    }

    const show = await Show.create({
      movie,
      theatreName,
      city,
      date,
      time,
      ticketPrice,
      totalSeats: totalSeats || 60,
      bookedSeats: [],
    });

    res.status(201).json(show);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Failed to create show' });
  }
});

module.exports = router;
