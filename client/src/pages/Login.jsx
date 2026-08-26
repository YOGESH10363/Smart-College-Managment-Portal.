import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const Login = () => {
  // Step Control: 'login' (N.B. Mehta College Management Portal Main Page by default) or 'select' (Universal Selector)
  const [activeStep, setActiveStep] = useState('login');

  // Master Dataset & Selection State
  const [colleges, setColleges] = useState([]);
  const [allCollegesList, setAllCollegesList] = useState([]); // Full master list for dropdown
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [loadingColleges, setLoadingColleges] = useState(true);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [districtFilter, setDistrictFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  // Login Form State
  const [role, setRole] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showDemoCredentials, setShowDemoCredentials] = useState(false);
  const [localError, setLocalError] = useState('');

  const { login, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  // Helper function to safely parse college arrays from any API response structure
  const parseCollegesResponse = (res) => {
    if (!res || !res.data) return [];
    if (Array.isArray(res.data)) return res.data;
    if (Array.isArray(res.data.colleges)) return res.data.colleges;
    if (Array.isArray(res.data.data)) return res.data.data;
    return [];
  };

  // Restore saved selected college from sessionStorage OR pre-select N.B. Mehta College by default
  useEffect(() => {
    let restored = false;
    try {
      const saved = sessionStorage.getItem('selectedCollege');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed._id) {
          setSelectedCollege(parsed);
          restored = true;
        }
      }
    } catch (e) {}
    fetchAllCollegesMasterList(restored);
  }, []);

  // Fetch filtered colleges on search/district/type change
  useEffect(() => {
    fetchColleges();
  }, [searchQuery, districtFilter, typeFilter]);

  const fetchAllCollegesMasterList = async (hasRestoredSession = false) => {
    try {
      const res = await api.get('/colleges?limit=300');
      const list = parseCollegesResponse(res);
      setAllCollegesList(list);

      // Default Pre-selection: N.B. Mehta (Valwada) Science College (www.nbmbordicollege.com)
      const nbmCollege = list.find(c => c.collegeCode === 'NBM-PALGHAR-001' || /N\.B\. Mehta/i.test(c.name));
      if (nbmCollege) {
        if (!hasRestoredSession && !selectedCollege) {
          setSelectedCollege(nbmCollege);
          setActiveStep('login'); // Directly opens N.B. Mehta College Portal Main Page!
          try {
            sessionStorage.setItem('selectedCollege', JSON.stringify(nbmCollege));
          } catch (e) {}
        }
      }
    } catch (err) {
      console.error('Error loading master list:', err);
    }
  };

  const fetchColleges = async () => {
    try {
      setLoadingColleges(true);
      const queryParams = new URLSearchParams({
        search: searchQuery,
        district: districtFilter,
        collegeType: typeFilter,
        limit: 200
      }).toString();

      const res = await api.get(`/colleges?${queryParams}`);
      const list = parseCollegesResponse(res);
      setColleges(list);
      setLoadingColleges(false);
    } catch (err) {
      console.error('Error fetching colleges dataset:', err);
      setLoadingColleges(false);
    }
  };

  // Selecting a college automatically transitions to the Selected College Login Portal!
  const handleSelectCollege = (college, autoAdvance = true) => {
    if (!college) return;
    setSelectedCollege(college);
    setLocalError('');
    try {
      sessionStorage.setItem('selectedCollege', JSON.stringify(college));
    } catch (e) {}

    if (autoAdvance) {
      setActiveStep('login');
    }
  };

  const handleContinueToPortal = () => {
    if (!selectedCollege) {
      setLocalError('Please select your college from the dropdown or list to continue.');
      return;
    }
    setLocalError('');
    setActiveStep('login');
  };

  const handleChangeCollege = () => {
    setActiveStep('select');
    setLocalError('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    const targetCollege = selectedCollege || allCollegesList.find(c => c.collegeCode === 'NBM-PALGHAR-001');

    if (!targetCollege) {
      setLocalError('Please select your college first.');
      setActiveStep('select');
      return;
    }

    if (!role || !username || !password) {
      setLocalError('Role, Username and Password are required.');
      return;
    }

    try {
      const user = await login(role, username, password, targetCollege._id);
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'teacher') navigate('/teacher/dashboard');
      else if (user.role === 'librarian') navigate('/librarian/dashboard');
      else if (user.role === 'office') navigate('/office/dashboard');
      else if (user.role === 'exam_department') navigate('/exam-dept/dashboard');
      else navigate('/student/dashboard');
    } catch (err) {
      setLocalError(err.message || 'Login failed. Please verify your credentials.');
    }
  };

  const autofill = (selectedRole, defaultUser, defaultPass) => {
    setRole(selectedRole);
    setUsername(defaultUser);
    setPassword(defaultPass);
    setLocalError('');
  };

  const activeMasterList = allCollegesList.length > 0 ? allCollegesList : colleges;
  const currentCollege = selectedCollege || allCollegesList.find(c => c.collegeCode === 'NBM-PALGHAR-001') || {
    name: "Gokhale Education Society's N.B. Mehta (Valwada) Science College",
    shortName: "N.B. Mehta Science College",
    city: "Bordi",
    district: "Palghar",
    university: "University of Mumbai",
    website: "https://www.nbmbordicollege.com/",
    logo: "/banner.png"
  };

  return (
    <div className="landing-page-wrapper">
      {/* Universal Header Bar */}
      <header className="portal-header">
        <div className="portal-header-container">
          <div className="portal-branding">
            <img src={currentCollege.logo || "/banner.png"} alt={currentCollege.name} className="portal-logo-banner" />
          </div>

          <div className="excellence-badge">
            <div className="badge-100-number">100</div>
            <div className="badge-100-text">Years of Excellence</div>
          </div>
        </div>
      </header>

      {/* How It Works Horizontal Process Bar */}
      <div className="how-it-works-bar">
        <div className="how-it-works-container">
          <div className={`process-step ${activeStep === 'select' ? 'active' : 'completed'}`}>
            <span className="step-num">01</span>
            <span className="step-icon">🏫</span>
            <span className="step-label">Select College</span>
          </div>
          <div className="process-arrow">➔</div>

          <div className={`process-step ${activeStep === 'login' ? 'active' : ''}`}>
            <span className="step-num">02</span>
            <span className="step-icon">🔐</span>
            <span className="step-label">Enter Portal</span>
          </div>
          <div className="process-arrow">➔</div>

          <div className="process-step">
            <span className="step-num">03</span>
            <span className="step-icon">👤</span>
            <span className="step-label">Choose Role</span>
          </div>
          <div className="process-arrow">➔</div>

          <div className="process-step">
            <span className="step-num">04</span>
            <span className="step-icon">📊</span>
            <span className="step-label">Access Dashboard</span>
          </div>
        </div>
      </div>

      {/* Main Hero Container */}
      <main className="portal-hero-section">
        <div className="portal-hero-overlay"></div>

        <div className="portal-hero-container">
          {/* Left Column: Universal Hero Intro + 12 Feature Cards Showcase Grid */}
          <div className="hero-left-content">
            <span className="welcome-tag">:: Welcome to {currentCollege.shortName || 'N.B. Mehta Science College'} ::</span>
            <h1 className="hero-title">
              {currentCollege.name}
            </h1>
            <p className="hero-subtitle">
              📍 {currentCollege.city}, {currentCollege.district} — {currentCollege.university}
              {currentCollege.website && (
                <span style={{ display: 'block', marginTop: '4px' }}>
                  🌐 Official Website: <a href="https://www.nbmbordicollege.com/" target="_blank" rel="noopener noreferrer" style={{ color: '#38bdf8', fontWeight: 'bold' }}>www.nbmbordicollege.com</a>
                </span>
              )}
            </p>

            {/* 12 Feature Cards Grid */}
            <div className="features-grid">
              <div className="feature-card f-blue">
                <div className="f-icon">📊</div>
                <div className="f-text">
                  <h4>Smart Attendance</h4>
                  <p>Track & Manage Attendance</p>
                </div>
              </div>

              <div className="feature-card f-purple">
                <div className="f-icon">📘</div>
                <div className="f-text">
                  <h4>Assignments & Notes</h4>
                  <p>Assignments & Materials</p>
                </div>
              </div>

              <div className="feature-card f-orange">
                <div className="f-icon">📝</div>
                <div className="f-text">
                  <h4>Examination</h4>
                  <p>Exams, Hall Tickets & Results</p>
                </div>
              </div>

              <div className="feature-card f-green">
                <div className="f-icon">📚</div>
                <div className="f-text">
                  <h4>Library System</h4>
                  <p>Books Catalog & Issues</p>
                </div>
              </div>

              <div className="feature-card f-teal">
                <div className="f-icon">💰</div>
                <div className="f-text">
                  <h4>Fee Management</h4>
                  <p>Fee Records & Receipts</p>
                </div>
              </div>

              <div className="feature-card f-pink">
                <div className="f-icon">📄</div>
                <div className="f-text">
                  <h4>Online Applications</h4>
                  <p>Certificates & Workflows</p>
                </div>
              </div>

              <div className="feature-card f-yellow">
                <div className="f-icon">🔔</div>
                <div className="f-text">
                  <h4>Notifications</h4>
                  <p>Real-time Alerts & Updates</p>
                </div>
              </div>

              <div className="feature-card f-indigo">
                <div className="f-icon">📈</div>
                <div className="f-text">
                  <h4>Reports & Analytics</h4>
                  <p>Insights & Performance</p>
                </div>
              </div>

              <div className="feature-card f-blue">
                <div className="f-icon">👥</div>
                <div className="f-text">
                  <h4>Role-Based Access</h4>
                  <p>Students, Faculty & Staff</p>
                </div>
              </div>

              <div className="feature-card f-purple">
                <div className="f-icon">🔐</div>
                <div className="f-text">
                  <h4>Tenant Isolation</h4>
                  <p>Protected Data Access</p>
                </div>
              </div>

              <div className="feature-card f-orange">
                <div className="f-icon">📞</div>
                <div className="f-text">
                  <h4>Smart Communication</h4>
                  <p>Email, WhatsApp & Directory</p>
                </div>
              </div>

              <div className="feature-card f-green">
                <div className="f-icon">👨‍💼</div>
                <div className="f-text">
                  <h4>HOD Coordination</h4>
                  <p>Department Oversight</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: 2-Step Universal College Selector & Portal Login Card */}
          <div className="hero-right-card">
            <div className="login-glass-card">
              
              {/* STEP 1: UNIVERSAL COLLEGE SELECTOR */}
              {activeStep === 'select' ? (
                <div className="college-selector-step">
                  <div className="login-card-header">
                    <div className="shield-icon-wrapper">
                      <span className="shield-icon">🏫</span>
                    </div>
                    <h2>Select Your College</h2>
                    <p>Select your institution from the dropdown or search below.</p>
                  </div>

                  {/* Primary College Select Dropdown */}
                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#7e22ce', marginBottom: '4px' }}>
                      🏫 Choose College from Dropdown:
                    </label>
                    <select
                      value={currentCollege?._id || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (!val) return;
                        const found = activeMasterList.find(c => String(c._id) === String(val) || String(c.id) === String(val));
                        if (found) handleSelectCollege(found, true);
                      }}
                      className="portal-input"
                      style={{ fontWeight: 'bold', borderColor: '#7e22ce', background: '#faf5ff', cursor: 'pointer' }}
                    >
                      <option value="">🏫 [ :: Welcome to N.B. Mehta College :: (www.nbmbordicollege.com) ]</option>
                      {activeMasterList.map((c) => (
                        <option key={c._id || c.id || c.collegeCode} value={c._id || c.id}>
                          {c.name} ({c.city}, {c.district})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Search Bar & District/Type Filters */}
                  <div className="college-search-box">
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>
                      🔍 Or Search College Name / Location:
                    </label>
                    <input
                      type="text"
                      placeholder="Search college by name, city, or code..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="portal-input"
                    />

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '8px' }}>
                      <select
                        value={districtFilter}
                        onChange={(e) => setDistrictFilter(e.target.value)}
                        className="portal-input"
                        style={{ fontSize: '0.8rem', padding: '8px' }}
                      >
                        <option value="All">📍 All Districts</option>
                        <option value="Palghar">Palghar (Bordi / Dahanu / Boisar)</option>
                        <option value="Mumbai City">Mumbai City</option>
                        <option value="Mumbai Suburban">Mumbai Suburban</option>
                        <option value="Thane">Thane & Kalyan</option>
                      </select>

                      <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="portal-input"
                        style={{ fontSize: '0.8rem', padding: '8px' }}
                      >
                        <option value="All">🎓 All Categories</option>
                        <option value="Science">Science</option>
                        <option value="Commerce">Commerce</option>
                        <option value="Arts">Arts</option>
                        <option value="Autonomous">Autonomous</option>
                      </select>
                    </div>
                  </div>

                  {/* Master Colleges Scrollable List */}
                  <div className="college-list-scroll">
                    {loadingColleges ? (
                      <p style={{ textAlign: 'center', padding: '15px', color: '#666', fontSize: '0.85rem' }}>Loading verified colleges dataset...</p>
                    ) : colleges.length > 0 ? (
                      colleges.map((c) => (
                        <div
                          key={c._id || c.id || c.collegeCode}
                          className={`college-item-card ${currentCollege?._id === c._id ? 'selected' : ''}`}
                          onClick={() => handleSelectCollege(c, true)}
                        >
                          <div className="college-item-header">
                            <span className="college-name">{c.name}</span>
                            <span className="college-code-badge">{c.collegeCode}</span>
                          </div>
                          <p className="college-meta">📍 {c.city}, {c.district} | 🏛️ {c.university}</p>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                            <span className="select-college-btn">Enter Portal →</span>
                            {currentCollege?._id === c._id && (
                              <span className="selected-check-badge">✓ Selected</span>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <p style={{ textAlign: 'center', padding: '15px', color: '#888', fontSize: '0.85rem' }}>
                        No college found matching "{searchQuery}". Pick directly from the dropdown above.
                      </p>
                    )}
                  </div>

                  {localError && (
                    <div className="portal-error-alert" style={{ marginTop: '10px' }}>
                      ⚠️ {localError}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleContinueToPortal}
                    className="portal-submit-btn continue-cta-btn"
                    style={{ marginTop: '14px', width: '100%' }}
                  >
                    Continue to N.B. Mehta Portal →
                  </button>
                </div>
              ) : (
                /* STEP 2: SELECTED COLLEGE LOGIN PORTAL */
                <div className="college-login-step">
                  {/* Selected College Header Banner */}
                  <div className="selected-college-banner">
                    <div>
                      <span className="selected-tag">🏫 COLLEGE MANAGEMENT PORTAL</span>
                      <h3 className="selected-college-title">{currentCollege.name}</h3>
                      <p className="selected-college-loc">📍 {currentCollege.city}, {currentCollege.district} — {currentCollege.university}</p>
                      <a href="https://www.nbmbordicollege.com/" target="_blank" rel="noopener noreferrer" style={{ color: '#7e22ce', fontSize: '0.8rem', fontWeight: 'bold', textDecoration: 'none' }}>
                        🌐 www.nbmbordicollege.com
                      </a>
                    </div>
                    <button type="button" className="change-college-btn" onClick={handleChangeCollege}>
                      ← Select / Change College
                    </button>
                  </div>

                  <div className="login-card-header" style={{ marginBottom: '15px' }}>
                    <h2>Login to Portal</h2>
                    <p>Enter your credentials to access your dashboard.</p>
                  </div>

                  <form onSubmit={handleLoginSubmit} className="portal-login-form">
                    <div className="form-group">
                      <div className="input-icon-wrapper">
                        <span className="input-icon">👤</span>
                        <select
                          id="role"
                          value={role}
                          onChange={(e) => setRole(e.target.value)}
                          required
                          className="portal-input"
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
                    </div>

                    <div className="form-group">
                      <div className="input-icon-wrapper">
                        <span className="input-icon">👨‍💼</span>
                        <input
                          type="text"
                          id="username"
                          placeholder="Username"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          required
                          className="portal-input"
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <div className="input-icon-wrapper">
                        <span className="input-icon">🔒</span>
                        <input
                          type={showPassword ? "text" : "password"}
                          id="password"
                          placeholder="Password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          className="portal-input"
                        />
                        <button
                          type="button"
                          className="eye-toggle-btn"
                          onClick={() => setShowPassword(!showPassword)}
                          title={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? "🙈" : "👁️"}
                        </button>
                      </div>
                    </div>

                    <div className="form-options-row">
                      <label className="remember-checkbox">
                        <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
                        <span>Remember me</span>
                      </label>
                      <div className="forgot-links-group">
                        <Link to="/forgot-password" className="portal-forgot-link">Forgot Password?</Link>
                      </div>
                    </div>

                    {localError && (
                      <div id="error" className="portal-error-alert">
                        ⚠️ {localError}
                      </div>
                    )}

                    <button type="submit" disabled={loading} className="portal-submit-btn">
                      {loading ? "Logging in..." : `🔒 Login to ${currentCollege.shortName || 'N.B. Mehta Portal'}`}
                    </button>
                  </form>

                  {/* Demo Credentials Box for N.B. Mehta Science College */}
                  {currentCollege.collegeCode === 'NBM-PALGHAR-001' && (
                    <div className="demo-accordion-wrapper">
                      <button
                        type="button"
                        className="demo-accordion-trigger"
                        onClick={() => setShowDemoCredentials(!showDemoCredentials)}
                      >
                        🔑 Demo Login Credentials {showDemoCredentials ? "▲" : "▼"}
                      </button>

                      {showDemoCredentials && (
                        <div className="demo-credentials-content">
                          <p className="demo-hint">Click any role to quick auto-fill credentials:</p>
                          <div className="demo-roles-list">
                            <div className="demo-role-item" onClick={() => autofill('student', 'student', '1234')}>
                              <span>🧑‍🎓 Student</span> <code>student / 1234</code>
                            </div>
                            <div className="demo-role-item" onClick={() => autofill('teacher', 'teacher', '1234')}>
                              <span>👩‍🏫 Teacher</span> <code>teacher / 1234</code>
                            </div>
                            <div className="demo-role-item" onClick={() => autofill('librarian', 'librarian', '1234')}>
                              <span>📚 Librarian</span> <code>librarian / 1234</code>
                            </div>
                            <div className="demo-role-item" onClick={() => autofill('office', 'office', '1234')}>
                              <span>🏢 Office Staff</span> <code>office / 1234</code>
                            </div>
                            <div className="demo-role-item" onClick={() => autofill('exam_department', 'exam_department', '1234')}>
                              <span>📝 Exam Dept</span> <code>exam_department / 1234</code>
                            </div>
                            <div className="demo-role-item" onClick={() => autofill('admin', 'admin', '1234')}>
                              <span>⚙️ Admin</span> <code>admin / 1234</code>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div style={{ textAlign: 'center', marginTop: '12px' }}>
                    <Link to="/forgot-username" style={{ color: '#6f42c1', fontSize: '0.8rem', textDecoration: 'none' }}>
                      ❓ Forgot Login ID?
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Platform Demo Statistics Strip */}
        <div className="portal-stats-strip">
          <div className="stats-strip-container">
            <div className="stat-strip-item">
              <span className="stat-s-icon">🏫</span>
              <div>
                <h3>100+</h3>
                <p>Verified Colleges</p>
              </div>
            </div>
            <div className="stat-strip-item">
              <span className="stat-s-icon">👥</span>
              <div>
                <h3>2,500+</h3>
                <p>Platform Students</p>
              </div>
            </div>
            <div className="stat-strip-item">
              <span className="stat-s-icon">🎓</span>
              <div>
                <h3>150+</h3>
                <p>Teachers & Faculty</p>
              </div>
            </div>
            <div className="stat-strip-item">
              <span className="stat-s-icon">🏛️</span>
              <div>
                <h3>12</h3>
                <p>Departments</p>
              </div>
            </div>
            <div className="stat-strip-item">
              <span className="stat-s-icon">📚</span>
              <div>
                <h3>10,000+</h3>
                <p>Books Catalogued</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Official Universal Footer */}
      <footer className="portal-footer">
        <div className="portal-footer-container">
          <div className="footer-col quote-col">
            <span className="quote-icon">“</span>
            <p className="quote-text">Empowering Education, Enriching Futures.</p>
          </div>

          <div className="footer-col contact-col">
            <p>📞 Platform Support: +91 2522 232 163</p>
            <p>✉️ support@smartcollegeerp.edu.in</p>
          </div>

          <div className="footer-col address-col">
            <p>🌐 <a href="https://www.nbmbordicollege.com/" target="_blank" rel="noopener noreferrer" style={{ color: 'white', textDecoration: 'underline' }}>www.nbmbordicollege.com</a></p>
            <p>📍 Educational Technology Portal, Bordi, Palghar, Maharashtra, India</p>
          </div>

          <div className="footer-col social-col">
            <span className="social-heading">Follow Us</span>
            <div className="social-links-grid">
              <a href="https://www.facebook.com/profile.php?id=100080734958663" target="_blank" rel="noopener noreferrer" title="Facebook" className="social-btn fb">
                📘
              </a>
              <a href="https://www.instagram.com/mycontrolsr45/" target="_blank" rel="noopener noreferrer" title="Instagram" className="social-btn insta">
                📸
              </a>
              <a href="https://x.com/yogeshmali45" target="_blank" rel="noopener noreferrer" title="X / Twitter" className="social-btn tw">
                ✖️
              </a>
              <a href="https://www.linkedin.com/in/yogesh-mali-02706b310/" target="_blank" rel="noopener noreferrer" title="LinkedIn" className="social-btn li">
                💼
              </a>
              <a href="https://www.youtube.com/@Mylifestyle.45-d8w" target="_blank" rel="noopener noreferrer" title="YouTube" className="social-btn yt">
                ▶️
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Login;
