import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Container, Row, Col, Badge, Button, Spinner, Alert } from 'react-bootstrap';
import { moviesAPI } from '../services/api';

const FALLBACK_POSTER =
  'https://via.placeholder.com/400x600/141b2d/f8fafc?text=IMovies+Poster';

const MovieDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        const { data } = await moviesAPI.getById(id);
        setMovie(data.movie);
        setShows(data.shows || []);
        if (data.shows?.length > 0) {
          setSelectedDate(data.shows[0].date);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load movie details');
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const availableDates = useMemo(() => {
    return Array.from(new Set(shows.map((s) => s.date)));
  }, [shows]);

  const showsByTheatre = useMemo(() => {
    const filtered = shows.filter((s) => !selectedDate || s.date === selectedDate);
    return filtered.reduce((acc, show) => {
      const key = `${show.theatreName} (${show.city})`;
      if (!acc[key]) acc[key] = [];
      acc[key].push(show);
      return acc;
    }, {});
  }, [shows, selectedDate]);

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="danger" />
      </Container>
    );
  }

  if (error || !movie) {
    return (
      <Container className="py-5">
        <Alert variant="danger">{error || 'Movie not found'}</Alert>
        <Button as={Link} to="/" variant="outline-light">
          Back to Home
        </Button>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <div className="mb-3">
        <Button as={Link} to="/" variant="outline-secondary" size="sm">
          &larr; Back to Movies
        </Button>
      </div>

      {/* Movie Info Header */}
      <section className="cinema-panel p-4 mb-4">
        <Row className="g-4 align-items-center">
          <Col md={4} lg={3}>
            <img
              src={movie.posterUrl || FALLBACK_POSTER}
              alt={movie.title}
              className="img-fluid rounded-3 shadow w-100"
              style={{ maxHeight: '420px', objectFit: 'cover' }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = FALLBACK_POSTER;
              }}
            />
          </Col>
          <Col md={8} lg={9}>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              <Badge bg="warning" text="dark" className="fs-6">
                &#9733; {Number(movie.rating || 0).toFixed(1)} / 10
              </Badge>
              <Badge bg="danger">{movie.genre}</Badge>
              <Badge bg="secondary">{movie.language}</Badge>
              <Badge bg="dark" className="border border-secondary">
                {movie.duration} mins
              </Badge>
            </div>

            <h1 className="fw-bold mb-3">{movie.title}</h1>
            <p className="text-secondary mb-3" style={{ lineHeight: 1.7 }}>
              {movie.description}
            </p>

            <div className="row g-3 small">
              <div className="col-sm-6">
                <span className="text-secondary">Release Date: </span>
                <strong className="text-light">
                  {new Date(movie.releaseDate).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </strong>
              </div>
              {movie.cast?.length > 0 && (
                <div className="col-sm-12">
                  <span className="text-secondary">Cast: </span>
                  <strong className="text-light">{movie.cast.join(', ')}</strong>
                </div>
              )}
            </div>
          </Col>
        </Row>
      </section>

      {/* Showtimes Selector */}
      <section className="cinema-panel p-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
          <h3 className="fw-bold mb-0">Select Showtime</h3>
          <div className="d-flex flex-wrap gap-2">
            {availableDates.map((date) => (
              <button
                key={date}
                type="button"
                className={`filter-pill ${selectedDate === date ? 'active' : ''}`}
                onClick={() => setSelectedDate(date)}
              >
                {new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                })}
              </button>
            ))}
          </div>
        </div>

        {Object.keys(showsByTheatre).length === 0 ? (
          <Alert variant="secondary" className="mb-0">
            No showtimes available for this date.
          </Alert>
        ) : (
          <div className="d-flex flex-column gap-3">
            {Object.entries(showsByTheatre).map(([theatre, theatreShows]) => (
              <div
                key={theatre}
                className="p-3 rounded-3"
                style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
              >
                <h5 className="fw-semibold mb-3">{theatre}</h5>
                <div className="d-flex flex-wrap gap-2">
                  {theatreShows.map((show) => {
                    const availableCount = (show.totalSeats || 60) - (show.bookedSeats?.length || 0);
                    return (
                      <Button
                        key={show._id}
                        variant="outline-success"
                        className="d-flex flex-column align-items-center px-3 py-2"
                        disabled={availableCount <= 0}
                        onClick={() => navigate(`/shows/${show._id}/seats`)}
                      >
                        <span className="fw-bold">{show.time}</span>
                        <span className="small text-light">
                          &#8377;{show.ticketPrice} &middot; {availableCount} left
                        </span>
                      </Button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </Container>
  );
};

export default MovieDetails;
