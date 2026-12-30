import React, { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await api.get('notifications/');
      setItems(res.data.notifications || []);
      setUnreadCount(res.data.unread || 0);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const markRead = async (id) => {
    try {
      await api.post(`notifications/${id}/read/`);
      await loadNotifications();
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    try {
      await api.post('notifications/mark-all-read/');
      await loadNotifications();
    } catch {
      // ignore
    }
  };

  return (
    <div style={styles.container}>
      <Navbar />
      <div style={styles.main}>
        <div style={styles.header}>
          <h2 style={styles.heading}>Notifications ({unreadCount} unread)</h2>
          {unreadCount > 0 && (
            <button onClick={markAllRead} style={styles.markAllBtn}>
              Mark all as read
            </button>
          )}
        </div>

        {loading && <p style={styles.empty}>Loading notifications...</p>}

        {!loading && items.length > 0 && (
          <div style={styles.list}>
            {items.map((n) => (
              <div
                key={n.id}
                style={{
                  ...styles.item,
                  backgroundColor: n.is_read ? 'white' : '#ebf8ff',
                  borderLeft: n.is_read ? '4px solid #cbd5e0' : '4px solid #2b6cb0',
                }}
              >
                <div style={styles.itemTop}>
                  <div>
                    <span style={styles.typeBadge}>{n.type.toUpperCase()}</span>
                    <strong style={styles.title}>{n.title}</strong>
                  </div>
                  <span style={styles.date}>{new Date(n.created_at).toLocaleString()}</span>
                </div>
                <p style={styles.message}>{n.message}</p>
                {!n.is_read && (
                  <button onClick={() => markRead(n.id)} style={styles.readBtn}>
                    Mark as read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {!loading && items.length === 0 && (
          <div style={styles.emptyCard}>
            <p style={{ color: '#718096', margin: 0 }}>You have no notifications yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f0f4f8' },
  main: { maxWidth: '800px', margin: '0 auto', padding: '32px 16px' },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
    marginBottom: '20px',
  },
  heading: { color: '#1a365d', margin: 0 },
  markAllBtn: {
    padding: '8px 16px',
    backgroundColor: '#2b6cb0',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  list: { display: 'flex', flexDirection: 'column', gap: '12px' },
  item: {
    padding: '16px 20px',
    borderRadius: '10px',
    boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
  },
  itemTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '8px',
    marginBottom: '6px',
  },
  typeBadge: {
    backgroundColor: '#edf2f7',
    color: '#4a5568',
    fontSize: '11px',
    padding: '2px 8px',
    borderRadius: '8px',
    marginRight: '8px',
  },
  title: { color: '#1a365d', fontSize: '15px' },
  date: { color: '#718096', fontSize: '12px' },
  message: { color: '#2d3748', fontSize: '14px', margin: '0 0 8px 0' },
  readBtn: {
    backgroundColor: 'transparent',
    color: '#2b6cb0',
    border: '1px solid #2b6cb0',
    borderRadius: '6px',
    padding: '4px 10px',
    fontSize: '12px',
    cursor: 'pointer',
  },
  emptyCard: {
    backgroundColor: 'white',
    padding: '48px',
    borderRadius: '12px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  empty: { textAlign: 'center', color: '#718096', marginTop: '40px' },
};
