import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import api from '../../services/api';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'username' ? 'username' : 'password';

  // Selected College State
  const [college, setCollege] = useState(null);

  // Recovery Mode: 'password' or 'username'
  const [mode, setMode] = useState(initialMode);

  // Form Fields for Forgot Login ID
  const [usernameEmail, setUsernameEmail] = useState('');
  const [usernameIdentifier, setUsernameIdentifier] = useState('');

  // Form Fields for Forgot Password
  const [passwordUsername, setPasswordUsername] = useState('');
  const [passwordEmail, setPasswordEmail] = useState('');
  const [passwordIdentifier, setPasswordIdentifier] = useState('');

  // UI & Response States
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '', requestId: '' });
  const [successData, setSuccessData] = useState(null);

  useEffect(() => {
    fetchCollegeContext();
  }, []);

  const fetchCollegeContext = async () => {
    try {
      const savedCollege = sessionStorage.getItem('selectedCollege');
      if (savedCollege) {
        setCollege(JSON.parse(savedCollege));
      } else {
        const savedId = sessionStorage.getItem('selectedCollegeId');
        if (savedId) {
          const res = await api.get(`/colleges/${savedId}`);
          setCollege(res.data?.data || res.data?.college || res.data);
        }
      }
    } catch (err) {
      console.error('Error loading college context:', err);
    }
  };

  const handleUsernameRecoverySubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '', requestId: '' });
    setSuccessData(null);

    if (!usernameEmail.trim() || !usernameIdentifier.trim()) {
      setMessage({ type: 'danger', text: 'Please enter both Registered Email and Student ID / Employee ID.' });
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/recovery/forgot-username', {
        email: usernameEmail.trim(),
        identifier: usernameIdentifier.trim()
      });

      setSuccessData({
        title: '✓ Profile Verified & Recovery Request Logged',
        message: res.data.message || 'Your identity has been verified. Account login details have been logged for security approval.',
        requestId: res.data.requestId || `REC-${Date.now().toString().slice(-6)}`
      });
      setLoading(false);
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Unable to verify profile identity. Please check your credentials.';
      setMessage({ type: 'danger', text: errMsg });
      setLoading(false);
    }
  };

  const handlePasswordRecoverySubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '', requestId: '' });
    setSuccessData(null);

    if (!passwordUsername.trim() || !passwordEmail.trim()) {
      setMessage({ type: 'danger', text: 'Please enter your Username / Login ID and Registered Email.' });
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/recovery/forgot-password', {
        username: passwordUsername.trim(),
        email: passwordEmail.trim(),
        identifier: passwordIdentifier.trim()
      });

      setSuccessData({
        title: '✓ Account Verified & Reset Request Submitted',
        message: res.data.message || 'Your password reset request has been logged successfully and forwarded to the College Admin.',
        requestId: res.data.requestId || `RST-${Date.now().toString().slice(-6)}`
      });
      setLoading(false);
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Unable to verify account details. Please check your username and registered email.';
      setMessage({ type: 'danger', text: errMsg });
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    const collegeId = college?._id || college?.id || sessionStorage.getItem('selectedCollegeId');
    if (collegeId) {
      navigate(`/college/${collegeId}`);
    } else {
      navigate('/login');
    }
  };

  const activeCollege = college || {
    name: "Gokhale Education Society's N.B. Mehta (Valwada) Science College",
    shortName: "N.B. Mehta Science College",
    city: "Bordi",
    district: "Palghar",
    university: "University of Mumbai",
    logo: "/banner.png"
  };

  return (
    <div className="landing-page-wrapper" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #31104b 100%)' }}>
      {/* Selected College Portal Header Bar */}
      <header className="portal-header" style={{ background: 'rgba(15, 23, 42, 0.95)', borderBottom: '1px solid rgba(255,255,255,0.1)', padding: '12px 24px' }}>
        <div className="portal-header-container" style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="portal-branding">
            <img src={activeCollege.logo || "/banner.png"} alt={activeCollege.name} className="portal-logo-banner" style={{ maxHeight: '55px' }} />
          </div>
          <button type="button" onClick={handleBackToLogin} className="change-college-btn" style={{ background: 'rgba(255,255,255,0.1)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.2)', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.86rem', fontWeight: 700 }}>
            ← Back to College Login
          </button>
        </div>
      </header>

      {/* Main Recovery Card Section */}
      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <div style={{ maxWidth: '520px', width: '100%', background: 'rgba(30, 27, 75, 0.75)', backdropFilter: 'blur(16px)', borderRadius: '24px', border: '1px solid rgba(255, 255, 255, 0.15)', padding: '36px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>

          {/* Top Institution Badge */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <span style={{ background: 'rgba(126, 34, 206, 0.3)', color: '#facc15', padding: '4px 12px', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.5px', textTransform: 'uppercase', border: '1px solid rgba(250, 204, 21, 0.3)' }}>
              🏫 {activeCollege.shortName || 'College Portal'} • Account Recovery
            </span>
            <h1 style={{ color: '#ffffff', fontSize: '1.65rem', fontWeight: 900, margin: '10px 0 4px', letterSpacing: '-0.5px' }}>
              Account Recovery Center
            </h1>
            <p style={{ color: '#cbd5e1', fontSize: '0.88rem', margin: 0 }}>
              Verify your registered profile to recover login credentials securely.
            </p>
          </div>

          {/* Mode Switcher Tabs (Forgot Login ID vs Forgot Password) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', background: 'rgba(15, 23, 42, 0.6)', padding: '6px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.1)', marginBottom: '28px' }}>
            <button
              type="button"
              onClick={() => { setMode('username'); setMessage({ type: '', text: '', requestId: '' }); setSuccessData(null); }}
              style={{
                background: mode === 'username' ? 'linear-gradient(135deg, #7e22ce 0%, #6b21a8 100%)' : 'transparent',
                color: '#ffffff',
                border: 'none',
                padding: '10px 14px',
                borderRadius: '10px',
                fontWeight: 800,
                fontSize: '0.86rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: mode === 'username' ? '0 4px 12px rgba(126, 34, 206, 0.4)' : 'none'
              }}
            >
              🔑 Forgot Login ID
            </button>
            <button
              type="button"
              onClick={() => { setMode('password'); setMessage({ type: '', text: '', requestId: '' }); setSuccessData(null); }}
              style={{
                background: mode === 'password' ? 'linear-gradient(135deg, #7e22ce 0%, #6b21a8 100%)' : 'transparent',
                color: '#ffffff',
                border: 'none',
                padding: '10px 14px',
                borderRadius: '10px',
                fontWeight: 800,
                fontSize: '0.86rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: mode === 'password' ? '0 4px 12px rgba(126, 34, 206, 0.4)' : 'none'
              }}
            >
              🔐 Forgot Password
            </button>
          </div>

          {/* Inline Error Alert Component */}
          {message.text && (
            <div style={{ background: message.type === 'success' ? 'rgba(22, 163, 74, 0.2)' : 'rgba(220, 38, 38, 0.2)', border: `1px solid ${message.type === 'success' ? '#4ade80' : '#f87171'}`, borderRadius: '12px', padding: '12px 16px', marginBottom: '20px', color: message.type === 'success' ? '#4ade80' : '#fca5a5', fontSize: '0.86rem', lineHeight: '1.5' }}>
              {message.type === 'success' ? '✅' : '⚠️'} {message.text}
            </div>
          )}

          {/* Success State Card Component */}
          {successData ? (
            <div style={{ background: 'rgba(22, 163, 74, 0.15)', border: '1.5px solid #22c55e', borderRadius: '16px', padding: '24px', textAlign: 'center', color: '#ffffff' }}>
              <div style={{ fontSize: '2.8rem', marginBottom: '10px' }}>✅</div>
              <h3 style={{ color: '#4ade80', margin: '0 0 8px', fontSize: '1.2rem', fontWeight: 900 }}>
                {successData.title}
              </h3>
              <p style={{ color: '#cbd5e1', fontSize: '0.88rem', lineHeight: '1.6', margin: '0 0 16px' }}>
                {successData.message}
              </p>
              <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '10px 16px', borderRadius: '10px', display: 'inline-block', marginBottom: '20px', border: '1px solid rgba(255,255,255,0.1)' }}>
                <small style={{ color: '#94a3b8', display: 'block', fontSize: '0.74rem' }}>Recovery Request Reference Number:</small>
                <code style={{ color: '#facc15', fontSize: '1.1rem', fontWeight: 900 }}>{successData.requestId}</code>
              </div>
              <br />
              <button
                type="button"
                onClick={handleBackToLogin}
                style={{ background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)', color: '#ffffff', border: 'none', padding: '12px 28px', borderRadius: '10px', fontWeight: 800, fontSize: '0.9rem', cursor: 'pointer' }}
              >
                🔒 Return to College Login
              </button>
            </div>
          ) : (
            /* Mode Forms */
            <div>
              {mode === 'username' ? (
                /* MODE 1: FORGOT LOGIN ID FORM */
                <form onSubmit={handleUsernameRecoverySubmit}>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', color: '#cbd5e1', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                      Registered Email Address *
                    </label>
                    <div className="input-icon-wrapper" style={{ position: 'relative' }}>
                      <span className="input-icon" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '1rem' }}>✉️</span>
                      <input
                        type="email"
                        placeholder="e.g. student@college.edu"
                        value={usernameEmail}
                        onChange={(e) => setUsernameEmail(e.target.value)}
                        required
                        className="portal-input"
                        style={{ width: '100%', padding: '12px 14px 12px 42px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', color: '#ffffff', fontSize: '0.9rem', outline: 'none' }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'block', color: '#cbd5e1', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                      Student ID or Employee ID *
                    </label>
                    <div className="input-icon-wrapper" style={{ position: 'relative' }}>
                      <span className="input-icon" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '1rem' }}>🪪</span>
                      <input
                        type="text"
                        placeholder="e.g. STU-101 or TCH-102"
                        value={usernameIdentifier}
                        onChange={(e) => setUsernameIdentifier(e.target.value)}
                        required
                        className="portal-input"
                        style={{ width: '100%', padding: '12px 14px 12px 42px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', color: '#ffffff', fontSize: '0.9rem', outline: 'none' }}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    style={{ width: '100%', padding: '14px', background: 'linear-gradient(135deg, #7e22ce 0%, #6b21a8 100%)', color: '#ffffff', border: 'none', borderRadius: '12px', fontWeight: 800, fontSize: '0.95rem', cursor: 'pointer', boxShadow: '0 4px 14px rgba(126, 34, 206, 0.4)' }}
                  >
                    {loading ? 'Verifying Profile Identity...' : '🔍 Verify Identity & Recover Login ID'}
                  </button>
                </form>
              ) : (
                /* MODE 2: FORGOT PASSWORD FORM */
                <form onSubmit={handlePasswordRecoverySubmit}>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', color: '#cbd5e1', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                      Username / Login ID *
                    </label>
                    <div className="input-icon-wrapper" style={{ position: 'relative' }}>
                      <span className="input-icon" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '1rem' }}>👤</span>
                      <input
                        type="text"
                        placeholder="e.g. student or IT-101"
                        value={passwordUsername}
                        onChange={(e) => setPasswordUsername(e.target.value)}
                        required
                        className="portal-input"
                        style={{ width: '100%', padding: '12px 14px 12px 42px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', color: '#ffffff', fontSize: '0.9rem', outline: 'none' }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', color: '#cbd5e1', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                      Registered Email Address *
                    </label>
                    <div className="input-icon-wrapper" style={{ position: 'relative' }}>
                      <span className="input-icon" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '1rem' }}>✉️</span>
                      <input
                        type="email"
                        placeholder="e.g. student@college.edu"
                        value={passwordEmail}
                        onChange={(e) => setPasswordEmail(e.target.value)}
                        required
                        className="portal-input"
                        style={{ width: '100%', padding: '12px 14px 12px 42px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', color: '#ffffff', fontSize: '0.9rem', outline: 'none' }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'block', color: '#cbd5e1', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                      Student ID or Employee ID (Optional Verification)
                    </label>
                    <div className="input-icon-wrapper" style={{ position: 'relative' }}>
                      <span className="input-icon" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '1rem' }}>🪪</span>
                      <input
                        type="text"
                        placeholder="e.g. STU-101"
                        value={passwordIdentifier}
                        onChange={(e) => setPasswordIdentifier(e.target.value)}
                        className="portal-input"
                        style={{ width: '100%', padding: '12px 14px 12px 42px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', color: '#ffffff', fontSize: '0.9rem', outline: 'none' }}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    style={{ width: '100%', padding: '14px', background: 'linear-gradient(135deg, #7e22ce 0%, #6b21a8 100%)', color: '#ffffff', border: 'none', borderRadius: '12px', fontWeight: 800, fontSize: '0.95rem', cursor: 'pointer', boxShadow: '0 4px 14px rgba(126, 34, 206, 0.4)' }}
                  >
                    {loading ? 'Verifying Account...' : '🚀 Submit Password Reset Request'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Footer Navigation Link */}
          <div style={{ textAlign: 'center', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <button
              type="button"
              onClick={handleBackToLogin}
              style={{ background: 'none', border: 'none', color: '#facc15', fontSize: '0.88rem', fontWeight: 800, cursor: 'pointer', textDecoration: 'none' }}
            >
              ⬅️ Return to {activeCollege.shortName || 'College Login'}
            </button>
          </div>
        </div>
      </main>

      {/* Official Footer */}
      <footer className="portal-footer" style={{ background: 'rgba(15, 23, 42, 0.95)', borderTop: '1px solid rgba(255,255,255,0.1)', padding: '16px 24px', textAlign: 'center', color: '#94a3b8', fontSize: '0.8rem' }}>
        <p style={{ margin: 0 }}>
          🏛️ {activeCollege.name} • Secure Credential Recovery Portal
        </p>
      </footer>
    </div>
  );
};

export default ForgotPassword;
