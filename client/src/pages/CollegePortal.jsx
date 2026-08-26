import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import '../college-portal.css';

const CollegePortal = () => {
  const { collegeId } = useParams();
  const navigate = useNavigate();
  const { login, loading } = useContext(AuthContext);

  const [college, setCollege] = useState(null);
  const [loadingCollege, setLoadingCollege] = useState(true);

  // Login Form State
  const [role, setRole] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showDemoCredentials, setShowDemoCredentials] = useState(false);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    fetchCollegeDetails();
  }, [collegeId]);

  const fetchCollegeDetails = async () => {
    try {
      setLoadingCollege(true);

      // Check sessionStorage first
      const saved = sessionStorage.getItem('selectedCollege');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed && (String(parsed._id) === String(collegeId) || String(parsed.id) === String(collegeId) || !collegeId)) {
            setCollege(parsed);
            setLoadingCollege(false);
            return;
          }
        } catch (e) {}
      }

      // Fetch from Backend API by ID if collegeId parameter exists
      if (collegeId && collegeId !== 'undefined' && collegeId !== 'null') {
        try {
          const res = await api.get(`/colleges/${collegeId}`);
          const found = res.data?.data || res.data?.college || res.data;
          if (found && (found._id || found.id)) {
            setCollege(found);
            try {
              sessionStorage.setItem('selectedCollegeId', found._id || found.id);
              sessionStorage.setItem('selectedCollegeName', found.name);
              sessionStorage.setItem('selectedCollege', JSON.stringify(found));
            } catch (e) {}
            setLoadingCollege(false);
            return;
          }
        } catch (err) {
          console.warn('Could not fetch college by ID, trying search fallback:', err);
        }
      }

      // Fallback: Search for N.B. Mehta Science College from API master list
      const searchRes = await api.get('/colleges?search=Mehta');
      const list = searchRes.data?.data || searchRes.data?.colleges || searchRes.data || [];
      if (Array.isArray(list) && list.length > 0) {
        const primary = list[0];
        setCollege(primary);
        try {
          sessionStorage.setItem('selectedCollegeId', primary._id || primary.id);
          sessionStorage.setItem('selectedCollegeName', primary.name);
          sessionStorage.setItem('selectedCollege', JSON.stringify(primary));
        } catch (e) {}
      }

      setLoadingCollege(false);
    } catch (err) {
      console.error('Error fetching college details:', err);
      setLoadingCollege(false);
    }
  };

  const handleChangeCollege = () => {
    try {
      sessionStorage.removeItem('selectedCollege');
      sessionStorage.removeItem('selectedCollegeId');
      sessionStorage.removeItem('selectedCollegeName');
    } catch (e) {}
    navigate('/');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    // Resolve target collegeId reliably from state, params, or sessionStorage
    const targetId = college?._id || college?.id || collegeId || sessionStorage.getItem('selectedCollegeId');

    if (!targetId || targetId === 'undefined') {
      setLocalError('No college selected. Please return to landing page.');
      return;
    }

    if (!role || !username || !password) {
      setLocalError('Role, Username and Password are required.');
      return;
    }

    try {
      const user = await login(role, username, password, targetId);
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'teacher') navigate('/teacher/dashboard');
      else if (user.role === 'librarian') navigate('/librarian/dashboard');
      else if (user.role === 'office') navigate('/office/dashboard');
      else if (user.role === 'exam_department') navigate('/exam-dept/dashboard');
      else navigate('/student/dashboard');
    } catch (err) {
      setLocalError(err.message || 'These credentials are not associated with the selected college.');
    }
  };

  const autofill = (selectedRole, defaultUser, defaultPass) => {
    setRole(selectedRole);
    setUsername(defaultUser);
    setPassword(defaultPass);
    setLocalError('');
  };

  if (loadingCollege) {
    return (
      <div className="college-portal-page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', color: 'white' }}>
        <h2>🏫 Loading College Portal...</h2>
      </div>
    );
  }

  const activeCollege = college || {
    _id: "6a8d0a5dbda3501e8688cfa7",
    name: "Gokhale Education Society's N.B. Mehta (Valwada) Science College",
    shortName: "N.B. Mehta Science College",
    city: "Bordi",
    district: "Palghar",
    university: "University of Mumbai",
    website: "https://www.nbmvalwada.edu.in",
    collegeCode: "NBM-PALGHAR-001"
  };

  return (
    <div className="college-portal-page">
      {/* Top Header Bar */}
      <header className="portal-header-bar">
        <div className="portal-header-inner">
          <div className="platform-brand-box">
            <span className="platform-logo-symbol">🏛️</span>
            <div className="platform-title-group">
              <span className="platform-main-title">SMART COLLEGE MANAGEMENT PLATFORM</span>
              <span className="platform-sub-title">Multi-Tenant Educational ERP System</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span className="header-badge-pill">Selected College Portal</span>
            <button type="button" className="change-college-cta" onClick={handleChangeCollege}>
              ← Change College
            </button>
          </div>
        </div>
      </header>

      {/* Styled Step Progress Indicator */}
      <div className="step-tracker-bar">
        <div className="step-tracker-container">
          <div className="tracker-step completed" onClick={handleChangeCollege}>
            <span className="tracker-num">01</span>
            <span>College</span>
          </div>
          <span className="tracker-arrow">➔</span>

          <div className="tracker-step active">
            <span className="tracker-num">02</span>
            <span>Portal</span>
          </div>
          <span className="tracker-arrow">➔</span>

          <div className="tracker-step">
            <span className="tracker-num">03</span>
            <span>Login</span>
          </div>
          <span className="tracker-arrow">➔</span>

          <div className="tracker-step">
            <span className="tracker-num">04</span>
            <span>Dashboard</span>
          </div>
        </div>
      </div>

      {/* Main Portal Two-Column Content */}
      <main className="portal-main-wrapper">
        <div className="portal-two-column-grid">
          {/* Left Column: Dynamic Institution Card & Feature Highlights */}
          <div className="portal-left-section">
            <div className="institution-card">
              <span className="institution-tag">🏛️ SELECTED INSTITUTION</span>
              <h1 className="institution-name">{activeCollege.name}</h1>
              
              <div className="institution-meta-list">
                <div className="meta-item">
                  <span>📍</span>
                  <span>{activeCollege.city}, {activeCollege.district} — Maharashtra</span>
                </div>
                <div className="meta-item">
                  <span>🎓</span>
                  <span>{activeCollege.university || 'Affiliated University'}</span>
                </div>
                {activeCollege.website && (
                  <div className="meta-item">
                    <span>🌐</span>
                    <a href={activeCollege.website} target="_blank" rel="noopener noreferrer" className="meta-link">
                      {activeCollege.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                    </a>
                  </div>
                )}
              </div>

              <p className="portal-intro-desc">
                Access your institution's secure digital management platform for students, faculty and administration.
              </p>
            </div>

            {/* 6 Core Feature Highlights */}
            <div className="college-features-grid">
              <div className="feature-highlight-card">
                <div className="feat-icon-box">📊</div>
                <div className="feat-info">
                  <h4>Smart Attendance</h4>
                  <p>Track academic attendance</p>
                </div>
              </div>

              <div className="feature-highlight-card">
                <div className="feat-icon-box">📚</div>
                <div className="feat-info">
                  <h4>Library System</h4>
                  <p>Books, issue, return & renewal</p>
                </div>
              </div>

              <div className="feature-highlight-card">
                <div className="feat-icon-box">📝</div>
                <div className="feat-info">
                  <h4>Assignments & Notes</h4>
                  <p>Study materials & submissions</p>
                </div>
              </div>

              <div className="feature-highlight-card">
                <div className="feat-icon-box">🎓</div>
                <div className="feat-info">
                  <h4>Examination</h4>
                  <p>Exams, results & hall tickets</p>
                </div>
              </div>

              <div className="feature-highlight-card">
                <div className="feat-icon-box">💰</div>
                <div className="feat-info">
                  <h4>Fee Management</h4>
                  <p>Fee records and receipts</p>
                </div>
              </div>

              <div className="feature-highlight-card">
                <div className="feat-icon-box">📄</div>
                <div className="feat-info">
                  <h4>Applications</h4>
                  <p>Digital certificates & requests</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Premium White Glass Login Card */}
          <div className="portal-right-section">
            <div className="portal-login-card">
              <div className="card-header-block">
                <div className="login-lock-badge">🔐</div>
                <h2>Welcome Back</h2>
                <p>Sign in to your College Portal. Access your academic and administrative services securely.</p>
              </div>

              <form onSubmit={handleLoginSubmit} className="portal-login-form">
                {/* Role Selector */}
                <div className="portal-input-group">
                  <span className="input-left-icon">👤</span>
                  <select
                    id="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    required
                    className="portal-select"
                  >
                    <option value="">Select Role</option>
                    <option value="student">Student</option>
                    <option value="teacher">Teacher / Faculty</option>
                    <option value="librarian">Librarian</option>
                    <option value="office">Office Staff</option>
                    <option value="exam_department">Exam Department</option>
                    <option value="admin">Executive Admin</option>
                  </select>
                </div>

                {/* Username Input */}
                <div className="portal-input-group">
                  <span className="input-left-icon">👨‍💼</span>
                  <input
                    type="text"
                    id="username"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="portal-input"
                  />
                </div>

                {/* Password Input */}
                <div className="portal-input-group">
                  <span className="input-left-icon">🔒</span>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="portal-input"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>

                {/* Options Row */}
                <div className="form-remember-forgot-row">
                  <label className="remember-label">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span>Remember me</span>
                  </label>
                  <Link to="/forgot-password" className="forgot-pass-link">
                    Forgot Password?
                  </Link>
                </div>

                {/* Error Banner */}
                {localError && (
                  <div className="portal-error-banner">
                    ⚠️ {localError}
                  </div>
                )}

                {/* Submit Login CTA Button */}
                <button type="submit" disabled={loading} className="submit-login-cta">
                  {loading ? "Logging in..." : `🔒 Login to ${activeCollege.shortName || activeCollege.name}`}
                </button>
              </form>

              {/* Demo Credentials Accordion */}
              <div className="demo-accordion-card">
                <button
                  type="button"
                  className="demo-trigger-btn"
                  onClick={() => setShowDemoCredentials(!showDemoCredentials)}
                >
                  <span>🔑 Quick Demo Credentials</span>
                  <span>{showDemoCredentials ? "▲" : "▼"}</span>
                </button>

                {showDemoCredentials && (
                  <div className="demo-content-body">
                    <p className="demo-instruction-text">Click any role to auto-fill credentials:</p>
                    <div className="demo-role-buttons">
                      <button type="button" className="demo-role-btn" onClick={() => autofill('student', 'student', '1234')}>
                        <span>🧑‍🎓 Student</span> <code>student/1234</code>
                      </button>
                      <button type="button" className="demo-role-btn" onClick={() => autofill('teacher', 'teacher', '1234')}>
                        <span>👩‍🏫 Teacher</span> <code>teacher/1234</code>
                      </button>
                      <button type="button" className="demo-role-btn" onClick={() => autofill('librarian', 'librarian', '1234')}>
                        <span>📚 Librarian</span> <code>librarian/1234</code>
                      </button>
                      <button type="button" className="demo-role-btn" onClick={() => autofill('office', 'office', '1234')}>
                        <span>🏢 Office</span> <code>office/1234</code>
                      </button>
                      <button type="button" className="demo-role-btn" onClick={() => autofill('exam_department', 'exam_department', '1234')}>
                        <span>📝 Exam</span> <code>exam_department/1234</code>
                      </button>
                      <button type="button" className="demo-role-btn" onClick={() => autofill('admin', 'admin', '1234')}>
                        <span>⚙️ Admin</span> <code>admin/1234</code>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Forgot Login ID */}
              <div className="forgot-id-row">
                <Link to="/forgot-username" className="forgot-id-link">
                  ❓ Forgot Login ID?
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Strip */}
      <footer className="portal-bottom-footer">
        <p>© 2026 Smart College Management Platform. Authorized Access Only.</p>
      </footer>
    </div>
  );
};

export default CollegePortal;
