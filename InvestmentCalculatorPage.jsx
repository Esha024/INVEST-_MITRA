import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { TrendingUp, LayoutDashboard, BookOpen, Briefcase, History, MessageSquare, LogOut, User, Wallet, Sun, Moon, SlidersHorizontal, Calculator } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, wallet } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [isVisible, setIsVisible] = useState(true);
  const timerRef = useRef(null);

  useEffect(() => {
    // Only apply scroll listener if not on pages where navbar is hidden
    if (['/payment', '/login', '/signup', '/demat'].includes(location.pathname)) return;

    const handleMouseMove = (e) => {
      if (e.clientY <= 40) {
        setIsVisible(true);
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
      } else {
        if (isVisible && !timerRef.current) {
          timerRef.current = setTimeout(() => {
            setIsVisible(false);
          }, 2000);
        }
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    if (!timerRef.current) {
      timerRef.current = setTimeout(() => setIsVisible(false), 2000);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isVisible, location.pathname]);

  const isActive = (path) => location.pathname === path;

  // Hide completely on specific pages for distraction-free view
  if (['/payment', '/login', '/signup', '/demat'].includes(location.pathname)) {
    return null;
  }

  return (
    <motion.nav
      className="navbar glass"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: isVisible ? 0 : -100, opacity: isVisible ? 1 : 0 }}
      transition={{ type: "spring", stiffness: 100, damping: 20 }}
    >
      <div className="nav-container">
        <div className="nav-logo" onClick={() => navigate('/')}>
          <TrendingUp size={32} color="#3b82f6" />
          <span>Invest Mitra</span>
        </div>

        {user && (
          <div className="nav-links">
            <Link to="/dashboard" className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}>
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </Link>
            <Link to="/portfolio" className={`nav-item ${isActive('/portfolio') ? 'active' : ''}`}>
              <Briefcase size={20} />
              <span>Portfolio</span>
            </Link>
            <Link to="/transactions" className={`nav-item ${isActive('/transactions') ? 'active' : ''}`}>
              <History size={20} />
              <span>History</span>
            </Link>
            <Link to="/calculator" className={`nav-item ${isActive('/calculator') ? 'active' : ''}`}>
              <Calculator size={20} />
              <span>Calculator</span>
            </Link>
            <Link to="/educational" className={`nav-item ${isActive('/educational') ? 'active' : ''}`}>
              <BookOpen size={20} />
              <span>Learn</span>
            </Link>
            <Link to="/feedback" className={`nav-item ${isActive('/feedback') ? 'active' : ''}`}>
              <MessageSquare size={20} />
              <span>Feedback</span>
            </Link>
          </div>
        )}

        <div className="nav-user-actions">
          <button className="create-demat-btn" onClick={() => navigate('/demat')} title="Open Demat Account">
            Open Demat Account
          </button>

          {user && (
            <div className="nav-wallet-pill glass">
              <Wallet size={16} color="#3b82f6" />
              <span>${wallet.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
          )}

          <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {user ? (
            <div className="nav-profile-group">
              <Link to="/profile" className={`profile-badge ${isActive('/profile') ? 'active-profile' : ''}`}>
                <User size={18} />
              </Link>
              <button className="logout-icon-btn" onClick={logout}>
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="nav-auth-btns">
              <button className="btn-login" onClick={() => navigate('/login')}>Log In</button>
              <button className="btn-signup" onClick={() => navigate('/signup')}>Sign Up</button>
            </div>
          )}

          <div className="nav-status-pill desktop-only">
            <div className="pulse-dot"></div>
            <span>LIVE</span>
          </div>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{
        __html: `
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 80px;
          z-index: 1000;
          display: flex;
          align-items: center;
          padding: 0 2rem;
          background: var(--bg-glass);
          border-bottom: 1px solid var(--border-glass);
        }
        .nav-container {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          width: 100%;
          max-width: 1600px;
          margin: 0 auto;
        }
        .nav-logo {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--primary-color);
          cursor: pointer;
          transition: all 0.3s;
        }
        .nav-logo:hover {
          filter: drop-shadow(0 0 10px rgba(59, 130, 246, 0.5));
          transform: translateY(-1px);
        }
        .nav-links {
          display: flex;
          gap: 1rem;
          background: rgba(100, 116, 139, 0.05);
          padding: 6px;
          border-radius: 14px;
          border: 1px solid var(--border-glass);
          margin-right: auto;
          padding-right: 20px;
        }
        .nav-item {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          color: var(--text-secondary);
          font-weight: 600;
          font-size: 0.875rem;
          padding: 8px 16px;
          border-radius: 10px;
          transition: all 0.3s;
        }
        .nav-item:hover {
          color: var(--text-main);
          background: rgba(100, 116, 139, 0.1);
        }
        .nav-item.active {
          color: white;
          background: var(--primary-color);
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
        }
        .nav-user-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        .nav-wallet-pill {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 14px;
          border-radius: 12px;
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.2);
          font-weight: 700;
          font-size: 0.95rem;
          color: var(--primary-color);
        }
        .create-demat-btn {
          background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
          color: white;
          border: none;
          padding: 8px 18px;
          border-radius: 12px;
          font-weight: 700;
          font-size: 0.9rem;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
          white-space: nowrap;
        }
        .create-demat-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(139, 92, 246, 0.4);
        }
        .nav-profile-group {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(100, 116, 139, 0.05);
          padding: 6px;
          border-radius: 12px;
          border: 1px solid var(--border-glass);
        }
        .profile-badge {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: var(--bg-card);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-secondary);
          transition: all 0.3s;
        }
        .profile-badge:hover, .active-profile {
          color: var(--primary-color);
          background: rgba(59, 130, 246, 0.1);
        }
        .active-profile {
          border: 1px solid var(--primary-color);
        }
        .logout-icon-btn {
          background: transparent;
          color: var(--text-secondary);
          padding: 6px;
          border-radius: 6px;
        }
        .logout-icon-btn:hover {
          color: var(--accent-red);
          background: rgba(239, 68, 68, 0.1);
        }
        .nav-auth-btns { display: flex; align-items: center; gap: 1rem; }
        .theme-toggle-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(100, 116, 139, 0.05);
          color: var(--text-secondary);
          transition: all 0.3s ease;
          border: 1px solid var(--border-glass);
        }
        .theme-toggle-btn:hover {
          background: rgba(100, 116, 139, 0.1);
          color: var(--text-main);
        }
        .btn-login { 
          color: var(--text-secondary); 
          font-weight: 600; 
          font-size: 0.95rem; 
          background: transparent;
          border: 1px solid transparent;
          padding: 8px 16px;
          border-radius: 10px;
          transition: all 0.3s;
        }
        .btn-login:hover {
          color: var(--text-main);
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.1);
        }
        .btn-register { 
          background: var(--primary-color); 
          color: #fff; 
          padding: 10px 22px; 
          border-radius: 10px; 
          font-weight: 700; 
          font-size: 0.95rem; 
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
          transition: all 0.3s;
        }
        .btn-register:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
          background: #2563eb;
        }
        
        .nav-status-pill {
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(16, 185, 129, 0.1);
          padding: 6px 10px;
          border-radius: 99px;
          border: 1px solid rgba(16, 185, 129, 0.2);
        }
        .nav-status-pill span {
          font-size: 0.65rem;
          font-weight: 800;
          color: #10b981;
        }
        .pulse-dot {
          width: 6px;
          height: 6px;
          background: #10b981;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
          70% { transform: scale(1); box-shadow: 0 0 0 4px rgba(16, 185, 129, 0); }
          100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
        }
        @media (max-width: 1100px) {
          .nav-links span, .desktop-only { display: none; }
          .nav-item { padding: 8px; }
        }
      `}} />
    </motion.nav>
  );
};

export default Navbar;
