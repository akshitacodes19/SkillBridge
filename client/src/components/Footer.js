import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

const Footer = () => {
  const location = useLocation();

  if (location.pathname === '/') {
    return (
      <footer className="home-footer">
        <div className="home-footer-inner">
          <div className="home-footer-brand">
            <Link to="/" className="home-footer-logo">
              <span className="home-footer-logo-mark"><Sparkles aria-hidden="true" /></span>
              SkillBridge
            </Link>
            <p>A student-powered community for sharing skills, growing together, and learning beyond the classroom.</p>
          </div>
          <div className="home-footer-column">
            <h2>Explore</h2>
            <Link to="/">Home</Link>
            <Link to="/browse">Browse skills</Link>
            <Link to="/#how-it-works">How it works</Link>
          </div>
          <div className="home-footer-column">
            <h2>Get started</h2>
            <Link to="/register">Create a profile</Link>
            <Link to="/login">Log in</Link>
          </div>
        </div>
        <div className="home-footer-bottom">
          <p>&copy; {new Date().getFullYear()} SkillBridge. All rights reserved.</p>
          <p>Learn together. Grow together.</p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="w-full bg-white/90 border-t border-brand-plum/20 py-6 flex justify-center items-center mt-auto animate-fade-in">
      <span className="text-brand-plum text-sm font-semibold">&copy; 2025 SkillBridge. All rights reserved.</span>
    </footer>
  );
};

export default Footer;