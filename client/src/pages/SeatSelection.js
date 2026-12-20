import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { Container, Row, Col, Button, Spinner, Alert, Badge } from 'react-bootstrap';
import { showsAPI, bookingsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ROWS = ['A', 'B', 'C', 'D', 'E', 'F'];
const SEATS_PER_ROW = 10;

const SeatSelection = () => {
  const { showId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const [show, setShow] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchShow = useCallback(async () => {
    try {
      const { data } = await showsAPI.getById(showId);
      setShow(data);
      // Remove any selected seats that became booked in the meantime
      setSelectedSeats((prev) => prev.filter((s) => !data.bookedSeats.includes(s)));
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load show details');
      return null;
    } finally {
      setLoading(false);
    }
  }, [showId]);

  useEffect(() => {
    fetchShow();
    // Periodically refresh seat availability every 15 seconds
    const interval = setInterval(fetchShow, 15000);
    return () => clearInterval(interval);
  }, [fetchShow]);

  const toggleSeat = (seatCode) => {
    if (!show || show.bookedSeats.includes(seatCode)) return;
    setError('');
    setSelectedSeats((prev) =>
      prev.includes(seatCode) ? prev.filter((s) => s !== seatCode) : [...prev, seatCode]
    );
  };

  const handleConfirmBooking = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }

    if (selectedSeats.length === 0) {
      setError('Please select at least one seat.');
      return;
    }

    try {
      setBookingLoading(true);
      setError('');

      // Re-fetch latest seat availability right before confirming
      const latestShow = await fetchShow();
      if (!latestShow) return;

      const conflict = selectedSeats.some((s) => latestShow.bookedSeats.includes(s));
      if (conflict) {
        setError('Some of your selected seats were just booked by another user. Please select again.');
        return;
      }

      const { data: booking } = await bookingsAPI.create({
        showId,
        seats: selectedSeats,
      });

      navigate('/my-bookings', {
        state: { newBookingId: booking.bookingId },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
      await fetchShow();
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="danger" />
      </Container>
    );
  }

  if (!show) {
    return (
      <Container className="py-5">
        <Alert variant="danger">{error || 'Show not found'}</Alert>
        <Button as={Link} to="/" variant="outline-light">
          Back to Home
        </Button>
      </Container>
    );
  }

  const totalAmount = selectedSeats.length * show.ticketPrice;

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <Button as={Link} to={`/movies/${show.movie?._id}`} variant="outline-secondary" size="sm">
          &larr; Back to Showtimes
        </Button>
        <Button variant="outline-light" size="sm" onClick={fetchShow}>
          Refresh Seats
        </Button>
      </div>

      {/* Show Header */}
      <div className="cinema-panel p-3 mb-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
        <div>
          <h4 className="fw-bold mb-1">{show.movie?.title}</h4>
          <div className="text-secondary small">
            {show.theatreName} ({show.city}) &middot; {show.date} &middot;{' '}
            <Badge bg="danger">{show.time}</Badge>
          </div>
        </div>
        <div className="text-md-end">
          <div className="small text-secondary">Ticket Price</div>
          <div className="fs-5 fw-bold text-warning">&#8377;{show.ticketPrice}</div>
        </div>
      </div>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Row className="g-4">
        {/* Seat Map */}
        <Col lg={8}>
          <div className="cinema-panel p-4">
            <div className="text-center mb-4">
              <div className="cinema-screen" />
              <div className="small text-secondary text-uppercase tracking-wide">
                All eyes this way &mdash; Cinema Screen
              </div>
            </div>

            <div className="seat-grid-container my-4">
              {ROWS.map((row) => (
                <div key={row} className="seat-row">
                  <span className="seat-row-label">{row}</span>
                  {Array.from({ length: SEATS_PER_ROW }, (_, idx) => {
                    const seatNum = idx + 1;
                    const seatCode = `${row}${seatNum}`;
                    const isBooked = show.bookedSeats.includes(seatCode);
                    const isSelected = selectedSeats.includes(seatCode);

                    const statusClass = isBooked
                      ? 'booked'
                      : isSelected
                      ? 'selected'
                      : 'available';

                    return (
                      <React.Fragment key={seatCode}>
                        {seatNum === 6 && <span className="seat-aisle-gap" />}
                        <button
                          type="button"
                          className={`seat-btn ${statusClass}`}
                          disabled={isBooked}
                          onClick={() => toggleSeat(seatCode)}
                          title={isBooked ? `${seatCode} (Booked)` : `Seat ${seatCode}`}
                        >
                          {seatNum}
                        </button>
                      </React.Fragment>
                    );
                  })}
                  <span className="seat-row-label">{row}</span>
                </div>
              ))}
            </div>

            {/* Color Legend */}
            <div className="d-flex justify-content-center flex-wrap gap-4 pt-3 border-top border-secondary border-opacity-25 small">
              <div className="d-flex align-items-center gap-2">
                <span className="legend-box legend-available" />
                <span>Available</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="legend-box legend-selected" />
                <span>Selected</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="legend-box legend-booked" />
                <span>Booked / Unavailable</span>
              </div>
            </div>
          </div>
        </Col>

        {/* Booking Summary Sidebar */}
        <Col lg={4}>
          <div className="cinema-panel p-4 sticky-top" style={{ top: '84px' }}>
            <h5 className="fw-bold mb-3 pb-2 border-bottom border-secondary border-opacity-25">
              Booking Summary
            </h5>

            <div className="d-flex justify-content-between mb-2 small">
              <span className="text-secondary">Selected Seats ({selectedSeats.length})</span>
              <span className="fw-semibold text-end">
                {selectedSeats.length > 0 ? selectedSeats.slice().sort().join(', ') : 'None'}
              </span>
            </div>

            <div className="d-flex justify-content-between mb-2 small">
              <span className="text-secondary">Price per Ticket</span>
              <span>&#8377;{show.ticketPrice}</span>
            </div>

            <hr className="border-secondary border-opacity-25" />

            <div className="d-flex justify-content-between align-items-center mb-4">
              <span className="fw-bold">Total Amount</span>
              <span className="fs-4 fw-bold text-warning">&#8377;{totalAmount}</span>
            </div>

            <Button
              className="btn-cinema w-100 py-2"
              disabled={selectedSeats.length === 0 || bookingLoading}
              onClick={handleConfirmBooking}
            >
              {bookingLoading ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Confirming...
                </>
              ) : isAuthenticated ? (
                'Confirm Booking'
              ) : (
                'Login to Confirm Booking'
              )}
            </Button>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default SeatSelection;
