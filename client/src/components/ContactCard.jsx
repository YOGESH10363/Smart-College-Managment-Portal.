import React from 'react';

const ContactCard = ({ contact }) => {
  if (!contact) return null;

  const {
    name,
    role,
    department,
    designation,
    subject,
    course,
    rollNo,
    employeeId,
    email,
    mobileNumber,
    phone,
    whatsappNumber
  } = contact;

  const activeMobile = mobileNumber || phone || '';
  const activeWhatsApp = whatsappNumber || activeMobile || '';

  // Helper to format WhatsApp URL (stripping +, spaces, hyphens, brackets)
  const formatWhatsAppUrl = (num) => {
    if (!num) return null;
    let clean = num.replace(/[^0-9]/g, '');
    // Default to India +91 country code if 10 digits
    if (clean.length === 10) {
      clean = '91' + clean;
    }
    const text = encodeURIComponent('Hello, I am contacting you through Smart College Portal.');
    return `https://wa.me/${clean}?text=${text}`;
  };

  const waUrl = formatWhatsAppUrl(activeWhatsApp);

  return (
    <div style={{
      background: '#ffffff',
      padding: '18px',
      borderRadius: '12px',
      borderLeft: '5px solid #2c1f75',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      display: 'flex',
      flexDirection: 'column',
      justify: 'space-between',
      gap: '12px'
    }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <h3 style={{ margin: 0, color: '#2c1f75', fontSize: '1.1rem' }}>{name}</h3>
          <span className="badge badge-info" style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>
            {role}
          </span>
        </div>
        <p style={{ margin: '2px 0', fontSize: '0.85rem', color: '#555' }}>
          <strong>{department || 'General Academic'}</strong> {designation ? `— ${designation}` : ''}
        </p>
        {subject && <p style={{ margin: '2px 0', fontSize: '0.82rem', color: '#666' }}>Subject: {subject}</p>}
        {course && <p style={{ margin: '2px 0', fontSize: '0.82rem', color: '#666' }}>Course: {course} ({rollNo || 'N/A'})</p>}
        {employeeId && <p style={{ margin: '2px 0', fontSize: '0.82rem', color: '#666' }}>Employee ID: {employeeId}</p>}
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
        {/* Email Button (mailto:) */}
        {email ? (
          <a
            href={`mailto:${email}?subject=${encodeURIComponent('Smart College Portal Communication')}`}
            className="badge badge-info"
            style={{ textDecoration: 'none', padding: '6px 12px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
          >
            📧 Email
          </a>
        ) : (
          <span className="badge" style={{ background: '#e0e0e0', color: '#888', cursor: 'not-allowed' }} title="Email not available">
            📧 Email N/A
          </span>
        )}

        {/* WhatsApp Button (wa.me) */}
        {waUrl ? (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="badge badge-pass"
            style={{ textDecoration: 'none', padding: '6px 12px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#25D366' }}
          >
            💬 WhatsApp
          </a>
        ) : (
          <span className="badge" style={{ background: '#e0e0e0', color: '#888', cursor: 'not-allowed' }} title="WhatsApp not available">
            💬 WhatsApp N/A
          </span>
        )}

        {/* Call Button (tel:) */}
        {activeMobile ? (
          <a
            href={`tel:${activeMobile}`}
            className="badge badge-present"
            style={{ textDecoration: 'none', padding: '6px 12px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#007bff' }}
          >
            📞 Call ({activeMobile})
          </a>
        ) : (
          <span className="badge" style={{ background: '#e0e0e0', color: '#888', cursor: 'not-allowed' }} title="Mobile number not available">
            📞 Call N/A
          </span>
        )}
      </div>
    </div>
  );
};

export default ContactCard;
