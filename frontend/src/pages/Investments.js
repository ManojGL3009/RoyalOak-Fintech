import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function Investments() {
  const [activeTab, setActiveTab] = useState('mutual_funds');
  const [allFunds, setAllFunds] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [recommendedError, setRecommendedError] = useState('');
  const [insurance, setInsurance] = useState([]);
  const [filter, setFilter] = useState('');

  // Simple inline "Invest" state
  const [investTarget, setInvestTarget] = useState(null); // e.g. "mf-1", "sip-2", "ins-3"
  const [investAmount, setInvestAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    api.get('investments/mutual-funds/').then((res) => setAllFunds(res.data)).catch(() => {});
    api.get('investments/insurance/').then((res) => setInsurance(res.data)).catch(() => {});
    api
      .get('investments/recommended/')
      .then((res) => {
        setRecommended(res.data);
        setRecommendedError('');
      })
      .catch((err) => {
        setRecommended([]);
        setRecommendedError(
          err.response?.data?.error || 'Complete the risk quiz to see recommended funds.'
        );
      });
  }, []);

  const filteredFunds = useMemo(() => {
    if (!filter) return allFunds;
    return allFunds.filter((f) => f.risk_level === filter);
  }, [allFunds, filter]);

  const sipItems = useMemo(() => {
    const list = [];
    allFunds.forEach((fund) => {
      (fund.sips || []).forEach((sip) => {
        list.push({ fund, sip });
      });
    });
    return list;
  }, [allFunds]);

  const openInvest = (key, defaultAmount) => {
    setInvestTarget(key);
    setInvestAmount(String(defaultAmount || ''));
    setFeedback({ type: '', message: '' });
  };

  const handleInvestSubmit = async (payload, minAmount) => {
    const amount = Number(investAmount);
    if (!amount || amount <= 0) {
      setFeedback({ type: 'error', message: 'Enter a valid amount greater than ₹0.' });
      return;
    }
    if (minAmount && amount < Number(minAmount)) {
      setFeedback({ type: 'error', message: `Minimum amount is ₹${minAmount}.` });
      return;
    }

    setSubmitting(true);
    setFeedback({ type: '', message: '' });
    try {
      const today = new Date().toISOString().split('T')[0];
      await api.post('portfolio/add/', {
        ...payload,
        invested_amount: amount,
        purchase_date: today,
      });
      setFeedback({ type: 'success', message: 'Added to your portfolio! Check your Dashboard.' });
      setInvestTarget(null);
      setInvestAmount('');
    } catch (err) {
      const data = err.response?.data;
      const msg =
        (data && typeof data === 'object' ? Object.values(data).flat().join(' ') : null) ||
        'Could not add investment. Please try again.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const renderFundCard = (fund, keyPrefix = 'mf') => {
    const targetKey = `${keyPrefix}-${fund.id}`;
    return (
      <div key={fund.id} style={styles.card}>
        <h3 style={styles.cardTitle}>{fund.name}</h3>
        <p style={styles.cardSubtitle}>{fund.fund_house}</p>
        <div style={styles.badges}>
          <span style={{ ...styles.badge, backgroundColor: '#ebf8ff', color: '#2b6cb0' }}>
            {fund.category}
          </span>
          <span
            style={{
              ...styles.badge,
              backgroundColor:
                fund.risk_level === 'low'
                  ? '#f0fff4'
                  : fund.risk_level === 'medium'
                  ? '#fffff0'
                  : '#fff5f5',
              color:
                fund.risk_level === 'low'
                  ? '#38a169'
                  : fund.risk_level === 'medium'
                  ? '#d69e2e'
                  : '#e53e3e',
            }}
          >
            {fund.risk_level} risk
          </span>
        </div>
        <div style={styles.statsRow}>
          <div>
            <p style={styles.statLabel}>1Y Return</p>
            <p style={styles.statGreen}>{fund.returns_1yr}%</p>
          </div>
          <div>
            <p style={styles.statLabel}>3Y Return</p>
            <p style={styles.statGreen}>{fund.returns_3yr}%</p>
          </div>
          <div>
            <p style={styles.statLabel}>5Y Return</p>
            <p style={styles.statGreen}>{fund.returns_5yr}%</p>
          </div>
          <div>
            <p style={styles.statLabel}>NAV</p>
            <p style={styles.statBlue}>₹{fund.nav}</p>
          </div>
        </div>
        <p style={styles.minText}>Min. Investment: ₹{fund.minimum_investment}</p>

        {investTarget === targetKey ? (
          <div style={styles.investBox}>
            <input
              type="number"
              min={fund.minimum_investment}
              value={investAmount}
              onChange={(e) => setInvestAmount(e.target.value)}
              placeholder={`Amount (min ₹${fund.minimum_investment})`}
              style={styles.investInput}
            />
            <div style={styles.investActions}>
              <button
                onClick={() =>
                  handleInvestSubmit(
                    { product_type: 'mutual_fund', mutual_fund: fund.id },
                    fund.minimum_investment
                  )
                }
                disabled={submitting}
                style={styles.confirmBtn}
              >
                {submitting ? 'Saving...' : 'Confirm'}
              </button>
              <button onClick={() => setInvestTarget(null)} style={styles.cancelBtn}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => openInvest(targetKey, fund.minimum_investment)}
            style={styles.investBtn}
          >
            Invest Now
          </button>
        )}
      </div>
    );
  };

  const tabs = [
    { key: 'mutual_funds', label: '📈 Mutual Funds', count: filteredFunds.length },
    { key: 'sips', label: '🔄 SIPs', count: sipItems.length },
    { key: 'recommended', label: '⭐ Recommended', count: recommended.length },
    { key: 'insurance', label: '🛡️ Insurance', count: insurance.length },
  ];

  return (
    <div style={styles.container}>
      <Navbar />

      <div style={styles.main}>
        <h2 style={styles.heading}>Investment Products</h2>

        {feedback.message && (
          <div
            style={{
              ...styles.feedback,
              backgroundColor: feedback.type === 'success' ? '#f0fff4' : '#fed7d7',
              color: feedback.type === 'success' ? '#276749' : '#c53030',
              borderColor: feedback.type === 'success' ? '#9ae6b4' : '#feb2b2',
            }}
          >
            {feedback.message}{' '}
            {feedback.type === 'success' && (
              <Link to="/dashboard" style={{ color: '#276749', fontWeight: 'bold' }}>
                View Dashboard →
              </Link>
            )}
          </div>
        )}

        <div style={styles.tabs}>
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key);
                setInvestTarget(null);
              }}
              style={{
                ...styles.tab,
                backgroundColor: activeTab === tab.key ? '#2b6cb0' : 'white',
                color: activeTab === tab.key ? 'white' : '#4a5568',
                borderBottom:
                  activeTab === tab.key ? '3px solid #1a365d' : '3px solid transparent',
              }}
            >
              {tab.label} <span style={styles.tabCount}>{tab.count}</span>
            </button>
          ))}
        </div>

        {/* Mutual Funds Tab */}
        {activeTab === 'mutual_funds' && (
          <div>
            <div style={styles.filters}>
              {['', 'low', 'medium', 'high'].map((r) => (
                <button
                  key={r}
                  onClick={() => setFilter(r)}
                  style={{
                    ...styles.filterBtn,
                    backgroundColor: filter === r ? '#2b6cb0' : '#e2e8f0',
                    color: filter === r ? 'white' : '#4a5568',
                  }}
                >
                  {r === '' ? 'All' : r.charAt(0).toUpperCase() + r.slice(1)} Risk
                </button>
              ))}
            </div>
            <div style={styles.grid}>{filteredFunds.map((fund) => renderFundCard(fund, 'mf'))}</div>
            {filteredFunds.length === 0 && <p style={styles.empty}>No mutual funds found.</p>}
          </div>
        )}

        {/* SIPs Tab */}
        {activeTab === 'sips' && (
          <div>
            <div style={styles.grid}>
              {sipItems.map(({ fund, sip }) => {
                const targetKey = `sip-${sip.id}`;
                return (
                  <div key={sip.id} style={styles.card}>
                    <h3 style={styles.cardTitle}>{fund.name}</h3>
                    <p style={styles.cardSubtitle}>{fund.fund_house}</p>
                    <div style={styles.sipDetail}>
                      <div style={styles.sipRow}>
                        <span style={styles.sipLabel}>Frequency</span>
                        <span style={styles.sipValue}>
                          {sip.frequency.charAt(0).toUpperCase() + sip.frequency.slice(1)}
                        </span>
                      </div>
                      <div style={styles.sipRow}>
                        <span style={styles.sipLabel}>Min. SIP Amount</span>
                        <span style={styles.sipValue}>₹{sip.minimum_amount}</span>
                      </div>
                      <div style={styles.sipRow}>
                        <span style={styles.sipLabel}>Fund NAV</span>
                        <span style={styles.sipValue}>₹{fund.nav}</span>
                      </div>
                      <div style={{ ...styles.sipRow, borderBottom: 'none' }}>
                        <span style={styles.sipLabel}>1Y Return</span>
                        <span style={{ ...styles.sipValue, color: '#38a169' }}>
                          {fund.returns_1yr}%
                        </span>
                      </div>
                    </div>
                    <div style={styles.badges}>
                      <span style={{ ...styles.badge, backgroundColor: '#ebf8ff', color: '#2b6cb0' }}>
                        {fund.category}
                      </span>
                      <span style={{ ...styles.badge, backgroundColor: '#f0fff4', color: '#38a169' }}>
                        SIP Active
                      </span>
                    </div>

                    {investTarget === targetKey ? (
                      <div style={styles.investBox}>
                        <input
                          type="number"
                          min={sip.minimum_amount}
                          value={investAmount}
                          onChange={(e) => setInvestAmount(e.target.value)}
                          placeholder={`Amount (min ₹${sip.minimum_amount})`}
                          style={styles.investInput}
                        />
                        <div style={styles.investActions}>
                          <button
                            onClick={() =>
                              handleInvestSubmit(
                                {
                                  product_type: 'sip',
                                  mutual_fund: fund.id,
                                  notes: `${sip.frequency} SIP`,
                                },
                                sip.minimum_amount
                              )
                            }
                            disabled={submitting}
                            style={styles.confirmBtn}
                          >
                            {submitting ? 'Saving...' : 'Confirm'}
                          </button>
                          <button onClick={() => setInvestTarget(null)} style={styles.cancelBtn}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => openInvest(targetKey, sip.minimum_amount)}
                        style={styles.investBtn}
                      >
                        Start SIP
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {sipItems.length === 0 && (
              <p style={styles.empty}>No SIPs available yet. Add SIPs from the admin panel.</p>
            )}
          </div>
        )}

        {/* Recommended Tab */}
        {activeTab === 'recommended' && (
          <div>
            {recommendedError ? (
              <div style={styles.promptCard}>
                <p style={{ color: '#4a5568', marginBottom: '16px' }}>{recommendedError}</p>
                <Link to="/quiz" style={styles.quizLink}>Take Risk Quiz →</Link>
              </div>
            ) : recommended.length > 0 ? (
              <div style={styles.grid}>
                {recommended.map((fund) => renderFundCard(fund, 'rec'))}
              </div>
            ) : (
              <p style={styles.empty}>No matching funds found for your risk profile yet.</p>
            )}
          </div>
        )}

        {/* Insurance Tab */}
        {activeTab === 'insurance' && (
          <div>
            <div style={styles.grid}>
              {insurance.map((ins) => {
                const targetKey = `ins-${ins.id}`;
                return (
                  <div key={ins.id} style={styles.card}>
                    <div style={styles.badges}>
                      <span style={{ ...styles.badge, backgroundColor: '#e9d8fd', color: '#6b46c1' }}>
                        {ins.type === 'term'
                          ? 'Term Life'
                          : ins.type === 'health'
                          ? 'Health'
                          : ins.type === 'ulip'
                          ? 'ULIP'
                          : 'Endowment'}
                      </span>
                    </div>
                    <h3 style={styles.cardTitle}>{ins.name}</h3>
                    <p style={styles.cardSubtitle}>{ins.provider}</p>
                    <div style={styles.sipDetail}>
                      <div style={styles.sipRow}>
                        <span style={styles.sipLabel}>Min. Premium</span>
                        <span style={styles.sipValue}>₹{ins.minimum_premium}/year</span>
                      </div>
                      <div style={{ ...styles.sipRow, borderBottom: 'none' }}>
                        <span style={styles.sipLabel}>Coverage</span>
                        <span style={{ ...styles.sipValue, color: '#38a169' }}>
                          ₹{Number(ins.coverage_amount).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                    {ins.description && <p style={styles.description}>{ins.description}</p>}

                    {investTarget === targetKey ? (
                      <div style={styles.investBox}>
                        <input
                          type="number"
                          min={ins.minimum_premium}
                          value={investAmount}
                          onChange={(e) => setInvestAmount(e.target.value)}
                          placeholder={`Premium (min ₹${ins.minimum_premium})`}
                          style={styles.investInput}
                        />
                        <div style={styles.investActions}>
                          <button
                            onClick={() =>
                              handleInvestSubmit(
                                { product_type: 'insurance', insurance: ins.id },
                                ins.minimum_premium
                              )
                            }
                            disabled={submitting}
                            style={styles.confirmBtn}
                          >
                            {submitting ? 'Saving...' : 'Confirm'}
                          </button>
                          <button onClick={() => setInvestTarget(null)} style={styles.cancelBtn}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => openInvest(targetKey, ins.minimum_premium)}
                        style={styles.investBtn}
                      >
                        Add Policy
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {insurance.length === 0 && (
              <p style={styles.empty}>No insurance products found. Add from admin panel.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f0f4f8' },
  main: { maxWidth: '1100px', margin: '0 auto', padding: '32px 16px' },
  heading: { fontSize: '24px', color: '#1a365d', marginBottom: '20px' },
  feedback: {
    padding: '12px 16px',
    borderRadius: '8px',
    border: '1px solid',
    marginBottom: '20px',
    fontSize: '14px',
  },
  tabs: {
    display: 'flex',
    gap: '4px',
    marginBottom: '24px',
    backgroundColor: 'white',
    padding: '8px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    flexWrap: 'wrap',
  },
  tab: {
    flex: 1,
    minWidth: '140px',
    padding: '10px 8px',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
  },
  tabCount: {
    backgroundColor: 'rgba(160,174,192,0.25)',
    borderRadius: '10px',
    padding: '2px 6px',
    fontSize: '12px',
    marginLeft: '4px',
  },
  filters: { display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' },
  filterBtn: {
    padding: '8px 20px',
    borderRadius: '20px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: '500',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
  },
  card: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    display: 'flex',
    flexDirection: 'column',
  },
  cardTitle: { fontSize: '16px', fontWeight: 'bold', color: '#1a365d', margin: '0 0 4px 0' },
  cardSubtitle: { color: '#718096', fontSize: '14px', margin: '0 0 12px 0' },
  badges: { display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' },
  badge: { padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: '500' },
  statsRow: {
    display: 'flex',
    justifyContent: 'space-between',
    backgroundColor: '#f7fafc',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '12px',
  },
  statLabel: { color: '#718096', fontSize: '11px', margin: '0 0 4px 0' },
  statGreen: { color: '#38a169', fontWeight: 'bold', fontSize: '15px', margin: 0 },
  statBlue: { color: '#2b6cb0', fontWeight: 'bold', fontSize: '15px', margin: 0 },
  minText: { color: '#4a5568', fontSize: '13px', margin: '0 0 12px 0' },
  sipDetail: {
    backgroundColor: '#f7fafc',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '12px',
  },
  sipRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '6px 0',
    borderBottom: '1px solid #e2e8f0',
  },
  sipLabel: { color: '#718096', fontSize: '13px' },
  sipValue: { color: '#1a365d', fontWeight: '600', fontSize: '13px' },
  description: { color: '#4a5568', fontSize: '13px', margin: '0 0 12px 0', lineHeight: '1.5' },
  investBtn: {
    marginTop: 'auto',
    width: '100%',
    padding: '10px',
    backgroundColor: '#2b6cb0',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
  },
  investBox: { marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' },
  investInput: {
    width: '100%',
    padding: '9px 12px',
    border: '1px solid #cbd5e0',
    borderRadius: '8px',
    fontSize: '14px',
    boxSizing: 'border-box',
  },
  investActions: { display: 'flex', gap: '8px' },
  confirmBtn: {
    flex: 1,
    padding: '9px',
    backgroundColor: '#38a169',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  cancelBtn: {
    flex: 1,
    padding: '9px',
    backgroundColor: '#e2e8f0',
    color: '#4a5568',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  promptCard: {
    backgroundColor: 'white',
    padding: '40px',
    borderRadius: '12px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  quizLink: {
    display: 'inline-block',
    padding: '10px 22px',
    backgroundColor: '#2b6cb0',
    color: 'white',
    borderRadius: '8px',
    textDecoration: 'none',
  },
  empty: { textAlign: 'center', color: '#718096', marginTop: '60px', fontSize: '16px' },
};
