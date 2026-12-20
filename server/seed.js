require('dotenv').config();
const dns = require('dns');
const mongoose = require('mongoose');

dns.setServers(['8.8.8.8', '1.1.1.1']);
const User = require('./models/User');
const Movie = require('./models/Movie');
const Show = require('./models/Show');
const Booking = require('./models/Booking');

const formatDateOffset = (daysFromToday) => {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return d.toISOString().split('T')[0];
};

const moviesData = [
  {
    title: 'Dune: Part Two',
    description:
      'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the universe, he endeavors to prevent a terrible future.',
    genre: 'Sci-Fi',
    duration: 166,
    language: 'English',
    releaseDate: new Date('2024-03-01'),
    posterUrl: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    rating: 8.6,
    cast: ['Timothee Chalamet', 'Zendaya', 'Rebecca Ferguson', 'Javier Bardem'],
  },
  {
    title: 'Kalki 2898 AD',
    description:
      'In a post-apocalyptic future centered around the city of Kashi, a modern-day avatar of Vishnu descends to Earth to protect humanity from dark forces led by Supreme Yaskin.',
    genre: 'Action',
    duration: 181,
    language: 'Hindi',
    releaseDate: new Date('2024-06-27'),
    posterUrl: 'https://image.tmdb.org/t/p/w500/rstc6N2X0jM1K98a4n3xX1j9i8O.jpg',
    rating: 8.1,
    cast: ['Prabhas', 'Amitabh Bachchan', 'Deepika Padukone', 'Kamal Haasan'],
  },
  {
    title: 'Oppenheimer',
    description:
      'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb during World War II.',
    genre: 'Drama',
    duration: 180,
    language: 'English',
    releaseDate: new Date('2023-07-21'),
    posterUrl: 'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
    rating: 8.5,
    cast: ['Cillian Murphy', 'Emily Blunt', 'Matt Damon', 'Robert Downey Jr.'],
  },
  {
    title: 'Spider-Man: Across the Spider-Verse',
    description:
      'Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its very existence.',
    genre: 'Animation',
    duration: 140,
    language: 'English',
    releaseDate: new Date('2023-06-02'),
    posterUrl: 'https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg',
    rating: 8.7,
    cast: ['Shameik Moore', 'Hailee Steinfeld', 'Oscar Isaac', 'Jake Johnson'],
  },
  {
    title: 'RRR',
    description:
      'A fearless warrior on a perilous mission comes face to face with a steely cop serving British forces in this epic tale of friendship and rebellion.',
    genre: 'Action',
    duration: 187,
    language: 'Telugu',
    releaseDate: new Date('2022-03-25'),
    posterUrl: 'https://image.tmdb.org/t/p/w500/nEufeZlyAOLqO2brrs0yeF1lgXO.jpg',
    rating: 8.4,
    cast: ['N. T. Rama Rao Jr.', 'Ram Charan', 'Alia Bhatt', 'Ajay Devgn'],
  },
  {
    title: '12th Fail',
    description:
      'Based on the true story of IPS officer Manoj Kumar Sharma, who overcame extreme poverty and academic setbacks to clear one of the toughest competitive exams in India.',
    genre: 'Drama',
    duration: 147,
    language: 'Hindi',
    releaseDate: new Date('2023-10-27'),
    posterUrl: 'https://image.tmdb.org/t/p/w500/57z6c9k0xW7N4u9N6G0L5zY9x0O.jpg',
    rating: 8.9,
    cast: ['Vikrant Massey', 'Medha Shankr', 'Anant V Joshi', 'Anshumaan Pushkar'],
  },
];

const seedDatabase = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined in environment variables');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Promise.all([
      Booking.deleteMany({}),
      Show.deleteMany({}),
      Movie.deleteMany({}),
      User.deleteMany({}),
    ]);

    const demoUser = await User.create({
      name: 'Demo User',
      email: 'demo@imovies.com',
      password: 'password123',
      role: 'user',
    });

    const createdMovies = await Movie.insertMany(moviesData);

    const today = formatDateOffset(0);
    const tomorrow = formatDateOffset(1);
    const dayAfter = formatDateOffset(2);

    const theatreTemplates = [
      { theatreName: 'PVR IMAX: Phoenix Mall', city: 'Mumbai', ticketPrice: 380 },
      { theatreName: 'INOX Megaplex: Inorbit', city: 'Mumbai', ticketPrice: 290 },
      { theatreName: 'Cinepolis: Orion Mall', city: 'Bengaluru', ticketPrice: 320 },
    ];

    const timeSlots = ['11:30 AM', '03:15 PM', '07:00 PM', '10:15 PM'];
    const sampleBookedSets = [
      ['A3', 'A4', 'C5', 'C6'],
      ['B2', 'B3', 'D7', 'D8', 'D9'],
      ['E4', 'E5', 'F1', 'F2'],
      ['A1', 'B5', 'C3'],
    ];

    const showsToInsert = [];
    createdMovies.forEach((movie, mIdx) => {
      [today, tomorrow, dayAfter].forEach((date, dIdx) => {
        theatreTemplates.forEach((theatre, tIdx) => {
          const slot1 = timeSlots[(mIdx + tIdx) % timeSlots.length];
          const slot2 = timeSlots[(mIdx + tIdx + 2) % timeSlots.length];

          showsToInsert.push({
            movie: movie._id,
            theatreName: theatre.theatreName,
            city: theatre.city,
            date,
            time: slot1,
            ticketPrice: theatre.ticketPrice,
            totalSeats: 60,
            bookedSeats: dIdx === 0 ? sampleBookedSets[(mIdx + tIdx) % sampleBookedSets.length] : ['C5', 'C6'],
          });

          showsToInsert.push({
            movie: movie._id,
            theatreName: theatre.theatreName,
            city: theatre.city,
            date,
            time: slot2,
            ticketPrice: theatre.ticketPrice + 40,
            totalSeats: 60,
            bookedSeats: ['D4', 'D5'],
          });
        });
      });
    });

    const createdShows = await Show.insertMany(showsToInsert);

    // Create one sample confirmed booking for the demo user
    const firstShow = createdShows[0];
    await Booking.create({
      user: demoUser._id,
      show: firstShow._id,
      movie: firstShow.movie,
      seats: ['C5', 'C6'],
      totalAmount: firstShow.ticketPrice * 2,
      bookingStatus: 'Confirmed',
      bookingId: 'IMV-DEMO01',
    });

    console.log(`Seeded ${createdMovies.length} movies, ${createdShows.length} shows, and demo user (demo@imovies.com / password123).`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
