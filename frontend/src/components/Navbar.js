import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Navbar() {
  const { logout } = useAuth();
  const location = useLocation();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    api
      .get('notifications/unread-count/')
      .then((res) => setUnread(res.data.unread_count || 0))
      .catch(() => {});
  }, [location.pathname]);

  const linkStyle = (path) => ({
    ...styles.navLink,
    color: location.pathname.startsWith(path) ? '#ffffff' : '#bee3f8',
    fontWeight: location.pathname.startsWith(path) ? 'bold' : 'normal',
  });

  return (
    <nav style={styles.nav}>
      <Link to="/dashboard" style={styles.navTitle}>
        🏦 RoyalOak Fintech
      </Link>
      <div style={styles.navLinks}>
        <Link to="/dashboard" style={linkStyle('/dashboard')}>Dashboard</Link>
        <Link to="/investments" style={linkStyle('/investments')}>Investments</Link>
        <Link to="/blog" style={linkStyle('/blog')}>Blog</Link>
        <Link to="/quiz" style={linkStyle('/quiz')}>Risk Quiz</Link>
        <Link to="/kyc" style={linkStyle('/kyc')}>KYC</Link>
        <Link to="/notifications" style={linkStyle('/notifications')}>
          🔔 {unread}
        </Link>
        <button onClick={logout} style={styles.logoutBtn}>Logout</button>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    backgroundColor: '#1a365d',
    padding: '16px 32px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
  },
  navTitle: {
    color: 'white',
    fontSize: '20px',
    fontWeight: 'bold',
    textDecoration: 'none',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    flexWrap: 'wrap',
  },
  navLink: {
    textDecoration: 'none',
    fontSize: '15px',
  },
  logoutBtn: {
    backgroundColor: '#e53e3e',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
  },
};
