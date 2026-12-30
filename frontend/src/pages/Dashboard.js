import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const COLORS = ['#2b6cb0', '#38a169', '#d69e2e', '#e53e3e'];

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [holdings, setHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);

  const loadPortfolio = useCallback(async () => {
    try {
      const [summaryRes, portfolioRes] = await Promise.all([
        api.get('portfolio/summary/'),
        api.get('portfolio/'),
      ]);
      setSummary(summaryRes.data);
      setHoldings(portfolioRes.data.holdings || []);
    } catch {
      setSummary(null);
      setHoldings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  const handleRemove = async (holdingId) => {
    if (!window.confirm('Remove this investment from your portfolio?')) return;
    setRemovingId(holdingId);
    try {
      await api.delete(`portfolio/remove/${holdingId}/`);
      await loadPortfolio();
    } catch {
      alert('Could not remove holding. Please try again.');
    } finally {
      setRemovingId(null);
    }
  };

  const chartData = summary
    ? Object.entries(summary.breakdown).map(([key, val]) => ({
        name: key.replace('_', ' ').toUpperCase(),
        value: val.current_value,
      }))
    : [];

  return (
    <div style={styles.container}>
      <Navbar />

      <div style={styles.main}>
        <h2 style={styles.welcome}>Welcome back, {user?.username}! 👋</h2>
        <p style={styles.subtext}>
          Account Type: <strong>{user?.customer_type === 'full_service' ? 'Full Service' : 'Advisory'}</strong> |{' '}
          Risk Profile:{' '}
          <strong>
            {user?.risk_profile ? (
              user.risk_profile.charAt(0).toUpperCase() + user.risk_profile.slice(1)
            ) : (
              <Link to="/quiz" style={styles.inlineLink}>Take Risk Quiz</Link>
            )}
          </strong>{' '}
          | KYC:{' '}
          <strong>
            {user?.is_kyc_verified ? (
              '✅ Verified'
            ) : (
              <Link to="/kyc" style={styles.inlineLink}>⏳ Submit / Check KYC</Link>
            )}
          </strong>
        </p>

        {loading && <p style={styles.loadingText}>Loading portfolio...</p>}

        {!loading && summary && summary.holdings_count > 0 && (
          <>
            <div style={styles.cardGrid}>
              <div style={{ ...styles.statCard, borderTop: '4px solid #2b6cb0' }}>
                <p style={styles.statLabel}>Total Invested</p>
                <p style={styles.statValue}>₹{summary.total_invested.toLocaleString('en-IN')}</p>
              </div>
              <div style={{ ...styles.statCard, borderTop: '4px solid #38a169' }}>
                <p style={styles.statLabel}>Current Value</p>
                <p style={styles.statValue}>₹{summary.total_current_value.toLocaleString('en-IN')}</p>
              </div>
              <div
                style={{
                  ...styles.statCard,
                  borderTop: summary.total_profit_loss >= 0 ? '4px solid #38a169' : '4px solid #e53e3e',
                }}
              >
                <p style={styles.statLabel}>Profit / Loss</p>
                <p
                  style={{
                    ...styles.statValue,
                    color: summary.total_profit_loss >= 0 ? '#38a169' : '#e53e3e',
                  }}
                >
                  {summary.total_profit_loss >= 0 ? '+' : ''}₹{summary.total_profit_loss.toLocaleString('en-IN')}
                </p>
              </div>
              <div style={{ ...styles.statCard, borderTop: '4px solid #d69e2e' }}>
                <p style={styles.statLabel}>Holdings</p>
                <p style={styles.statValue}>{summary.holdings_count}</p>
              </div>
            </div>

            {chartData.length > 0 && (
              <div style={styles.chartCard}>
                <h3 style={styles.chartTitle}>Portfolio Breakdown</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      outerRadius={85}
                      dataKey="value"
                      label={({ name }) => name}
                    >
                      {chartData.map((_, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `₹${Number(value).toLocaleString('en-IN')}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            <div style={styles.tableCard}>
              <div style={styles.tableHeader}>
                <h3 style={styles.chartTitle}>Your Holdings</h3>
                <Link to="/investments" style={styles.addMoreLink}>+ Add Investment</Link>
              </div>
              <div style={styles.tableWrap}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Product</th>
                      <th style={styles.th}>Type</th>
                      <th style={styles.th}>Units</th>
                      <th style={styles.th}>Invested</th>
                      <th style={styles.th}>Current Value</th>
                      <th style={styles.th}>P / L</th>
                      <th style={styles.th}>Date</th>
                      <th style={styles.th}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {holdings.map((h) => (
                      <tr key={h.id} style={styles.tr}>
                        <td style={styles.td}><strong>{h.product_name}</strong></td>
                        <td style={styles.td}>{h.product_type.replace('_', ' ').toUpperCase()}</td>
                        <td style={styles.td}>{h.units ? Number(h.units).toFixed(2) : '-'}</td>
                        <td style={styles.td}>₹{Number(h.invested_amount).toLocaleString('en-IN')}</td>
                        <td style={styles.td}>₹{Number(h.current_value).toLocaleString('en-IN')}</td>
                        <td
                          style={{
                            ...styles.td,
                            color: h.profit_loss >= 0 ? '#38a169' : '#e53e3e',
                            fontWeight: '600',
                          }}
                        >
                          {h.profit_loss >= 0 ? '+' : ''}₹{Number(h.profit_loss).toLocaleString('en-IN')} (
                          {Number(h.profit_loss_percent).toFixed(1)}%)
                        </td>
                        <td style={styles.td}>{h.purchase_date}</td>
                        <td style={styles.td}>
                          <button
                            onClick={() => handleRemove(h.id)}
                            disabled={removingId === h.id}
                            style={styles.removeBtn}
                          >
                            {removingId === h.id ? '...' : 'Remove'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {!loading && (!summary || summary.holdings_count === 0) && (
          <div style={styles.emptyState}>
            <h3 style={{ color: '#1a365d', marginBottom: '8px' }}>No investments yet</h3>
            <p style={{ color: '#718096' }}>
              Explore mutual funds, SIPs, and insurance plans to start building your portfolio.
            </p>
            <Link to="/investments" style={styles.ctaButton}>Explore Investments →</Link>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f0f4f8' },
  main: { maxWidth: '1100px', margin: '0 auto', padding: '32px 16px' },
  welcome: { fontSize: '24px', color: '#1a365d', marginBottom: '8px' },
  subtext: { color: '#4a5568', marginBottom: '32px', lineHeight: '1.6' },
  inlineLink: { color: '#2b6cb0', textDecoration: 'underline' },
  loadingText: { color: '#4a5568', textAlign: 'center', marginTop: '40px' },
  cardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '20px',
    marginBottom: '32px',
  },
  statCard: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  statLabel: { color: '#718096', fontSize: '14px', marginBottom: '8px' },
  statValue: { fontSize: '26px', fontWeight: 'bold', color: '#1a365d', margin: 0 },
  chartCard: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    marginBottom: '32px',
  },
  chartTitle: { color: '#1a365d', margin: '0 0 16px 0' },
  tableCard: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  tableHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  addMoreLink: {
    color: '#2b6cb0',
    fontWeight: '600',
    textDecoration: 'none',
    fontSize: '14px',
  },
  tableWrap: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '14px' },
  th: {
    textAlign: 'left',
    padding: '12px 10px',
    borderBottom: '2px solid #e2e8f0',
    color: '#4a5568',
    whiteSpace: 'nowrap',
  },
  tr: { borderBottom: '1px solid #edf2f7' },
  td: { padding: '12px 10px', color: '#2d3748', whiteSpace: 'nowrap' },
  removeBtn: {
    backgroundColor: '#fff5f5',
    color: '#c53030',
    border: '1px solid #feb2b2',
    borderRadius: '6px',
    padding: '4px 10px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  emptyState: {
    textAlign: 'center',
    padding: '60px 24px',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  ctaButton: {
    display: 'inline-block',
    marginTop: '16px',
    padding: '12px 24px',
    backgroundColor: '#2b6cb0',
    color: 'white',
    borderRadius: '8px',
    textDecoration: 'none',
  },
};
