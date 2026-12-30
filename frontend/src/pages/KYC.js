import React, { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function KYC() {
  const { refreshProfile } = useAuth();
  const [kycStatus, setKycStatus] = useState(null);
  const [panNumber, setPanNumber] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [panImage, setPanImage] = useState(null);
  const [aadhaarImage, setAadhaarImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadStatus = useCallback(async () => {
    try {
      const res = await api.get('users/kyc/');
      setKycStatus(res.data);
    } catch {
      setKycStatus({ status: 'not_submitted' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const cleanPan = panNumber.trim().toUpperCase();
    const cleanAadhaar = aadhaarNumber.trim();

    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(cleanPan)) {
      setError('Enter a valid 10-character PAN (e.g. ABCDE1234F).');
      return;
    }
    if (!/^\d{12}$/.test(cleanAadhaar)) {
      setError('Enter a valid 12-digit Aadhaar number.');
      return;
    }
    if (!panImage || !aadhaarImage) {
      setError('Please upload both PAN and Aadhaar images.');
      return;
    }

    const formData = new FormData();
    formData.append('pan_number', cleanPan);
    formData.append('aadhaar_number', cleanAadhaar);
    formData.append('pan_image', panImage);
    formData.append('aadhaar_image', aadhaarImage);

    setSubmitting(true);
    try {
      await api.post('users/kyc/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMessage('KYC submitted successfully! It is now pending review.');
      await refreshProfile();
      await loadStatus();
    } catch (err) {
      const data = err.response?.data;
      const msg =
        (data && typeof data === 'object' ? Object.values(data).flat().join(' ') : null) ||
        'Could not submit KYC. Please check your details.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const statusInfo = {
    verified: { bg: '#f0fff4', color: '#276749', border: '#9ae6b4', label: '✅ KYC Verified' },
    pending: { bg: '#fffff0', color: '#975a16', border: '#fbd38d', label: '⏳ Pending Review' },
    rejected: { bg: '#fff5f5', color: '#c53030', border: '#feb2b2', label: '❌ Rejected — Please Re-submit' },
  };

  const currentStatus = kycStatus?.status;
  const showForm = !loading && (currentStatus === 'not_submitted' || currentStatus === 'rejected');

  return (
    <div style={styles.container}>
      <Navbar />
      <div style={styles.main}>
        <div style={styles.card}>
          <h2 style={styles.heading}>KYC Verification</h2>
          <p style={styles.subtext}>
            Submit your PAN and Aadhaar details for account verification. Currently documents are
            reviewed manually by the administrator.
          </p>

          {loading && <p style={{ color: '#718096' }}>Checking KYC status...</p>}

          {!loading && currentStatus && statusInfo[currentStatus] && (
            <div
              style={{
                ...styles.statusBox,
                backgroundColor: statusInfo[currentStatus].bg,
                color: statusInfo[currentStatus].color,
                borderColor: statusInfo[currentStatus].border,
              }}
            >
              <strong>{statusInfo[currentStatus].label}</strong>
              {kycStatus.pan_number && (
                <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>
                  PAN: <strong>{kycStatus.pan_number}</strong> · Submitted:{' '}
                  {kycStatus.submitted_at
                    ? new Date(kycStatus.submitted_at).toLocaleDateString()
                    : '-'}
                </p>
              )}
            </div>
          )}

          {message && <div style={styles.success}>{message}</div>}
          {error && <div style={styles.error}>{error}</div>}

          {showForm && (
            <form onSubmit={handleSubmit}>
              <label style={styles.label}>PAN Number</label>
              <input
                style={styles.input}
                placeholder="ABCDE1234F"
                maxLength={10}
                value={panNumber}
                onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                required
              />

              <label style={styles.label}>PAN Card Image (max 5 MB)</label>
              <input
                style={styles.fileInput}
                type="file"
                accept="image/*"
                onChange={(e) => setPanImage(e.target.files[0] || null)}
                required
              />

              <label style={styles.label}>Aadhaar Number</label>
              <input
                style={styles.input}
                placeholder="12-digit Aadhaar number"
                maxLength={12}
                value={aadhaarNumber}
                onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, ''))}
                required
              />

              <label style={styles.label}>Aadhaar Card Image (max 5 MB)</label>
              <input
                style={styles.fileInput}
                type="file"
                accept="image/*"
                onChange={(e) => setAadhaarImage(e.target.files[0] || null)}
                required
              />

              <button type="submit" disabled={submitting} style={styles.submitBtn}>
                {submitting ? 'Uploading...' : 'Submit KYC Documents'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f0f4f8' },
  main: { maxWidth: '560px', margin: '0 auto', padding: '32px 16px' },
  card: {
    backgroundColor: 'white',
    padding: '32px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  heading: { color: '#1a365d', margin: '0 0 8px 0' },
  subtext: { color: '#4a5568', fontSize: '14px', lineHeight: '1.5', marginBottom: '20px' },
  statusBox: {
    padding: '16px',
    borderRadius: '8px',
    border: '1px solid',
    marginBottom: '20px',
  },
  label: {
    display: 'block',
    color: '#2d3748',
    fontSize: '14px',
    fontWeight: '600',
    marginBottom: '6px',
  },
  input: {
    width: '100%',
    padding: '11px',
    marginBottom: '16px',
    borderRadius: '8px',
    border: '1px solid #cbd5e0',
    fontSize: '15px',
    boxSizing: 'border-box',
  },
  fileInput: {
    width: '100%',
    marginBottom: '16px',
    fontSize: '14px',
  },
  submitBtn: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#2b6cb0',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '8px',
  },
  error: {
    backgroundColor: '#fed7d7',
    color: '#c53030',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '16px',
    fontSize: '14px',
  },
  success: {
    backgroundColor: '#f0fff4',
    color: '#276749',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '16px',
    fontSize: '14px',
  },
};
