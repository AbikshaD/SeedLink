import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => setMenuOpen(false), [location]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const dashboardLink = user?.role === 'nursery' ? '/nursery-dashboard' : '/farmer/dashboard';

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🌱</span>
          <span className="brand-text">Seed<span className="brand-accent">Link</span></span>
        </Link>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>Home</Link>
          <Link to="/how-it-works">How it Works</Link>
          {user && <Link to={dashboardLink}>Dashboard</Link>}
          {user?.role === 'farmer' && <Link to="/farmer/crop-recommendation">Crop Advisor</Link>}
          {!user ? (
            <>
              <Link to="/login" className="nav-btn-outline">Login</Link>
              <Link to="/register" className="nav-btn-primary">Register</Link>
            </>
          ) : (
            <div className="nav-user">
              <span className="nav-user-name">{user.role === 'nursery' ? '🏪' : '🧑‍🌾'} {user.name}</span>
              <button onClick={handleLogout} className="nav-logout">Logout</button>
            </div>
          )}
        </div>

        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>
  );
}
