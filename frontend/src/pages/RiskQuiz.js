import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

const questions = [
  {
    id: 1,
    question: 'What is your primary investment goal?',
    options: [
      { text: 'Protect my money from loss', score: 1 },
      { text: 'Steady growth over time', score: 2 },
      { text: 'Maximum returns, I can handle risk', score: 3 },
    ],
  },
  {
    id: 2,
    question: 'How long do you plan to stay invested?',
    options: [
      { text: 'Less than 1 year', score: 1 },
      { text: '1 to 5 years', score: 2 },
      { text: 'More than 5 years', score: 3 },
    ],
  },
  {
    id: 3,
    question: 'If your investment dropped 20% in a month, you would:',
    options: [
      { text: 'Sell everything immediately', score: 1 },
      { text: 'Wait and watch', score: 2 },
      { text: 'Invest more — great opportunity!', score: 3 },
    ],
  },
  {
    id: 4,
    question: 'What is your monthly income range?',
    options: [
      { text: 'Below ₹30,000', score: 1 },
      { text: '₹30,000 – ₹1,00,000', score: 2 },
      { text: 'Above ₹1,00,000', score: 3 },
    ],
  },
  {
    id: 5,
    question: 'How much investment experience do you have?',
    options: [
      { text: 'None — this is new to me', score: 1 },
      { text: 'Some — I have invested before', score: 2 },
      { text: 'Experienced investor', score: 3 },
    ],
  },
];

export default function RiskQuiz() {
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSelect = (questionId, score) => {
    setAnswers({ ...answers, [questionId]: score });
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < 5) {
      setError('Please answer all 5 questions');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const answerArray = questions.map((q) => answers[q.id]);
      const res = await api.post('users/risk-quiz/', { answers: answerArray });
      await refreshProfile();
      setResult(res.data);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const profileColors = {
    conservative: { bg: '#f0fff4', border: '#38a169', color: '#38a169', emoji: '🛡️' },
    moderate: { bg: '#fffff0', border: '#d69e2e', color: '#d69e2e', emoji: '⚖️' },
    aggressive: { bg: '#fff5f5', border: '#e53e3e', color: '#e53e3e', emoji: '🚀' },
  };

  if (result) {
    const profileStyle = profileColors[result.risk_profile];
    return (
      <div style={styles.container}>
        <Navbar />
        <div style={styles.main}>
          <div
            style={{
              ...styles.resultCard,
              backgroundColor: profileStyle.bg,
              border: `2px solid ${profileStyle.border}`,
            }}
          >
            <div style={styles.resultEmoji}>{profileStyle.emoji}</div>
            <h2 style={{ ...styles.resultTitle, color: profileStyle.color }}>
              You are a {result.risk_profile.charAt(0).toUpperCase() + result.risk_profile.slice(1)} Investor!
            </h2>
            <p style={styles.resultMessage}>{result.message}</p>
            <div style={styles.resultInfo}>
              {result.risk_profile === 'conservative' && (
                <p>
                  We recommend <strong>Debt Funds & Fixed Income</strong> products that preserve
                  capital with steady returns.
                </p>
              )}
              {result.risk_profile === 'moderate' && (
                <p>
                  We recommend <strong>Hybrid & Balanced Funds</strong> that offer a mix of growth
                  and stability.
                </p>
              )}
              {result.risk_profile === 'aggressive' && (
                <p>
                  We recommend <strong>Equity & Growth Funds</strong> that aim for maximum
                  long-term returns.
                </p>
              )}
            </div>
            <div style={styles.resultButtons}>
              <button onClick={() => navigate('/investments')} style={styles.primaryBtn}>
                View Recommended Funds →
              </button>
              <button onClick={() => navigate('/dashboard')} style={styles.secondaryBtn}>
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <Navbar />
      <div style={styles.main}>
        <div style={styles.quizHeader}>
          <h2 style={styles.quizTitle}>Risk Assessment Quiz</h2>
          <p style={styles.quizSubtitle}>
            Answer 5 quick questions so we can recommend the best investments for you.
          </p>
          <div style={styles.progressBar}>
            <div
              style={{
                ...styles.progressFill,
                width: `${(Object.keys(answers).length / 5) * 100}%`,
              }}
            />
          </div>
          <p style={styles.progressText}>{Object.keys(answers).length} of 5 answered</p>
        </div>

        {questions.map((q) => (
          <div key={q.id} style={styles.questionCard}>
            <h3 style={styles.questionText}>
              <span style={styles.questionNumber}>{q.id}</span> {q.question}
            </h3>
            <div style={styles.optionsGrid}>
              {q.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelect(q.id, opt.score)}
                  style={{
                    ...styles.optionBtn,
                    backgroundColor: answers[q.id] === opt.score ? '#2b6cb0' : 'white',
                    color: answers[q.id] === opt.score ? 'white' : '#2d3748',
                    borderColor: answers[q.id] === opt.score ? '#2b6cb0' : '#e2e8f0',
                  }}
                >
                  {opt.text}
                </button>
              ))}
            </div>
          </div>
        ))}

        {error && <div style={styles.error}>{error}</div>}

        <button
          onClick={handleSubmit}
          disabled={loading || Object.keys(answers).length < 5}
          style={{
            ...styles.submitBtn,
            opacity: Object.keys(answers).length < 5 ? 0.5 : 1,
            cursor: Object.keys(answers).length < 5 ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? 'Analyzing...' : 'Get My Investment Profile →'}
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f0f4f8' },
  main: { maxWidth: '700px', margin: '0 auto', padding: '32px 16px' },
  quizHeader: { textAlign: 'center', marginBottom: '32px' },
  quizTitle: { fontSize: '28px', color: '#1a365d', marginBottom: '8px' },
  quizSubtitle: { color: '#4a5568', marginBottom: '20px' },
  progressBar: { backgroundColor: '#e2e8f0', borderRadius: '10px', height: '8px', marginBottom: '8px' },
  progressFill: { backgroundColor: '#2b6cb0', height: '8px', borderRadius: '10px', transition: 'width 0.3s' },
  progressText: { color: '#718096', fontSize: '14px' },
  questionCard: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    marginBottom: '20px',
  },
  questionNumber: {
    backgroundColor: '#2b6cb0',
    color: 'white',
    borderRadius: '50%',
    padding: '2px 10px',
    marginRight: '8px',
    fontSize: '14px',
  },
  questionText: { color: '#1a365d', marginBottom: '16px', fontSize: '16px' },
  optionsGrid: { display: 'flex', flexDirection: 'column', gap: '10px' },
  optionBtn: {
    padding: '12px 16px',
    borderRadius: '8px',
    border: '2px solid',
    textAlign: 'left',
    fontSize: '15px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  submitBtn: {
    width: '100%',
    padding: '16px',
    backgroundColor: '#2b6cb0',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '18px',
    fontWeight: 'bold',
    marginTop: '8px',
  },
  error: {
    backgroundColor: '#fed7d7',
    color: '#c53030',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '16px',
    textAlign: 'center',
  },
  resultCard: { padding: '40px', borderRadius: '16px', textAlign: 'center' },
  resultEmoji: { fontSize: '64px', marginBottom: '16px' },
  resultTitle: { fontSize: '28px', fontWeight: 'bold', marginBottom: '8px' },
  resultMessage: { color: '#4a5568', fontSize: '16px', marginBottom: '24px' },
  resultInfo: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '10px',
    marginBottom: '24px',
    color: '#2d3748',
    lineHeight: '1.6',
  },
  resultButtons: { display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' },
  primaryBtn: {
    padding: '12px 24px',
    backgroundColor: '#2b6cb0',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    cursor: 'pointer',
  },
  secondaryBtn: {
    padding: '12px 24px',
    backgroundColor: 'white',
    color: '#2b6cb0',
    border: '2px solid #2b6cb0',
    borderRadius: '8px',
    fontSize: '16px',
    cursor: 'pointer',
  },
};
