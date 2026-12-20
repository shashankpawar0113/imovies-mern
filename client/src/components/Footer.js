import React from 'react';
import { Container } from 'react-bootstrap';

const Footer = () => {
  return (
    <footer className="cinema-footer py-4 mt-5">
      <Container className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
        <div>
          <strong className="text-light">
            <span className="brand-accent">I</span>Movies
          </strong>{' '}
          — Movie Ticket Booking Made Simple
        </div>
        <div className="small">
          &copy; {new Date().getFullYear()} IMovies. Built with MERN &amp; Bootstrap.
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
