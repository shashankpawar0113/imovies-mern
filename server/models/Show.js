const mongoose = require('mongoose');

const showSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: [true, 'Movie reference is required'],
    },
    theatreName: {
      type: String,
      required: [true, 'Theatre name is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    date: {
      type: String,
      required: [true, 'Show date is required'], // e.g., YYYY-MM-DD
    },
    time: {
      type: String,
      required: [true, 'Show time is required'], // e.g., 07:30 PM
    },
    ticketPrice: {
      type: Number,
      required: [true, 'Ticket price in INR is required'],
      min: [1, 'Ticket price must be at least 1'],
    },
    totalSeats: {
      type: Number,
      default: 60,
    },
    bookedSeats: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Show', showSchema);
