import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const LandingPage = () => {
  const [colleges, setColleges] = useState([]);
  const [allCollegesList, setAllCollegesList] = useState([]);
  const [selectedCollege, setSelectedCollege] = useState(null);
  
  // Loading & Error States
  const [loadingColleges, setLoadingColleges] = useState(true);
  const [collegesError, setCollegesError] = useState('');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [districtFilter, setDistrictFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [errorMsg, setErrorMsg] = useState('');

  const navigate = useNavigate();

  // Helper function to safely parse college arrays from any API response structure
  const parseCollegesResponse = (res) => {
    if (!res || !res.data) return [];
    if (Array.isArray(res.data)) return res.data;
    if (Array.isArray(res.data.colleges)) return res.data.colleges;
    if (Array.isArray(res.data.data)) return res.data.data;
    return [];
  };

  useEffect(() => {
    fetchAllCollegesMasterList();
  }, []);

  useEffect(() => {
    fetchColleges();
  }, [searchQuery, districtFilter, typeFilter]);

  const fetchAllCollegesMasterList = async () => {
    try {
      const res = await api.get('/colleges?limit=300');
      const list = parseCollegesResponse(res);
      setAllCollegesList(list);
    } catch (err) {
      console.error('Error loading master list:', err);
    }
  };

  const fetchColleges = async () => {
    try {
      setLoadingColleges(true);
      setCollegesError('');
      const queryParams = new URLSearchParams({
        search: searchQuery,
        district: districtFilter,
        collegeType: typeFilter,
        limit: 300
      }).toString();

      const res = await api.get(`/colleges?${queryParams}`);
      const list = parseCollegesResponse(res);
      setColleges(list);
      setLoadingColleges(false);
    } catch (err) {
      console.error('Error fetching colleges dataset:', err);
      setCollegesError('Unable to load colleges. Please retry.');
      setLoadingColleges(false);
    }
  };

  const handleSelectCollege = (college) => {
    setSelectedCollege(college);
    setErrorMsg('');
  };

  const handleEnterCollegePortal = () => {
    if (!selectedCollege) {
      setErrorMsg('Please select your college from the dropdown or list first.');
      return;
    }
    try {
      sessionStorage.setItem('selectedCollegeId', selectedCollege._id);
      sessionStorage.setItem('selectedCollegeName', selectedCollege.name);
      sessionStorage.setItem('selectedCollege', JSON.stringify(selectedCollege));
    } catch (e) {}

    // Navigate to Stage 2: Selected College Management Portal
    navigate(`/college/${selectedCollege._id}`);
  };

  const activeMasterList = allCollegesList.length > 0 ? allCollegesList : colleges;
  const activeCount = colleges.length > 0 ? colleges.length : (allCollegesList.length > 0 ? allCollegesList.length : 91);

  return (
    <div className="landing-page-wrapper">
      {/* Universal Stage 1 Header Bar */}
      <header className="portal-header">
        <div className="portal-header-container">
          <div className="portal-branding">
            <div className="universal-platform-logo">
              <span className="platform-logo-icon">🏛️</span>
              <div className="platform-logo-text">
                <span className="platform-title-main">SMART COLLEGE</span>
                <span className="platform-title-sub">MANAGEMENT PLATFORM</span>
              </div>
            </div>
          </div>

          <div className="excellence-badge">
            <div className="badge-100-number" style={{ fontSize: '1.2rem' }}>
              {loadingColleges ? '...' : `${activeCount}+`}
            </div>
            <div className="badge-100-text">Active Colleges</div>
          </div>
        </div>
      </header>

      {/* Main Hero Container */}
      <main className="portal-hero-section">
        <div className="portal-hero-overlay"></div>

        <div className="portal-hero-container">
          {/* Left Column: Universal Hero Intro & 12 Feature Cards Showcase Grid */}
          <div className="hero-left-content">
            <span className="welcome-tag">Universal Platform</span>
            <h1 className="hero-title">
              Smart College <span className="title-gradient">Management Platform</span>
            </h1>
            <p className="hero-subtitle">
              One Digital Platform for Modern College Management. Connect students, teachers, departments, and college administration through a secure, unified digital platform.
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

          {/* Right Column: Stage 1 — Universal College Selector Card (NO LOGIN FORM HERE) */}
          <div className="hero-right-card">
            <div className="login-glass-card">
              <div className="college-selector-step">
                <div className="login-card-header">
                  <div className="shield-icon-wrapper">
                    <span className="shield-icon">🏫</span>
                  </div>
                  <h2>Select Your College</h2>
                  <p>
                    {loadingColleges
                      ? "Loading verified colleges dataset..."
                      : `Find your institution from ${activeCount} active colleges to continue.`}
                  </p>
                </div>

                {/* Primary College Select Dropdown */}
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#7e22ce', marginBottom: '4px' }}>
                    🏫 Select College from Dropdown:
                  </label>
                  <select
                    value={selectedCollege?._id || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!val) {
                        setSelectedCollege(null);
                        return;
                      }
                      const found = activeMasterList.find(c => String(c._id) === String(val) || String(c.id) === String(val));
                      if (found) handleSelectCollege(found);
                    }}
                    className="portal-input"
                    style={{ fontWeight: 'bold', borderColor: '#7e22ce', background: '#faf5ff', cursor: 'pointer' }}
                  >
                    <option value="">
                      {loadingColleges
                        ? "🏫 Loading colleges..."
                        : `[ Select Your College (${activeCount} Available) ▼ ]`}
                    </option>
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
                      <option value="Engineering">Engineering</option>
                      <option value="Pharmacy">Pharmacy</option>
                      <option value="Management">Management</option>
                      <option value="Autonomous">Autonomous</option>
                    </select>
                  </div>
                </div>

                {/* Master Colleges Scrollable List */}
                <div className="college-list-scroll">
                  {loadingColleges ? (
                    <p style={{ textAlign: 'center', padding: '20px', color: '#7e22ce', fontSize: '0.9rem', fontWeight: 'bold' }}>
                      🏫 Loading active colleges...
                    </p>
                  ) : collegesError ? (
                    <div style={{ textAlign: 'center', padding: '15px' }}>
                      <p style={{ color: '#ef4444', fontSize: '0.85rem', marginBottom: '8px' }}>⚠️ {collegesError}</p>
                      <button
                        type="button"
                        onClick={fetchColleges}
                        className="change-college-btn"
                        style={{ background: '#7e22ce', color: 'white', padding: '6px 12px', fontSize: '0.8rem', borderRadius: '4px', cursor: 'pointer' }}
                      >
                        🔄 Retry
                      </button>
                    </div>
                  ) : colleges.length > 0 ? (
                    colleges.map((c) => (
                      <div
                        key={c._id || c.id || c.collegeCode}
                        className={`college-item-card ${selectedCollege?._id === c._id ? 'selected' : ''}`}
                        onClick={() => handleSelectCollege(c)}
                      >
                        <div className="college-item-header">
                          <span className="college-name">{c.name}</span>
                          <span className="college-code-badge">{c.collegeCode}</span>
                        </div>
                        <p className="college-meta">📍 {c.city}, {c.district} | 🏛️ {c.university}</p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                          <span className="select-college-btn" style={{ fontSize: '0.75rem' }}>Select College</span>
                          {selectedCollege?._id === c._id && (
                            <span className="selected-check-badge">✓ Selected</span>
                          )}
                        </div>
                      </div>
                    ))
                  ) : searchQuery.trim() !== '' ? (
                    <p style={{ textAlign: 'center', padding: '15px', color: '#888', fontSize: '0.85rem' }}>
                      No college found matching "{searchQuery}". Try clearing filters or picking directly from the dropdown above.
                    </p>
                  ) : (
                    <p style={{ textAlign: 'center', padding: '15px', color: '#888', fontSize: '0.85rem' }}>
                      No active colleges found in this filter category.
                    </p>
                  )}
                </div>

                {/* Selected Preview Box */}
                {selectedCollege && (
                  <div className="selected-college-preview-box">
                    <div className="preview-info">
                      <span className="preview-label">✓ Selected College:</span>
                      <h4 className="preview-title">{selectedCollege.name}</h4>
                      <p className="preview-sub">📍 {selectedCollege.city}, {selectedCollege.district} ({selectedCollege.university})</p>
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div className="portal-error-alert" style={{ marginTop: '10px' }}>
                    ⚠️ {errorMsg}
                  </div>
                )}

                {/* Main Action CTA Button (Disabled until college selected) */}
                <button
                  type="button"
                  onClick={handleEnterCollegePortal}
                  disabled={!selectedCollege}
                  className="portal-submit-btn continue-cta-btn"
                  style={{
                    marginTop: '14px',
                    width: '100%',
                    opacity: selectedCollege ? 1 : 0.5,
                    cursor: selectedCollege ? 'pointer' : 'not-allowed'
                  }}
                >
                  ENTER COLLEGE PORTAL →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Platform Statistics Strip */}
        <div className="portal-stats-strip">
          <div className="stats-strip-container">
            <div className="stat-strip-item">
              <span className="stat-s-icon">🏫</span>
              <div>
                <h3>{loadingColleges ? '...' : `${activeCount}+`}</h3>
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
            <p>🌐 www.smartcollegeerp.edu.in</p>
            <p>📍 Educational Technology Portal, Maharashtra, India</p>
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

export default LandingPage;
