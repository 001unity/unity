// src/views/AdminLogin.jsx - Unity Trust Bank Administrative Access Portal
import React, { useState } from 'react';
import { store } from '../services/store';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faLock, faShieldHalved, faSpinner, faArrowRight, faUserShield, faArrowLeft } from '@fortawesome/free-solid-svg-icons';

export default function AdminLogin({ onNavigate, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      const users = store.getUsers();
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

      if (!user) {
        setError('Invalid administrator email or password');
        setLoading(false);
        return;
      }

      if (user.role !== 'admin') {
        setError('Access denied. This account does not possess administrative privileges.');
        setLoading(false);
        return;
      }

      if (user.status === 'suspended') {
        setError('Administrative account suspended. Contact system security.');
        setLoading(false);
        return;
      }

      // Log in immediately (no OTP)
      store.setCurrentUser(user);
      onLoginSuccess(user);
      setLoading(false);
    }, 800);
  };

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: '#09070f', // Dark background
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Decorative premium glowing orbs */}
      <div
        style={{
          position: 'absolute',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0, 164, 228, 0.15) 0%, transparent 70%)',
          top: '-10%',
          right: '-10%',
          pointerEvents: 'none'
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(30, 41, 59, 0.2) 0%, transparent 70%)',
          bottom: '-15%',
          left: '-15%',
          pointerEvents: 'none'
        }}
      />

      <div
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: '460px',
          padding: '3rem 2.5rem',
          backgroundColor: 'rgba(25, 20, 36, 0.45)', // Frosted glass dark-purple
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          color: '#f8fafc',
          borderRadius: '12px',
          backdropFilter: 'blur(12px)',
          animation: 'fadeIn 0.3s ease-out',
          zIndex: 10
        }}
      >
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div
            onClick={() => onNavigate('/')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.6rem',
              cursor: 'pointer',
              marginBottom: '1.5rem'
            }}
          >
            <svg width="36" height="36" viewBox="0 0 100 100" fill="none">
              <circle cx="50" cy="50" r="45" fill="#008839" />
              <path d="M28 25V50C28 62.15 37.85 72 50 72C62.15 72 72 62.15 72 50V25" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" fill="none" />
              <path d="M42 25V50C42 54.42 45.58 58 50 58C54.42 58 58 54.42 58 50V25" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" fill="none" />
            </svg>
            <span style={{ fontWeight: '800', fontSize: '1.5rem', color: '#fff', letterSpacing: '-0.5px' }}>
              Unity Trust Bank
            </span>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: 'rgba(0, 164, 228, 0.12)',
              border: '1px solid rgba(0, 164, 228, 0.3)',
              borderRadius: '20px',
              padding: '0.4rem 0.9rem',
              marginBottom: '1rem'
            }}
          >
            <FontAwesomeIcon icon={faUserShield} style={{ color: '#62C422', fontSize: '0.8rem' }} />
            <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#008839', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
              Administrative System
            </span>
          </div>

          <h2 style={{ fontSize: '1.35rem', fontWeight: '700', color: '#fff' }}>Admin Command Console</h2>
          <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.4rem' }}>
            Authorized administrative access. OTP requirements bypassed on direct console authentication.
          </p>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: 'rgba(0, 164, 228, 0.1)',
              borderLeft: '4px solid #008839',
              color: '#f87171',
              padding: '0.8rem 1rem',
              borderRadius: '4px',
              fontSize: '0.85rem',
              marginBottom: '1.5rem',
              fontWeight: '500'
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: '1.2rem' }}>
            <label className="form-label" style={{ color: '#94a3b8' }}>Admin Email Address</label>
            <div style={{ position: 'relative' }}>
              <FontAwesomeIcon
                icon={faEnvelope}
                style={{
                  position: 'absolute',
                  left: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#64748b',
                  pointerEvents: 'none',
                  fontSize: '0.9rem'
                }}
              />
              <input
                type="email"
                className="form-control"
                required
                placeholder="admin@Unity Trust.co.uk"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                style={{
                  paddingLeft: '2.8rem',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  color: '#fff',
                  borderRadius: '6px'
                }}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label className="form-label" style={{ color: '#94a3b8' }}>Security Password</label>
            <div style={{ position: 'relative' }}>
              <FontAwesomeIcon
                icon={faLock}
                style={{
                  position: 'absolute',
                  left: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#64748b',
                  pointerEvents: 'none',
                  fontSize: '0.9rem'
                }}
              />
              <input
                type="password"
                className="form-control"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                style={{
                  paddingLeft: '2.8rem',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  color: '#fff',
                  borderRadius: '6px'
                }}
              />
            </div>
          </div>

          {/* Secure bypass notification info */}
          <div
            style={{
              display: 'flex',
              gap: '0.6rem',
              alignItems: 'center',
              backgroundColor: 'rgba(34, 197, 94, 0.08)',
              border: '1px solid rgba(34, 197, 94, 0.2)',
              borderRadius: '6px',
              padding: '0.75rem 0.90rem',
              fontSize: '0.75rem',
              color: '#62C422',
              lineHeight: '1.4',
              marginBottom: '2rem'
            }}
          >
            <FontAwesomeIcon icon={faShieldHalved} style={{ fontSize: '0.85rem', flexShrink: 0 }} />
            <span>Secure Local Authorization Protocol active. Direct redirect to Admin Panel.</span>
          </div>

          <button
            type="submit"
            className="btn btn-primary" style={{ backgroundColor: '#62C422', color: '#09070f', borderRadius: '30px', fontWeight: '800', border: 'none', width: '100%', padding: '0.9rem' }}
            style={{
              width: '100%',
              padding: '0.9rem',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.6rem',
              backgroundColor: '#008839',
              color: '#fff',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '700',
              fontSize: '0.95rem'
            }}
            disabled={loading}
          >
            {loading ? (
              <>
                <FontAwesomeIcon icon={faSpinner} spin />
                Authenticating Command Console...
              </>
            ) : (
              <>
                Authorize Console Session
                <FontAwesomeIcon icon={faArrowRight} />
              </>
            )}
          </button>
        </form>

        <div style={{ marginTop: '2.5rem', textAlign: 'center', display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
          <span
            onClick={() => onNavigate('/login')}
            style={{ color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <FontAwesomeIcon icon={faArrowLeft} style={{ fontSize: '0.7rem' }} /> Public Login
          </span>
          <span
            onClick={() => onNavigate('/')}
            style={{ color: '#008839', fontWeight: '700', cursor: 'pointer', textDecoration: 'underline' }}
          >
            Back to Home
          </span>
        </div>
      </div>
    </div>
  );
}
