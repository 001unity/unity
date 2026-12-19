// src/views/Register.jsx - Unity Trust Bank | Split-Screen Registration
import React, { useState } from 'react';
import { store } from '../services/store';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLandmark, faWallet, faCreditCard, faUser, faCalendarDays, faPhone, faEnvelope, faLock,
  faShieldHalved, faArrowRight, faArrowLeft, faCheck, faSpinner, faCircleExclamation,
  faCircleCheck, faChevronLeft
} from '@fortawesome/free-solid-svg-icons';

export default function Register({ onNavigate, onLoginSuccess }) {
  const [step, setStep] = useState(0);
  const [step0Confirmed, setStep0Confirmed] = useState(false);
  const [regType, setRegType] = useState('online_storage');

  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [cardNumber, setCardNumber] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCardNumberChange = (e) => {
    const val = e.target.value.replace(/\D/g, '');
    const formatted = val.match(/.{1,4}/g)?.join(' ') || val;
    setCardNumber(formatted.substring(0, 19));
  };

  const getPasswordStrength = () => {
    if (!password) return { label: '', color: '#ddd', width: '0%' };
    let score = 0;
    if (password.length >= 6) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    switch (score) {
      case 1: return { label: 'Weak', color: '#ef4444', width: '25%' };
      case 2: return { label: 'Fair', color: '#eab308', width: '50%' };
      case 3: return { label: 'Good', color: '#3b82f6', width: '75%' };
      case 4: return { label: 'Strong', color: '#62C422', width: '100%' };
      default: return { label: 'Weak', color: '#ef4444', width: '25%' };
    }
  };
  const strength = getPasswordStrength();

  const handleNextStep = () => {
    setError('');
    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      if (!fullName.trim()) { setError('Full legal name is required'); return; }
      if (!dob) { setError('Date of birth is required'); return; }
      if (regType === 'digital_wallet' && (!mobileNumber || mobileNumber.length < 7)) { setError('Please enter a valid Mobile Phone Number'); return; }
      if (regType === 'credit_card' && (!cardNumber || cardNumber.length < 15)) { setError('Please enter a valid 16-digit Card Number'); return; }
      setStep(3);
    } else if (step === 3) {
      if (!email.includes('@')) { setError('Please enter a valid email address'); return; }
      if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
      if (password !== confirmPassword) { setError('Passwords do not match'); return; }
      setStep(4);
    }
  };

  const handlePrevStep = () => { setError(''); if (step > 1) setStep(step - 1); };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!agreed) { setError('You must accept the Terms & Conditions to register.'); return; }
    setLoading(true);
    setTimeout(() => {
      const enteredCard = regType === 'credit_card' ? cardNumber : '';
      const finalPhone = regType === 'digital_wallet' ? mobileNumber : '';
      try {
        const res = store.registerUser(email, password, fullName, dob, finalPhone, regType, '', enteredCard);
        setLoading(false);
        if (res.error) {
          setError(res.error);
        } else {
          setSuccess('Registration successful! Setting up your vault...');
          setTimeout(() => {
            const loginRes = store.loginUser(email, password);
            if (!loginRes.error) onLoginSuccess(loginRes.user);
            else onNavigate('/login');
          }, 1200);
        }
      } catch (err) {
        setLoading(false);
        setError('An unexpected error occurred: ' + err.message);
      }
    }, 1000);
  };

  // ─── Shared styles ───────────────────────────────────────────────
  const inputBase = {
    width: '100%', padding: '0.88rem 1rem 0.88rem 2.8rem',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1', borderRadius: '10px',
    color: '#282f3b', fontSize: '0.92rem', outline: 'none',
    fontFamily: "'Outfit', sans-serif", boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  };
  const labelBase = {
    display: 'block', fontSize: '0.75rem', fontWeight: '700',
    color: '#4b5563', marginBottom: '0.45rem',
    letterSpacing: '0.5px', textTransform: 'uppercase',
  };
  const fieldWrap = { marginBottom: '1.1rem' };
  const iconPos = { position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: '0.85rem', pointerEvents: 'none' };
  const foc = e => e.target.style.borderColor = '#008839';
  const blr = e => e.target.style.borderColor = '#cbd5e1';
  const btnPrimary = {
    width: '100%', padding: '1rem', backgroundColor: '#008839', color: '#ffffff',
    border: 'none', borderRadius: '10px', fontWeight: '800', fontSize: '0.95rem',
    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: '0.5rem', fontFamily: "'Outfit', sans-serif", marginTop: '0.5rem',
    transition: 'opacity 0.2s',
  };
  const btnGhost = {
    padding: '0.88rem 1.4rem', backgroundColor: '#f3f4f6',
    color: '#4b5563', border: '1px solid #cbd5e1',
    borderRadius: '10px', fontWeight: '700', fontSize: '0.88rem', cursor: 'pointer',
    display: 'flex', alignItems: 'center', gap: '0.5rem',
    fontFamily: "'Outfit', sans-serif",
  };

  const stepLabels = ['Eligibility', 'Service', 'Identity', 'Security', 'Confirm'];
  const stepTitles = ['Before You Register', 'Choose Your Service', 'Your Identity', 'Set Your Password', 'Review & Submit'];
  const stepSubs = [
    'Quick eligibility check before we begin',
    'Select the account type that suits you best',
    'We need a few personal details to verify you',
    'Create strong login credentials for your vault',
    'Review your details and complete registration',
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: "'Outfit', 'Inter', sans-serif", overflow: 'hidden' }}>

      {/* ══ LEFT BRAND PANEL ══ */}
      <div id="reg-left" style={{
        flex: '0 0 42%', minWidth: '320px',
        background: 'linear-gradient(155deg, #005724 0%, #008839 55%, #005724 100%)',
        padding: '2.5rem 2.5rem', display: 'flex', flexDirection: 'column',
        justifyContent: 'space-between', position: 'relative', overflow: 'hidden',
      }}>
        {/* Glow blobs */}
        <div style={{ position: 'absolute', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 65%)', top: '-160px', right: '-180px', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', width: '360px', height: '360px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 65%)', bottom: '-100px', left: '-100px', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', width: '180px', height: '180px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.06)', top: '45%', right: '6%', pointerEvents: 'none' }} />

        {/* Logo */}
        <div onClick={() => onNavigate('/')} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', cursor: 'pointer', zIndex: 2 }}>
          <svg width="38" height="38" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="45" fill="#ffffff" />
            <path d="M28 25V50C28 62.15 37.85 72 50 72C62.15 72 72 62.15 72 50V25" stroke="#008839" strokeWidth="12" strokeLinecap="round" fill="none" />
            <path d="M42 25V50C42 54.42 45.58 58 50 58C54.42 58 58 54.42 58 50V25" stroke="#008839" strokeWidth="7" strokeLinecap="round" fill="none" />
          </svg>
          <div>
            <div style={{ fontWeight: '900', fontSize: '1.05rem', color: '#fff', letterSpacing: '-0.3px', lineHeight: 1.15 }}>Unity Trust</div>
            <div style={{ fontWeight: '800', fontSize: '0.6rem', color: '#cbd5e1', letterSpacing: '2.5px', textTransform: 'uppercase' }}>Monie</div>
          </div>
        </div>

        {/* Hero copy */}
        <div style={{ zIndex: 2 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '20px', padding: '0.3rem 0.85rem', marginBottom: '1.2rem' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#ffffff', display: 'inline-block' }} />
            <span style={{ fontSize: '0.68rem', fontWeight: '700', color: '#ffffff', letterSpacing: '1px', textTransform: 'uppercase' }}>Free to Join</span>
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '900', color: '#fff', lineHeight: 1.1, letterSpacing: '-1px', marginBottom: '1rem' }}>
            Open your<br /><span style={{ color: '#cbd5e1' }}>vault</span> in<br />minutes.
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.75)', lineHeight: 1.7, maxWidth: '290px', marginBottom: '2rem' }}>
            Join thousands of savers earning more with Unity Trust Bank — no hidden fees, ever.
          </p>

          {/* Step tracker */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            {stepLabels.map((label, i) => {
              const done = step > i;
              const active = step === i;
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
                  <div style={{
                    width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
                    backgroundColor: done ? '#ffffff' : active ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.04)',
                    border: done || active ? '2px solid #ffffff' : '2px solid rgba(255,255,255,0.15)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.72rem', fontWeight: '900', transition: 'all 0.35s',
                    color: done ? '#008839' : active ? '#ffffff' : 'rgba(255,255,255,0.4)',
                  }}>
                    {done ? <FontAwesomeIcon icon={faCheck} /> : i + 1}
                  </div>
                  <span style={{ fontSize: '0.84rem', fontWeight: active ? '800' : done ? '600' : '400', color: active || done ? '#fff' : 'rgba(255,255,255,0.5)', transition: 'all 0.3s' }}>{label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom trust row */}
        <div style={{ zIndex: 2, display: 'flex', flexWrap: 'wrap', gap: '0.9rem' }}>
          {['🔒 Bank-grade SSL', '⚡ Instant setup', '🌍 Global transfers', '💷 FSCS protected'].map((t, i) => (
            <span key={i} style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.5)', fontWeight: '500' }}>{t}</span>
          ))}
        </div>
      </div>

      {/* ══ RIGHT FORM PANEL ══ */}
      <div id="reg-right" style={{
        flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center',
        alignItems: 'center', padding: '2.5rem 4rem', overflowY: 'auto', position: 'relative',
        backgroundColor: '#ffffff',
      }}>
        {/* Back button */}
        <button onClick={() => onNavigate('/')} style={{ position: 'absolute', top: '1.5rem', left: '2rem', background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontFamily: 'inherit' }}>
          <FontAwesomeIcon icon={faChevronLeft} /> Back to home
        </button>

        <div style={{ width: '100%', maxWidth: '430px' }}>

          {/* Dynamic step header */}
          <div style={{ marginBottom: '1.8rem' }}>
            <p style={{ fontSize: '0.68rem', fontWeight: '800', color: '#008839', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
              Step {step + 1} of {stepLabels.length}
            </p>
            <h2 style={{ fontSize: '1.65rem', fontWeight: '900', color: '#282f3b', letterSpacing: '-0.5px', marginBottom: '0.3rem' }}>{stepTitles[step]}</h2>
            <p style={{ fontSize: '0.83rem', color: '#4b5563' }}>{stepSubs[step]}</p>
          </div>

          {/* Alerts */}
          {error && (
            <div style={{ backgroundColor: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: '8px', padding: '0.8rem 1rem', fontSize: '0.84rem', color: '#dc2626', marginBottom: '1.3rem', display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
              <FontAwesomeIcon icon={faCircleExclamation} style={{ marginTop: '0.15rem', flexShrink: 0 }} /><span>{error}</span>
            </div>
          )}
          {success && (
            <div style={{ backgroundColor: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.15)', borderRadius: '8px', padding: '0.8rem 1rem', fontSize: '0.84rem', color: '#16a34a', marginBottom: '1.3rem', display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
              <FontAwesomeIcon icon={faCircleCheck} />{success}
            </div>
          )}

          {/* ── STEP 0: Eligibility ── */}
          {step === 0 && (
            <div style={{ animation: 'fadeIn 0.3s ease' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginBottom: '1.6rem' }}>
                {[
                  { icon: '🪪', text: 'I have a valid identification document (e.g. Passport, Driving Licence).' },
                  { icon: '🎂', text: 'I am aged 16 or over.' },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.1rem', backgroundColor: '#f9fafb', border: '1px solid #cbd5e1', borderRadius: '10px' }}>
                    <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: '#e2ede5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0, color: '#008839' }}>{item.icon}</div>
                    <span style={{ fontSize: '0.875rem', color: '#282f3b', lineHeight: 1.45 }}>{item.text}</span>
                  </div>
                ))}
              </div>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.8rem', cursor: 'pointer', marginBottom: '1.6rem', padding: '0.9rem 1rem', backgroundColor: '#f9fafb', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
                <input type="checkbox" id="checklist-confirm" checked={step0Confirmed} onChange={e => setStep0Confirmed(e.target.checked)} style={{ width: '18px', height: '18px', accentColor: '#008839', cursor: 'pointer', flexShrink: 0, marginTop: '0.1rem' }} />
                <span style={{ fontSize: '0.84rem', color: '#4b5563', lineHeight: 1.5 }}>I confirm I meet all the above criteria and wish to proceed with registration.</span>
              </label>

              <button onClick={() => setStep(1)} disabled={!step0Confirmed} style={{ ...btnPrimary, opacity: step0Confirmed ? 1 : 0.35, cursor: step0Confirmed ? 'pointer' : 'not-allowed' }}>
                Continue to Registration <FontAwesomeIcon icon={faArrowRight} />
              </button>
              <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                <span onClick={() => onNavigate('/online-help')} style={{ fontSize: '0.78rem', color: '#008839', cursor: 'pointer', fontWeight: '600' }}>Need help? Read our guide →</span>
              </div>
            </div>
          )}

          {/* ── STEP 1: Service Type ── */}
          {step === 1 && (
            <div style={{ animation: 'fadeIn 0.3s ease' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.6rem' }}>
                {[
                  { type: 'online_storage', icon: '🏦', title: 'Online Vault', desc: 'Access vaults, wire syncs & statements globally.' },
                  { type: 'digital_wallet', icon: '💳', title: 'Digital Wallet', desc: 'Instant peer-to-peer transfers via mobile.' },
                  { type: 'credit_card', icon: '🔑', title: 'Pro Access Key', desc: 'Advanced card management & activity log access.' },
                ].map(opt => (
                  <div key={opt.type} onClick={() => setRegType(opt.type)} style={{
                    display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.2rem',
                    borderRadius: '10px', cursor: 'pointer', transition: 'all 0.2s',
                    border: regType === opt.type ? '2px solid #008839' : '1px solid #cbd5e1',
                    backgroundColor: regType === opt.type ? 'rgba(0, 136, 57, 0.05)' : '#f9fafb',
                  }}>
                    <span style={{ fontSize: '1.5rem', flexShrink: 0 }}>{opt.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#282f3b' }}>{opt.title}</div>
                      <div style={{ fontSize: '0.77rem', color: '#4b5563', marginTop: '0.15rem' }}>{opt.desc}</div>
                    </div>
                    <div style={{ width: '22px', height: '22px', borderRadius: '50%', border: regType === opt.type ? 'none' : '2px solid #cbd5e1', backgroundColor: regType === opt.type ? '#008839' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.2s' }}>
                      {regType === opt.type && <FontAwesomeIcon icon={faCheck} style={{ color: '#ffffff', fontSize: '0.65rem' }} />}
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={handleNextStep} style={btnPrimary}>Next Step <FontAwesomeIcon icon={faArrowRight} /></button>
            </div>
          )}

          {/* ── STEP 2: Identity ── */}
          {step === 2 && (
            <div style={{ animation: 'fadeIn 0.3s ease' }}>
              <div style={fieldWrap}>
                <label style={labelBase}>Full Legal Name</label>
                <div style={{ position: 'relative' }}>
                  <FontAwesomeIcon icon={faUser} style={iconPos} />
                  <input type="text" required placeholder="e.g. Daniel Carter" value={fullName} onChange={e => setFullName(e.target.value)} style={inputBase} onFocus={foc} onBlur={blr} />
                </div>
              </div>
              <div style={fieldWrap}>
                <label style={labelBase}>Date of Birth</label>
                <div style={{ position: 'relative' }}>
                  <FontAwesomeIcon icon={faCalendarDays} style={iconPos} />
                  <input type="date" required value={dob} onChange={e => setDob(e.target.value)} style={inputBase} onFocus={foc} onBlur={blr} />
                </div>
              </div>
              {regType === 'digital_wallet' && (
                <div style={fieldWrap}>
                  <label style={labelBase}>UK Mobile Number</label>
                  <div style={{ position: 'relative' }}>
                    <FontAwesomeIcon icon={faPhone} style={iconPos} />
                    <input type="tel" required placeholder="+44 7911 123456" value={mobileNumber} onChange={e => setMobileNumber(e.target.value)} style={inputBase} onFocus={foc} onBlur={blr} />
                  </div>
                </div>
              )}
              {regType === 'credit_card' && (
                <div style={fieldWrap}>
                  <label style={labelBase}>16-Digit Pro Access Card</label>
                  <div style={{ position: 'relative' }}>
                    <FontAwesomeIcon icon={faCreditCard} style={iconPos} />
                    <input type="text" required placeholder="4400 1234 5678 9010" value={cardNumber} onChange={handleCardNumberChange} style={inputBase} onFocus={foc} onBlur={blr} />
                  </div>
                </div>
              )}
              <div style={{ display: 'flex', gap: '0.8rem', marginTop: '0.5rem' }}>
                <button onClick={handlePrevStep} style={btnGhost}><FontAwesomeIcon icon={faArrowLeft} /> Back</button>
                <button onClick={handleNextStep} style={{ ...btnPrimary, flex: 1, marginTop: 0 }}>Continue <FontAwesomeIcon icon={faArrowRight} /></button>
              </div>
            </div>
          )}

          {/* ── STEP 3: Security ── */}
          {step === 3 && (
            <div style={{ animation: 'fadeIn 0.3s ease' }}>
              <div style={fieldWrap}>
                <label style={labelBase}>Email Address</label>
                <div style={{ position: 'relative' }}>
                  <FontAwesomeIcon icon={faEnvelope} style={iconPos} />
                  <input type="email" required placeholder="e.g. daniel@example.com" value={email} onChange={e => setEmail(e.target.value)} style={inputBase} onFocus={foc} onBlur={blr} />
                </div>
              </div>
              <div style={fieldWrap}>
                <label style={labelBase}>Create Password</label>
                <div style={{ position: 'relative' }}>
                  <FontAwesomeIcon icon={faLock} style={iconPos} />
                  <input type="password" required placeholder="Min. 6 characters" value={password} onChange={e => setPassword(e.target.value)} style={inputBase} onFocus={foc} onBlur={blr} />
                </div>
                {password && (
                  <div style={{ marginTop: '0.5rem' }}>
                    <div style={{ height: '3px', backgroundColor: 'rgba(0,0,0,0.08)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: strength.width, backgroundColor: strength.color, transition: 'width 0.3s' }} />
                    </div>
                    <span style={{ fontSize: '0.7rem', color: strength.color, fontWeight: '700', marginTop: '0.25rem', display: 'inline-block' }}>Strength: {strength.label}</span>
                  </div>
                )}
              </div>
              <div style={fieldWrap}>
                <label style={labelBase}>Confirm Password</label>
                <div style={{ position: 'relative' }}>
                  <FontAwesomeIcon icon={faShieldHalved} style={iconPos} />
                  <input type="password" required placeholder="••••••••" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} style={inputBase} onFocus={foc} onBlur={blr} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.8rem', marginTop: '0.5rem' }}>
                <button onClick={handlePrevStep} style={btnGhost}><FontAwesomeIcon icon={faArrowLeft} /> Back</button>
                <button onClick={handleNextStep} style={{ ...btnPrimary, flex: 1, marginTop: 0 }}>Next Step <FontAwesomeIcon icon={faArrowRight} /></button>
              </div>
            </div>
          )}

          {/* ── STEP 4: Review & Confirm ── */}
          {step === 4 && (
            <form onSubmit={handleSubmit} style={{ animation: 'fadeIn 0.3s ease' }}>
              <div style={{ backgroundColor: '#f9fafb', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '1.2rem', marginBottom: '1.4rem', fontSize: '0.84rem' }}>
                {[
                  ['Service', regType === 'online_storage' ? '🏦 Online Vault' : regType === 'digital_wallet' ? '💳 Digital Wallet' : '🔑 Pro Access Key'],
                  ['Full Name', fullName],
                  ['Date of Birth', dob],
                  ['Email', email],
                  regType === 'digital_wallet' ? ['Mobile', mobileNumber] : null,
                  regType === 'credit_card' ? ['Card No.', cardNumber] : null,
                  ['Vault No.', 'Auto-assigned on completion'],
                ].filter(Boolean).map(([label, value], i, arr) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.55rem 0', borderBottom: i < arr.length - 1 ? '1px solid #cbd5e1' : 'none' }}>
                    <span style={{ color: '#6b7280', fontWeight: '500' }}>{label}:</span>
                    <span style={{ fontWeight: '700', color: label === 'Vault No.' ? '#008839' : '#282f3b', maxWidth: '60%', textAlign: 'right', wordBreak: 'break-all' }}>{value}</span>
                  </div>
                ))}
              </div>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.8rem', cursor: 'pointer', marginBottom: '1.4rem' }}>
                <input type="checkbox" id="terms-check" checked={agreed} onChange={e => setAgreed(e.target.checked)} disabled={loading} style={{ width: '18px', height: '18px', accentColor: '#008839', cursor: 'pointer', flexShrink: 0, marginTop: '0.1rem' }} />
                <span style={{ fontSize: '0.82rem', color: '#4b5563', lineHeight: 1.5 }}>I agree to Unity Trust Bank's Terms &amp; Conditions, and confirm all details above match my official identification documents.</span>
              </label>

              <div style={{ display: 'flex', gap: '0.8rem' }}>
                <button type="button" onClick={handlePrevStep} style={btnGhost} disabled={loading}><FontAwesomeIcon icon={faArrowLeft} /> Back</button>
                <button type="submit" disabled={loading} style={{ ...btnPrimary, flex: 1, marginTop: 0, opacity: loading ? 0.7 : 1 }}>
                  {loading ? <><FontAwesomeIcon icon={faSpinner} spin /> Creating Vault...</> : <><FontAwesomeIcon icon={faShieldHalved} /> Confirm &amp; Register</>}
                </button>
              </div>
            </form>
          )}

          {/* Footer link */}
          <div style={{ marginTop: '1.8rem', paddingTop: '1.4rem', borderTop: '1px solid #e5e7eb', textAlign: 'center' }}>
            <span style={{ fontSize: '0.83rem', color: '#6b7280' }}>Already have an account? </span>
            <span onClick={() => onNavigate('/login')} style={{ fontSize: '0.83rem', color: '#008839', fontWeight: '700', cursor: 'pointer' }}>Sign in securely →</span>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        input[type=date]::-webkit-calendar-picker-indicator { cursor: pointer; }
        #reg-left { flex: 0 0 42%; min-width: 320px; }
        @media (max-width: 780px) {
          #reg-left { display: none !important; }
          #reg-right { padding: 2rem 1.5rem !important; }
        }
      `}</style>
    </div>
  );
}
