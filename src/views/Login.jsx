// src/views/Login.jsx - Unity Trust Bank Secure Sign In
import React, { useState } from 'react';
import { store } from '../services/store';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faLock, faKey, faShieldHalved, faSpinner, faArrowRight, faChevronLeft } from '@fortawesome/free-solid-svg-icons';

export default function Login({ onNavigate, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const [otpVal, setOtpVal] = useState('');
  const [tempUser, setTempUser] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setLoading(true);
    setTimeout(() => {
      const users = store.getUsers();
      const user = users.find(u => {
        const isEmailMatch = u.email.toLowerCase() === email.trim().toLowerCase();
        const isVaultMatch = u.vaultNumber === email.trim();
        const matchesId = u.role === 'admin' ? isEmailMatch : (isVaultMatch || isEmailMatch);
        return matchesId && u.password === password;
      });
      if (!user) { setError('Invalid account details or password'); setLoading(false); return; }
      if (user.role === 'admin') {
        setError(<span>Administrator credentials detected. Please sign in via the <span onClick={() => onNavigate('/AdminLogin')} style={{ textDecoration: 'underline', color: '#008839', cursor: 'pointer', fontWeight: 'bold' }}>Administrative Portal</span>.</span>);
        setLoading(false); return;
      }
      if (user.status === 'suspended') {
        const suspendedMsg = user.suspendedMsg && user.suspendedMsg.trim()
          ? user.suspendedMsg
          : 'Account is suspended. Please visit your branch to rectify this or contact our support live chat or via email for further details. Thank you.';
        setError(suspendedMsg);
        setLoading(false);
        return;
      }

      // Enforce OTP on login: generate 6-digit code
      const loginOtp = Math.floor(100000 + Math.random() * 900000).toString();
      store.updateUserProfile(user.id, { activityLogOTP: loginOtp });
      const userWithOtp = { ...user, activityLogOTP: loginOtp };
      setTempUser(userWithOtp);

      const sendEmail = async () => {
        try {
          const { sendLoginOTPEmail } = await import('../services/emailjs');
          const emailRes = await sendLoginOTPEmail(user.email, user.fullName, loginOtp);
          setLoading(false);
          if (!emailRes.success) {
            setSuccessMessage(`Notice: Code verification active (Email dispatch failed: ${emailRes.error || 'Check service configurations'}).`);
            setShowOtpScreen(true);
          } else {
            setSuccessMessage('A security verification code has been sent to your email.');
            setShowOtpScreen(true);
          }
        } catch (err) {
          setSuccessMessage('Notice: Code verification active (Email dispatch failed due to internal exception).');
          setShowOtpScreen(true);
          setLoading(false);
        }
      };
      sendEmail();
    }, 1000);
  };

  const handleResend = () => {
    if (!tempUser) return;
    setError(''); setSuccessMessage(''); setLoading(true);
    const freshOtp = Math.floor(100000 + Math.random() * 900000).toString();
    store.updateUserProfile(tempUser.id, { activityLogOTP: freshOtp });
    setTempUser(prev => ({ ...prev, activityLogOTP: freshOtp }));
    const sendEmail = async () => {
      try {
        const { sendLoginOTPEmail } = await import('../services/emailjs');
        const emailRes = await sendLoginOTPEmail(tempUser.email || 'daniel@example.com', tempUser.fullName, freshOtp);
        setLoading(false);
        if (!emailRes.success) setError('Unable to send verification code.');
        else setSuccessMessage('A new verification code has been dispatched.');
      } catch (err) { setError('Unable to send verification code.'); setLoading(false); }
    };
    sendEmail();
  };

  const handleOtpSubmit = (e) => {
    e.preventDefault(); setError('');
    const freshUser = store.getUsers().find(u => u.id === tempUser?.id);
    if (otpVal === freshUser?.activityLogOTP) {
      store.setCurrentUser(freshUser);
      onLoginSuccess(freshUser);
    } else {
      setError('Incorrect security verification code. Please check your email.');
    }
  };

  const features = [
    { icon: '🏦', label: 'Fixed Rate Savings', desc: 'Earn up to 5.10% p.a.' },
    { icon: '💸', label: 'Instant Transfers', desc: 'Send money globally' },
    { icon: '📈', label: 'Stock Trading', desc: 'Invest from £1' },
    { icon: '🔐', label: 'Bank-Grade Security', desc: '256-bit SSL encrypted' },
  ];
  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: "'Outfit', 'Inter', sans-serif", overflow: 'hidden' }}>

      {/* ── LEFT BRAND PANEL ── */}
      <div id="unity-left-panel" style={{
        flex: '0 0 48%',
        background: 'linear-gradient(135deg, #005724 0%, #008839 100%)',
        padding: '3rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative circles */}
        <div style={{ position: 'absolute', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 65%)', top: '-150px', right: '-150px', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 65%)', bottom: '-100px', left: '-100px', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', width: '200px', height: '200px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.06)', top: '40%', right: '5%', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', width: '120px', height: '120px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.04)', top: '42%', right: '9%', pointerEvents: 'none' }} />

        {/* Logo */}
        <div onClick={() => onNavigate('/')} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', zIndex: 2 }}>
          <svg width="40" height="40" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="45" fill="#ffffff" />
            <path d="M28 25V50C28 62.15 37.85 72 50 72C62.15 72 72 62.15 72 50V25" stroke="#008839" strokeWidth="12" strokeLinecap="round" fill="none" />
            <path d="M42 25V50C42 54.42 45.58 58 50 58C54.42 58 58 54.42 58 50V25" stroke="#008839" strokeWidth="7" strokeLinecap="round" fill="none" />
          </svg>
          <div>
            <div style={{ fontWeight: '900', fontSize: '1.1rem', color: '#fff', letterSpacing: '-0.3px', lineHeight: 1.1 }}>Unity Trust</div>
            <div style={{ fontWeight: '700', fontSize: '0.7rem', color: '#cbd5e1', letterSpacing: '2px', textTransform: 'uppercase' }}>Monie</div>
          </div>
        </div>

        {/* Hero Text */}
        <div style={{ zIndex: 2 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '20px', padding: '0.35rem 0.9rem', marginBottom: '1.5rem' }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#ffffff', display: 'inline-block' }} />
            <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#ffffff', letterSpacing: '0.8px', textTransform: 'uppercase' }}>Secure Banking</span>
          </div>
          <h1 style={{ fontSize: '2.8rem', fontWeight: '900', color: '#fff', lineHeight: 1.1, marginBottom: '1rem', letterSpacing: '-1px' }}>
            Welcome<br />
            <span style={{ color: '#cbd5e1' }}>back.</span>
          </h1>
          <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.75)', lineHeight: 1.6, maxWidth: '340px' }}>
            Sign in securely to manage your vaults, savings, and investments — all in one place.
          </p>
        </div>

        {/* Feature list */}
        <div style={{ zIndex: 2, display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {features.map((f, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>{f.icon}</div>
              <div>
                <div style={{ fontWeight: '700', fontSize: '0.88rem', color: '#fff' }}>{f.label}</div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)' }}>{f.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom badge */}
        <div style={{ zIndex: 2, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FontAwesomeIcon icon={faShieldHalved} style={{ color: '#ffffff', fontSize: '0.85rem' }} />
          <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', letterSpacing: '0.3px' }}>FCA Regulated · 256-bit SSL · FSCS Protected up to £85,000</span>
        </div>
      </div>

      {/* ── RIGHT FORM PANEL ── */}
      <div id="unity-right-panel" style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '3rem 4rem',
        position: 'relative',
        overflowY: 'auto',
        backgroundColor: '#ffffff',
      }}>
        {/* Back to home */}
        <button onClick={() => onNavigate('/')} style={{ position: 'absolute', top: '1.5rem', left: '2rem', background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontFamily: 'inherit' }}>
          <FontAwesomeIcon icon={faChevronLeft} /> Back to home
        </button>

        <div style={{ width: '100%', maxWidth: '400px' }}>
          <div style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.8rem', fontWeight: '900', color: '#282f3b', letterSpacing: '-0.5px', marginBottom: '0.4rem' }}>
              {showOtpScreen ? 'Verify your identity' : 'Sign in to your vault'}
            </h2>
            <p style={{ fontSize: '0.88rem', color: '#4b5563' }}>
              {showOtpScreen ? 'Enter the 6-digit code sent to your registered email.' : 'Use your 10-digit customer number or registered email.'}
            </p>
          </div>

          {successMessage && (
            <div style={{ backgroundColor: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.15)', borderRadius: '8px', padding: '0.85rem 1rem', fontSize: '0.85rem', color: '#16a34a', marginBottom: '1.5rem', fontWeight: '500' }}>
              {successMessage}
            </div>
          )}
          {error && (
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              padding: '0.85rem 1rem',
              fontSize: '0.85rem',
              color: '#b91c1c',
              marginBottom: '1.5rem',
              lineHeight: '1.5',
              textAlign: 'left'
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b91c1c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '0.1rem' }}>
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <div style={{ flex: 1 }}>{error}</div>
            </div>
          )}

          {!showOtpScreen ? (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#4b5563', marginBottom: '0.5rem', letterSpacing: '0.3px', textTransform: 'uppercase' }}>Customer Number / Email</label>
                <div style={{ position: 'relative' }}>
                  <FontAwesomeIcon icon={faUser} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: '0.85rem', pointerEvents: 'none' }} />
                  <input
                    type="text" required placeholder="e.g. 2231574838"
                    value={email} onChange={e => setEmail(e.target.value)} disabled={loading}
                    style={{ width: '100%', padding: '0.9rem 1rem 0.9rem 2.8rem', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '10px', color: '#282f3b', fontSize: '0.95rem', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color 0.2s' }}
                    onFocus={e => e.target.style.borderColor = '#008839'}
                    onBlur={e => e.target.style.borderColor = '#cbd5e1'}
                  />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#4b5563', marginBottom: '0.5rem', letterSpacing: '0.3px', textTransform: 'uppercase' }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <FontAwesomeIcon icon={faLock} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: '0.85rem', pointerEvents: 'none' }} />
                  <input
                    type="password" required placeholder="••••••••"
                    value={password} onChange={e => setPassword(e.target.value)} disabled={loading}
                    style={{ width: '100%', padding: '0.9rem 1rem 0.9rem 2.8rem', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '10px', color: '#282f3b', fontSize: '0.95rem', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color 0.2s' }}
                    onFocus={e => e.target.style.borderColor = '#008839'}
                    onBlur={e => e.target.style.borderColor = '#cbd5e1'}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <span onClick={() => onNavigate('/online-help')} style={{ fontSize: '0.8rem', color: '#008839', cursor: 'pointer', fontWeight: '600' }}>Forgot password?</span>
              </div>
              <button type="submit" disabled={loading} style={{ width: '100%', padding: '1rem', backgroundColor: '#008839', color: '#ffffff', border: 'none', borderRadius: '10px', fontWeight: '800', fontSize: '0.95rem', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontFamily: 'inherit', transition: 'opacity 0.2s', opacity: loading ? 0.7 : 1 }}>
                {loading ? <><FontAwesomeIcon icon={faSpinner} spin /> Connecting securely...</> : <>Sign In <FontAwesomeIcon icon={faArrowRight} /></>}
              </button>
            </form>
          ) : (
            <form onSubmit={handleOtpSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#4b5563', marginBottom: '0.5rem', letterSpacing: '0.3px', textTransform: 'uppercase' }}>6-Digit OTP Code</label>
                <div style={{ position: 'relative' }}>
                  <FontAwesomeIcon icon={faKey} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: '0.85rem', pointerEvents: 'none' }} />
                  <input
                    type="text" maxLength="6" pattern="[0-9]{6}" required placeholder="e.g. 123456"
                    value={otpVal} onChange={e => setOtpVal(e.target.value.replace(/\D/g, ''))}
                    style={{ width: '100%', padding: '0.9rem 1rem 0.9rem 2.8rem', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '10px', color: '#282f3b', fontSize: '1.4rem', fontWeight: '800', letterSpacing: '8px', textAlign: 'center', outline: 'none', fontFamily: 'monospace', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
              <button type="submit" style={{ width: '100%', padding: '1rem', backgroundColor: '#008839', color: '#ffffff', border: 'none', borderRadius: '10px', fontWeight: '800', fontSize: '0.95rem', cursor: 'pointer', fontFamily: 'inherit' }}>
                Verify &amp; Sign In <FontAwesomeIcon icon={faArrowRight} />
              </button>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button type="button" onClick={() => { setShowOtpScreen(false); setOtpVal(''); setError(''); }} style={{ background: 'none', border: 'none', color: '#6b7280', fontSize: '0.8rem', cursor: 'pointer', fontFamily: 'inherit' }}>← Back</button>
                <button type="button" onClick={handleResend} disabled={loading} style={{ background: 'none', border: 'none', color: '#008839', fontSize: '0.8rem', cursor: 'pointer', fontWeight: '600', fontFamily: 'inherit' }}>{loading ? 'Sending...' : 'Resend code'}</button>
              </div>
            </form>
          )}

          <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid #e5e7eb', textAlign: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>New to Unity Trust? </span>
            <span onClick={() => onNavigate('/register')} style={{ fontSize: '0.85rem', color: '#008839', fontWeight: '700', cursor: 'pointer' }}>Create your free account →</span>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
        #unity-left-panel { flex: 0 0 48%; }
        @media (max-width: 768px) {
          #unity-left-panel { display: none !important; }
          #unity-right-panel { padding: 2rem 1.5rem !important; }
        }
      `}</style>
    </div>
  );
}
