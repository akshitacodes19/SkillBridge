import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Menu, Sparkles, X } from 'lucide-react';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const links = (
    <>
      <Link to="/" className={isHome ? 'home-nav-link' : 'hover:text-brand-orchid transition-colors'}>Home</Link>
      <Link to="/browse" className={isHome ? 'home-nav-link' : 'hover:text-brand-orchid transition-colors'}>{isHome ? 'Browse Skills' : 'Browse'}</Link>
      <Link to="/swaps" className={isHome ? 'home-nav-link' : 'hover:text-brand-orchid transition-colors'}>My Swap Requests</Link>
      {isAuthenticated && (
        <Link to="/smart-matches" className={isHome ? 'home-nav-link' : 'hover:text-brand-orchid transition-colors'}>Smart Matches</Link>
      )}
      {isAuthenticated && (
        <Link to="/cycle-matches" className={isHome ? 'home-nav-link' : 'hover:text-brand-orchid transition-colors'}>Multi-way Matches</Link>
      )}
    </>
  );

  return (
    <nav className={isHome ? `home-navbar${scrolled ? ' home-navbar-scrolled' : ''}` : 'fixed top-0 left-0 w-full z-50 bg-white/90 shadow-card-lg border-b border-brand-pink/40'} style={!isHome ? { backdropFilter: 'blur(8px)' } : undefined}>
      {isHome ? (
        <div className="home-nav-inner">
          <Link to="/" className="home-nav-brand" aria-label="SkillBridge home">
            <span className="home-nav-brand-mark"><Sparkles aria-hidden="true" /></span>
            <span>SkillBridge</span>
          </Link>
          <div className="home-nav-links">{links}</div>
          <div className="home-nav-actions">
            <NotificationBell />
            <div className="home-nav-account-actions">
              {isAuthenticated ? (
                <Link to="/profile" className="home-nav-profile" aria-label="Your profile">
                  {user && user.profilePhoto ? (
                    <img src={user.profilePhoto} alt="" className="w-10 h-10 rounded-full object-cover border-2 border-brand-orchid shadow" />
                  ) : (
                    <span>{user && user.name ? user.name.charAt(0).toUpperCase() : 'U'}</span>
                  )}
                </Link>
              ) : (
                <>
                  <Link to="/login" className="home-nav-login">Log in</Link>
                  <Link to="/register" className="home-nav-join">Join SkillBridge</Link>
                </>
              )}
            </div>
          </div>
          <button
            type="button"
            className="home-nav-toggle"
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
          {menuOpen && (
            <div className="home-mobile-menu">
              {links}
              {isAuthenticated ? (
                <Link to="/profile" className="home-mobile-account">Your profile</Link>
              ) : (
                <>
                  <Link to="/login" className="home-mobile-account">Log in</Link>
                  <Link to="/register" className="home-mobile-join">Create your profile</Link>
                </>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="max-w-7xl mx-auto flex items-center justify-between px-8 py-3">
          <Link to="/" className="text-2xl font-extrabold tracking-tight text-brand-plum">SkillBridge</Link>
          <div className="flex-1 flex justify-center">
            <div className="flex space-x-10 text-lg font-medium text-brand-plum">{links}</div>
          </div>
          <div className="flex items-center">
            {isAuthenticated ? (
              <>
                <NotificationBell />
                <Link to="/profile" className="ml-4">
                  {user && user.profilePhoto ? (
                    <img src={user.profilePhoto} alt="Profile" className="w-10 h-10 rounded-full object-cover border-2 border-brand-orchid shadow" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-brand-orchid flex items-center justify-center text-white font-bold text-xl">
                      {user && user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                  )}
                </Link>
              </>
            ) : (
              <Link to="/login" className="ml-4 px-5 py-2 rounded-lg border border-brand-plum text-brand-plum hover:bg-brand-plum hover:text-white font-semibold transition-colors">Login</Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;