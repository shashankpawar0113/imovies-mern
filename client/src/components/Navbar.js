import React from 'react';
import { Navbar as BSNavbar, Nav, Container, Button, Badge } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <BSNavbar expand="lg" variant="dark" sticky="top" className="cinema-navbar py-2">
      <Container>
        <BSNavbar.Brand as={Link} to="/" className="brand-logo d-flex align-items-center gap-2">
          <span className="brand-accent">I</span>
          <span>Movies</span>
          <Badge bg="danger" className="fs-6 fw-normal px-2 py-1 d-none d-sm-inline">
            Cinema
          </Badge>
        </BSNavbar.Brand>

        <BSNavbar.Toggle aria-controls="imovies-nav" />
        <BSNavbar.Collapse id="imovies-nav">
          <Nav className="me-auto ms-lg-4 gap-lg-2">
            <Nav.Link as={NavLink} to="/" end>
              Home
            </Nav.Link>
            <Nav.Link as={NavLink} to="/my-bookings">
              My Bookings
            </Nav.Link>
          </Nav>

          <Nav className="align-items-lg-center gap-2 mt-2 mt-lg-0">
            {isAuthenticated ? (
              <>
                <span className="text-light small me-2">
                  Signed in as <strong>{user?.name}</strong>
                </span>
                <Button variant="outline-light" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button as={Link} to="/login" variant="outline-light" size="sm">
                  Login
                </Button>
                <Button as={Link} to="/register" className="btn-cinema" size="sm">
                  Register
                </Button>
              </>
            )}
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  );
};

export default Navbar;
