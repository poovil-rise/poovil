import React, { useState } from 'react';
import { useApp, pathFor } from '../context/AppContext';
import { Spinner } from './Loader';

const Navigation = () => {
  const { currentUser, activeSection, setActiveSection, logout, authChecked } = useApp();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  const handleNavClick = (section) => {
    setActiveSection(section);
    setIsMenuOpen(false);
  };

  const handleAvatarClick = () => {
    if (currentUser.name === 'Guest') {
      setActiveSection('login');
    } else {
      setActiveSection('mybookings');
    }
  };

  const isGuest = currentUser.name === 'Guest';
  const initial = currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'G';

  return (
    <nav>
      <a href="/" className="nav-logo-wrap" aria-label="Poovil home" onClick={(e) => { e.preventDefault(); setActiveSection('about'); }} style={{ cursor: 'pointer', textDecoration: 'none' }}>
        <img src="/assets/logo-mark.webp" className="nav-logo-img" alt="Poovil Logo" width="48" height="48" />
        <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '22px', fontWeight: 500, color: 'var(--sage-dark)' }}>
          POOVIL
        </span>
      </a>
      <div className={`nav-links ${isMenuOpen ? 'open' : ''}`}>
        <a
          href={pathFor('about')}
          className={`nav-link ${activeSection === 'about' ? 'active-link' : ''}`}
          onClick={(e) => { e.preventDefault(); handleNavClick('about'); }}
        >
          About
        </a>
        <a
          href={pathFor('consultants')}
          className={`nav-link ${activeSection === 'consultants' || activeSection === 'booking' ? 'active-link' : ''}`}
          onClick={(e) => { e.preventDefault(); handleNavClick('consultants'); }}
        >
          Our Consultants
        </a>
        <a
          href={pathFor('queries')}
          className={`nav-link ${activeSection === 'queries' ? 'active-link' : ''}`}
          onClick={(e) => { e.preventDefault(); handleNavClick('queries'); }}
        >
          Queries &amp; Response
        </a>
        <a
          href={pathFor('reachus')}
          className={`nav-link ${activeSection === 'reachus' ? 'active-link' : ''}`}
          onClick={(e) => { e.preventDefault(); handleNavClick('reachus'); }}
        >
          Reach Us
        </a>
        <a
          href={pathFor('services')}
          className={`nav-link ${activeSection === 'services' ? 'active-link' : ''}`}
          onClick={(e) => { e.preventDefault(); handleNavClick('services'); }}
        >
          Services
        </a>
        <a
          href={pathFor('blog')}
          className={`nav-link ${activeSection === 'blog' ? 'active-link' : ''}`}
          onClick={(e) => { e.preventDefault(); handleNavClick('blog'); }}
        >
          The Clarity Space
        </a>
        <a
          href={pathFor('games_hub')}
          className={`nav-link ${['games_hub', 'letters', 'bloom', 'invaders', 'heartbeat'].includes(activeSection) ? 'active-link' : ''}`}
          onClick={(e) => { e.preventDefault(); handleNavClick('games_hub'); }}
        >
          Games
        </a>
        <a
          href={pathFor('mybookings')}
          className={`nav-link ${activeSection === 'mybookings' ? 'active-link' : ''}`}
          onClick={(e) => { e.preventDefault(); handleNavClick('mybookings'); }}
        >
          My Bookings
        </a>
      </div>
      <div className="nav-right">
        <button className="hamburger-btn" aria-label="Toggle menu" aria-expanded={isMenuOpen} onClick={() => setIsMenuOpen(!isMenuOpen)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--sage-dark)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {isMenuOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </>
            ) : (
              <>
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </>
            )}
          </svg>
        </button>
        <div
          className="avatar"
          id="userAvatar"
          onClick={handleAvatarClick}
          style={{ cursor: 'pointer' }}
          title={!authChecked ? 'Checking sign-in...' : isGuest ? 'Sign In / Register' : `Profile: ${currentUser.name}`}
        >
          {!authChecked ? <Spinner size={14} style={{ margin: 0 }} /> : initial}
        </div>
        {!isGuest && (
          <button className="logout-btn" onClick={logout}>
            Sign Out
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
