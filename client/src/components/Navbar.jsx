// src/components/Navbar.jsx
import React, { useState, useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { FaSun, FaMoon, FaBars, FaTimes, FaAngleDown, FaDesktop } from 'react-icons/fa';
import { useTheme } from '../context/ThemeContext.jsx';
import Chatbot from './Chatbot';
import './Navbar.css';

const Navbar = () => {
  const { theme, toggleTheme, isTransitioning } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Effect for handling scroll
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Effect for locking body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : 'unset';
  }, [isMenuOpen]);

  // Effect for closing dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const closeMenu = () => {
    setIsMenuOpen(false);
    setIsDropdownOpen(false);
  };

  const handleDropdownToggle = (e) => {
    e.preventDefault();
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleDropdownLinkClick = () => {
    closeMenu();
  };

  const handleThemeToggle = () => {
    // Add transition class to body during theme change
    document.body.classList.add('theme-transitioning');
    toggleTheme();
    setTimeout(() => {
      document.body.classList.remove('theme-transitioning');
    }, 300);
  };

  return (
    <>
      <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
        <div className="nav-container">
          <NavLink to="/" className="nav-logo">
            SkillForce
          </NavLink>

          <button
            className="menu-toggle"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <FaTimes /> : <FaBars />}
          </button>

          <div className={`nav-menu ${isMenuOpen ? 'open' : ''}`}>
            <NavLink to="/" className="nav-link" onClick={closeMenu}>
              Home
            </NavLink>
            <NavLink to="/about" className="nav-link" onClick={closeMenu}>
              About
            </NavLink>
            
            <div className="nav-item-dropdown" ref={dropdownRef}>
              <a
                href="#"
                className={`nav-link has-dropdown ${isDropdownOpen ? 'active' : ''}`}
                onClick={handleDropdownToggle}
              >
                Services
                <FaAngleDown className={`dropdown-arrow ${isDropdownOpen ? 'open' : ''}`} />
              </a>
              <ul className={`dropdown-menu ${isDropdownOpen ? 'open' : ''}`}>
                <li>
                  <NavLink 
                    to="/jobseeker" 
                    className="dropdown-link"
                    onClick={handleDropdownLinkClick}
                  >
                    For Job Seekers
                  </NavLink>
                </li>
                <li>
                  <NavLink 
                    to="/jobprovider" 
                    className="dropdown-link"
                    onClick={handleDropdownLinkClick}
                  >
                    For Job Providers
                  </NavLink>
                </li>
              </ul>
            </div>

            <div className="nav-actions">
              <button
                onClick={handleThemeToggle}
                className={`theme-toggle ${isTransitioning ? 'transitioning' : ''}`}
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              >
                <div className="theme-toggle-track">
                  <div className="theme-toggle-thumb">
                    {theme === 'light' ? <FaSun size={12} /> : <FaMoon size={12} />}
                  </div>
                </div>
              </button>

              <NavLink to="/admin" className="nav-link" onClick={closeMenu}>
                Admin
              </NavLink>
            </div>
          </div>
        </div>
      </nav>
      
      <Chatbot />
    </>
  );
};

export default Navbar;
