import React, { useState, useEffect, useMemo } from 'react';
import { Container, Row, Col, Form, InputGroup, Spinner, Alert, Button } from 'react-bootstrap';
import { moviesAPI } from '../services/api';
import MovieCard from '../components/MovieCard';

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [allMovies, setAllMovies] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInitial = async () => {
      try {
        setLoading(true);
        const { data } = await moviesAPI.getAll();
        if (!Array.isArray(data)) {
          throw new Error('Unexpected API response. Please verify REACT_APP_API_URL points to the backend server.');
        }
        setAllMovies(data);
        setMovies(data);
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to load movies. Please check if the server is running.');
      } finally {
        setLoading(false);
      }
    };
    fetchInitial();
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const params = {};
        if (search.trim()) params.search = search.trim();
        if (selectedGenre !== 'All') params.genre = selectedGenre;
        if (selectedLanguage !== 'All') params.language = selectedLanguage;

        const { data } = await moviesAPI.getAll(params);
        if (Array.isArray(data)) {
          setMovies(data);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Error filtering movies');
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [search, selectedGenre, selectedLanguage]);

  const genres = useMemo(() => {
    const set = new Set(allMovies.map((m) => m.genre).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [allMovies]);

  const languages = useMemo(() => {
    const set = new Set(allMovies.map((m) => m.language).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [allMovies]);

  const resetFilters = () => {
    setSearch('');
    setSelectedGenre('All');
    setSelectedLanguage('All');
  };

  return (
    <Container className="py-4">
      {/* Hero Banner */}
      <section className="hero-banner p-4 p-md-5 mb-4">
        <Row className="align-items-center g-4">
          <Col lg={8}>
            <span className="badge bg-danger mb-2">Now Showing</span>
            <h1 className="display-5 fw-bold mb-2">
              Movie Ticket Booking <span className="brand-accent">Made Simple</span>
            </h1>
            <p className="text-secondary fs-5 mb-0">
              Discover blockbusters, pick your preferred theatre and showtime, and reserve your
              exact seats in seconds.
            </p>
          </Col>
          <Col lg={4}>
            <InputGroup size="lg">
              <Form.Control
                type="search"
                placeholder="Search movies by title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search movies"
                className="bg-dark text-light border-secondary"
              />
            </InputGroup>
          </Col>
        </Row>
      </section>

      {/* Filter Pills */}
      <section className="cinema-panel p-3 mb-4">
        <Row className="g-3 align-items-center">
          <Col md={6}>
            <div className="small text-secondary mb-2 fw-semibold text-uppercase">Genre</div>
            <div className="d-flex flex-wrap gap-2">
              {genres.map((genre) => (
                <button
                  key={genre}
                  type="button"
                  className={`filter-pill ${selectedGenre === genre ? 'active' : ''}`}
                  onClick={() => setSelectedGenre(genre)}
                >
                  {genre}
                </button>
              ))}
            </div>
          </Col>
          <Col md={6}>
            <div className="small text-secondary mb-2 fw-semibold text-uppercase">Language</div>
            <div className="d-flex flex-wrap gap-2">
              {languages.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  className={`filter-pill ${selectedLanguage === lang ? 'active' : ''}`}
                  onClick={() => setSelectedLanguage(lang)}
                >
                  {lang}
                </button>
              ))}
            </div>
          </Col>
        </Row>
      </section>

      {/* Movies Grid */}
      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="danger" />
          <p className="text-secondary mt-3">Loading movies...</p>
        </div>
      ) : movies.length === 0 ? (
        <div className="cinema-panel text-center py-5">
          <h4 className="mb-2">No movies match your filters</h4>
          <p className="text-secondary mb-3">Try clearing your search or selecting a different genre/language.</p>
          <Button variant="outline-light" size="sm" onClick={resetFilters}>
            Reset Filters
          </Button>
        </div>
      ) : (
        <Row xs={1} sm={2} md={3} lg={4} className="g-4">
          {movies.map((movie) => (
            <Col key={movie._id}>
              <MovieCard movie={movie} />
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};

export default Home;
