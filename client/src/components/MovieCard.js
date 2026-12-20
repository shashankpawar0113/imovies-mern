import React from 'react';
import { Card, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const FALLBACK_POSTER =
  'https://via.placeholder.com/400x600/141b2d/f8fafc?text=IMovies+Poster';

const MovieCard = ({ movie }) => {
  return (
    <Card className="movie-card h-100 text-light border-0">
      <div className="movie-poster-wrapper">
        <img
          src={movie.posterUrl || FALLBACK_POSTER}
          alt={movie.title}
          className="movie-poster"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = FALLBACK_POSTER;
          }}
        />
        <span className="rating-badge">&#9733; {Number(movie.rating || 0).toFixed(1)}</span>
      </div>

      <Card.Body className="d-flex flex-column p-3">
        <Card.Title className="fs-6 fw-bold mb-2 text-truncate" title={movie.title}>
          {movie.title}
        </Card.Title>

        <div className="d-flex flex-wrap gap-1 mb-3">
          <Badge bg="secondary" className="fw-normal">
            {movie.genre}
          </Badge>
          <Badge bg="dark" className="border border-secondary fw-normal">
            {movie.language}
          </Badge>
          <Badge bg="dark" className="border border-secondary fw-normal">
            {movie.duration} min
          </Badge>
        </div>

        <Button
          as={Link}
          to={`/movies/${movie._id}`}
          className="btn-cinema w-100 mt-auto"
          size="sm"
        >
          Book Tickets
        </Button>
      </Card.Body>
    </Card>
  );
};

export default MovieCard;
