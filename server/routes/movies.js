const express = require('express');
const mongoose = require('mongoose');
const Movie = require('../models/Movie');
const Show = require('../models/Show');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/movies
// @desc    List all movies with optional search (title) and filters (genre, language)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { search, genre, language } = req.query;
    const query = {};

    if (search && search.trim()) {
      query.title = { $regex: search.trim(), $options: 'i' };
    }
    if (genre && genre !== 'All') {
      query.genre = { $regex: `^${genre.trim()}$`, $options: 'i' };
    }
    if (language && language !== 'All') {
      query.language = { $regex: `^${language.trim()}$`, $options: 'i' };
    }

    const movies = await Movie.find(query).sort({ releaseDate: -1, createdAt: -1 });
    res.json(movies);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch movies' });
  }
});

// @route   GET /api/movies/:id
// @desc    Get single movie details along with its available shows
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid movie ID' });
    }

    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    const shows = await Show.find({ movie: movie._id }).sort({ date: 1, time: 1 });
    res.json({ movie, shows });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch movie details' });
  }
});

// @route   POST /api/movies
// @desc    Add a new movie
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, genre, duration, language, releaseDate, posterUrl, rating, cast } = req.body;

    if (!title || !description || !genre || !duration || !language || !releaseDate || !posterUrl) {
      return res.status(400).json({ message: 'Please provide all required movie fields' });
    }

    const movie = await Movie.create({
      title,
      description,
      genre,
      duration,
      language,
      releaseDate,
      posterUrl,
      rating: rating ?? 0,
      cast: Array.isArray(cast) ? cast : [],
    });

    res.status(201).json(movie);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Failed to create movie' });
  }
});

module.exports = router;
