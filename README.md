# IMovies — Movie Ticket Booking Made Simple

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) movie ticket booking web application styled with Bootstrap 5. Users can browse movies, search and filter by genre or language, inspect showtimes across theatres, select seats interactively on a 6x10 cinema grid with atomic double-booking protection, and manage or cancel their bookings.

---

## Tech Stack

- **Frontend:** React.js (v18), React Bootstrap, Bootstrap 5, Axios, React Router DOM (v6), HTML5, CSS3, ES6+
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JSON Web Token (JWT), bcryptjs, cors, dotenv

---

## Project Architecture

```text
imovies/
├── client/                     # React + Bootstrap frontend
│   ├── public/
│   ├── src/
│   │   ├── components/         # Navbar, Footer, MovieCard, ProtectedRoute
│   │   ├── context/            # AuthContext (JWT + user session)
│   │   ├── pages/              # Home, MovieDetails, SeatSelection, MyBookings, Login, Register
│   │   ├── services/           # Centralized Axios API client (api.js)
│   │   ├── App.css             # Dark cinema theme & seat grid styles
│   │   ├── App.js              # Router & layout
│   │   └── index.js
│   ├── .env.example
│   └── package.json
├── server/                     # Express + Mongoose backend
│   ├── config/db.js            # MongoDB connection
│   ├── middleware/auth.js      # JWT Bearer authentication middleware
│   ├── models/                 # User, Movie, Show, Booking schemas
│   ├── routes/                 # auth, movies, shows, bookings REST routes
│   ├── seed.js                 # Database seeder (6 movies, shows, demo user)
│   ├── server.js               # Express app, CORS, error handling
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## API Endpoints

### Auth (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user, hash password, return JWT + user |
| `POST` | `/api/auth/login` | Public | Authenticate user, return JWT + user |
| `GET` | `/api/auth/me` | Private | Get currently logged-in user profile |

### Movies (`/api/movies`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/movies` | Public | List all movies (query params: `search`, `genre`, `language`) |
| `GET` | `/api/movies/:id` | Public | Get movie details and its available shows |
| `POST` | `/api/movies` | Private | Create a new movie |

### Shows (`/api/shows`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/shows/:id` | Public | Get show details including real-time `bookedSeats` |
| `POST` | `/api/shows` | Private | Create a new show for a movie |

### Bookings (`/api/bookings`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/bookings` | Private | Atomically reserve seats (`$nin` + `$addToSet`) and create booking |
| `GET` | `/api/bookings/my-bookings` | Private | Get logged-in user's booking history with movie & show details |
| `PUT` | `/api/bookings/:id/cancel` | Private | Cancel booking and release seats back to `show.bookedSeats` |

---

## Local Setup Instructions

### 1. Prerequisites
- Node.js (v18+ recommended)
- MongoDB (local instance or MongoDB Atlas connection URI)

### 2. Backend Setup (`/server`)
```bash
cd server
npm install
```
Create a `.env` file in `/server` based on `.env.example`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/imovies
JWT_SECRET=your_super_secret_jwt_key_change_in_production
CLIENT_URL=http://localhost:3000
```

Seed the database with 6 movies, multiple showtimes, and a demo user:
```bash
npm run seed
```
Demo account credentials:
- **Email:** `demo@imovies.com`
- **Password:** `password123`

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup (`/client`)
```bash
cd client
npm install
```
Create a `.env` file in `/client` based on `.env.example`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

Start the React development server:
```bash
npm start
```
The app will open at `http://localhost:3000`.

---

## Deployment

### Backend (Render)
1. Create a new **Web Service** on Render pointing to the `/server` root directory.
2. Build Command: `npm install`
3. Start Command: `npm start`
4. Add Environment Variables: `PORT`, `MONGO_URI` (MongoDB Atlas), `JWT_SECRET`, and `CLIENT_URL` (your Vercel URL).

### Frontend (Vercel)
1. Import the repository on Vercel and set the **Root Directory** to `client`.
2. Framework Preset: `Create React App` (`npm run build`, output directory `build`).
3. Add Environment Variable: `REACT_APP_API_URL=https://your-render-backend.onrender.com/api`.
