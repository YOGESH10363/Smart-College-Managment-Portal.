import React, { useState, useEffect } from 'react';
import StudentLayout from '../../components/student/StudentLayout';
import StudentPageHeader from '../../components/StudentPageHeader';
import StudentCard from '../../components/student/StudentCard';
import api from '../../services/api';
import Loading from '../../components/Loading';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState('All');

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const res = await api.get('/notes');
      setNotes(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching notes:', err);
      setLoading(false);
    }
  };

  const filteredNotes = selectedSubject === 'All'
    ? notes
    : notes.filter(n => n.subject === selectedSubject);

  const subjects = ['All', ...new Set(notes.map(n => n.subject))];

  return (
    <StudentLayout>
      <StudentPageHeader
        icon="📘"
        title="Notes & Study Material"
        subtitle="Download subject lecture notes & study material PDFs"
      />

      <StudentCard
        title={`📚 Lecture Material (${filteredNotes.length})`}
        extraHeader={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label className="student-label" style={{ margin: 0, whiteSpace: 'nowrap' }}>Filter Subject:</label>
            <select
              className="student-select"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              style={{ width: 'auto', padding: '6px 12px', fontSize: '0.82rem' }}
            >
              {subjects.map((sub, idx) => (
                <option key={idx} value={sub}>{sub}</option>
              ))}
            </select>
          </div>
        }
      >
        {loading ? (
          <Loading message="Loading study notes..." />
        ) : filteredNotes.length > 0 ? (
          <div className="student-grid-3">
            {filteredNotes.map((note) => (
              <StudentCard key={note._id} style={{ marginBottom: 0, borderTop: '4px solid #7e22ce' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <span className="student-badge student-badge-purple">📘 {note.subject}</span>
                  <span className="student-badge student-badge-info">PDF</span>
                </div>
                <h3 style={{ color: '#0f172a', fontSize: '1.1rem', fontWeight: 800, marginBottom: '6px' }}>{note.title}</h3>
                <p style={{ color: '#475569', fontSize: '0.85rem', marginBottom: '14px', lineHeight: 1.4 }}>{note.description}</p>
                <small style={{ color: '#64748b', display: 'block', marginBottom: '14px', fontSize: '0.78rem' }}>
                  Uploaded by: <strong>{note.uploadedBy || 'Faculty'}</strong>
                </small>

                {note.fileUrl ? (
                  <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                    <a
                      href={`http://localhost:5000${note.fileUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="student-btn student-btn-secondary student-btn-sm"
                      style={{ flex: 1 }}
                    >
                      👁️ View PDF
                    </a>
                    <a
                      href={`http://localhost:5000${note.fileUrl}?download=true`}
                      className="student-btn student-btn-primary student-btn-sm"
                      style={{ flex: 1 }}
                    >
                      💾 Download
                    </a>
                  </div>
                ) : (
                  <span style={{ color: '#94a3b8', fontSize: '0.8rem', fontStyle: 'italic' }}>
                    📄 Text Note Record
                  </span>
                )}
              </StudentCard>
            ))}
          </div>
        ) : (
          <div className="student-empty-box">
            <span className="student-empty-icon">📘</span>
            <p className="student-empty-text">No notes available for subject "{selectedSubject}".</p>
          </div>
        )}
      </StudentCard>
    </StudentLayout>
  );
};

export default Notes;
