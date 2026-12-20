import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Container, Row, Col, Badge, Button, Spinner, Alert } from 'react-bootstrap';
import { bookingsAPI } from '../services/api';

const FALLBACK_POSTER =
  'https://via.placeholder.com/300x450/141b2d/f8fafc?text=IMovies';

const MyBookings = () => {
  const location = useLocation();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState(
    location.state?.newBookingId
      ? `Booking confirmed! Your ticket ID is ${location.state.newBookingId}.`
      : ''
  );

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const { data } = await bookingsAPI.getMyBookings();
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    try {
      setCancellingId(bookingId);
      setError('');
      const { data: updated } = await bookingsAPI.cancel(bookingId);
      setBookings((prev) => prev.map((b) => (b._id === bookingId ? updated : b)));
      setSuccessMsg(`Ticket ${updated.bookingId} cancelled and seats released.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setCancellingId('');
    }
  };

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">My Bookings</h2>
        <Button as={Link} to="/" variant="outline-light" size="sm">
          Book Another Movie
        </Button>
      </div>

      {successMsg && (
        <Alert variant="success" dismissible onClose={() => setSuccessMsg('')}>
          {successMsg}
        </Alert>
      )}
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="danger" />
        </div>
      ) : bookings.length === 0 ? (
        <div className="cinema-panel text-center py-5">
          <h4 className="mb-2">No bookings yet</h4>
          <p className="text-secondary mb-3">
            Explore now-showing movies and book your first ticket!
          </p>
          <Button as={Link} to="/" className="btn-cinema">
            Browse Movies
          </Button>
        </div>
      ) : (
        <Row className="g-4">
          {bookings.map((booking) => {
            const isCancelled = booking.bookingStatus === 'Cancelled';
            return (
              <Col key={booking._id} lg={6}>
                <div className={`ticket-card p-3 h-100 ${isCancelled ? 'cancelled' : ''}`}>
                  <Row className="g-3 align-items-center">
                    <Col xs={4} sm={3}>
                      <img
                        src={booking.movie?.posterUrl || FALLBACK_POSTER}
                        alt={booking.movie?.title || 'Movie'}
                        className="img-fluid rounded-2 w-100"
                        style={{ aspectRatio: '2/3', objectFit: 'cover' }}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = FALLBACK_POSTER;
                        }}
                      />
                    </Col>

                    <Col xs={8} sm={9}>
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                        <h5 className="fw-bold mb-0">{booking.movie?.title || 'Movie'}</h5>
                        <Badge bg={isCancelled ? 'secondary' : 'success'}>
                          {booking.bookingStatus}
                        </Badge>
                      </div>

                      <div className="small text-warning fw-semibold mb-2">
                        Booking ID: {booking.bookingId}
                      </div>

                      <div className="small text-secondary mb-1">
                        <strong>Theatre:</strong> {booking.show?.theatreName} ({booking.show?.city})
                      </div>
                      <div className="small text-secondary mb-1">
                        <strong>Date &amp; Time:</strong> {booking.show?.date} &middot;{' '}
                        {booking.show?.time}
                      </div>
                      <div className="small text-secondary mb-2">
                        <strong>Seats:</strong>{' '}
                        <span className="text-light fw-semibold">
                          {booking.seats?.join(', ')}
                        </span>
                      </div>

                      <div className="d-flex justify-content-between align-items-center pt-2 border-top border-secondary border-opacity-25">
                        <div>
                          <span className="small text-secondary">Total Paid: </span>
                          <strong className="text-light fs-6">&#8377;{booking.totalAmount}</strong>
                        </div>

                        {!isCancelled && (
                          <Button
                            variant="outline-danger"
                            size="sm"
                            disabled={cancellingId === booking._id}
                            onClick={() => handleCancel(booking._id)}
                          >
                            {cancellingId === booking._id ? (
                              <Spinner animation="border" size="sm" />
                            ) : (
                              'Cancel Ticket'
                            )}
                          </Button>
                        )}
                      </div>
                    </Col>
                  </Row>
                </div>
              </Col>
            );
          })}
        </Row>
      )}
    </Container>
  );
};

export default MyBookings;
